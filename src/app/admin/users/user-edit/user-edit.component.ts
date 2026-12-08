import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, model, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { firstValueFrom } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import { ConfirmationDirective } from 'src/app/library/confirmation-dialog';
import { CanComponentDeactivate } from 'src/app/library/guards/can-deactivate.guard';
import { navigateRelative } from 'src/app/library/navigation';
import { PasswordInputDirective } from 'src/app/library/password-input';
import { SimpleContentContainerComponent } from 'src/app/library/simple-form/simple-content-container/simple-content-container.component';
import { updateCatching } from 'src/app/library/update-catching';
import { LoginService } from 'src/app/login';
import { SystemModules, User, UsersService, UserUpdate } from 'src/app/user';
import { UserEditDialogComponent, UserEditDialogData } from '../user-edit-dialog/user-edit-dialog.component';
import { UsersListComponent } from '../users-list/users-list.component';
import { SessionsComponent } from './sessions/sessions.component';
import {
  XmfCustomersDialogComponent,
  XmfCustomersDialogData,
} from '../xmf-customers-dialog/xmf-customers-dialog.component';
import { UserInfoComponent } from '../user-info/user-info.component';

@Component({
  selector: 'app-user-edit',
  templateUrl: './user-edit.component.html',
  styleUrls: ['./user-edit.component.scss'],
  imports: [
    SimpleContentContainerComponent,
    SessionsComponent,
    PasswordInputDirective,
    MatCardModule,
    MatButtonModule,
    MatProgressSpinner,
    AsyncPipe,
    ConfirmationDirective,
    UserInfoComponent,
  ],
})
export class UserEditComponent implements CanComponentDeactivate {
  #usersList = inject(UsersListComponent);
  #navigate = navigateRelative();
  #dialog = inject(MatDialog);

  #usersService = inject(UsersService);

  protected busy = signal(false);
  #update = updateCatching(this.busy);

  user = model.required<User>();

  #username = computed(() => this.user().username);

  protected userModules = getAppParams('userModules');
  protected sessions = this.#usersService.getUserSessionsResource(this.#username);
  protected currentSessionId = inject(LoginService).getSessionId();

  protected hasModule: (module: SystemModules) => boolean = (module) => this.user().modules.includes(module);

  canDeactivate(): boolean {
    return this.busy() === false;
  }

  protected async onUpdateGeneralSettings() {
    const data: UserEditDialogData = {
      user: this.user(),
      validateUsername: (schema) => this.#usersService.validateHttpUsername(schema),
      userModules: this.userModules,
    };
    const dialogRef = this.#dialog.open(UserEditDialogComponent, { data });
    const result: UserUpdate | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      await this.#updateUser(result);
    }
  }

  protected async onPasswordChange(password: string) {
    this.#update(
      async (message) => {
        const username = this.user().username;
        const user = await this.#usersService.updatePassword(username, password);
        this.user.set(user);
        message(`Lietotāja ${username} parole nomainita!`);
      },
      (message) => {
        message(`Paroli nomainīt neizdevās`);
      },
    );
  }

  protected async onDeleteUser() {
    this.#update(
      async (message) => {
        const username = this.user().username;
        await this.#usersService.deleteUser(username);
        message(`Lietotājs izdzēsts`);
        this.#usersList.onReload();
        this.#navigate(['..']);
      },
      (message) => message(`Neizdevās izdzēst`),
    );
  }

  protected async onDeleteSessions(sessionIds: string[]) {
    this.#update(
      async (message) => {
        const username = this.user().username;
        const deletedSessionsCount = await this.#usersService.deleteSessions(username, sessionIds);
        this.sessions.reload();
        message(`Izdzēstas ${deletedSessionsCount} lietotāja sesijas`);
      },
      (message) => message(`Neizdevās izdzēst`),
    );
  }

  protected async onUploadToFirestore() {
    this.#update(
      async (message) => {
        const username = this.user().username;
        await this.#usersService.uploadToFirestore(username);
        message('Dati saglabāti lietotnē');
      },
      (message, err) => message(`Neizdevās saglabāt. Kļūda ${err.message}`),
    );
  }

  async onXmfSettings() {
    const data: XmfCustomersDialogData = {
      username: this.#username(),
    };
    this.#dialog.open(XmfCustomersDialogComponent, { data });
  }

  async #updateUser(update: UserUpdate) {
    this.#update(async (message) => {
      const updated = await this.#usersService.updateUser(this.user().username, update);
      this.user.set(updated);
      message(`Lietotājs saglabāts!`);
      this.#usersList.onReload();
    });
  }
}
