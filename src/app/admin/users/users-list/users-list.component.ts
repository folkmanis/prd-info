import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { navigateRelative, nonNullResource, updateCatching, withPreviousValue } from 'src/app/library';
import { SimpleListContainerComponent } from 'src/app/library/simple-form';
import { newUser, UserCreate, UsersService } from 'src/app/user';
import { UserEditDialogComponent, UserEditDialogData } from '../user-edit-dialog/user-edit-dialog.component';
import { getAppParams } from 'src/app/app-params';
import { firstValueFrom } from 'rxjs';
import { MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'app-users-list',
  templateUrl: './users-list.component.html',
  styleUrls: ['./users-list.component.scss'],
  imports: [
    SimpleListContainerComponent,
    MatTableModule,
    RouterLink,
    RouterLinkActive,
    DatePipe,
    MatFabButton,
    MatIcon,
  ],
})
export class UsersListComponent {
  #navigate = navigateRelative();
  #dialog = inject(MatDialog);
  #userModules = getAppParams('userModules');
  readonly #usersService = inject(UsersService);

  protected displayedColumns = ['username', 'name', 'last_login'];

  protected busy = signal(false);
  #update = updateCatching(this.busy);

  protected name = signal('');
  #filter = computed(() => ({ name: this.name().trim() || undefined }));

  #usersResource = this.#usersService.getUsersResource(this.#filter);
  protected users = withPreviousValue(this.#usersResource);

  onReload() {
    this.#usersResource.reload();
  }

  async onAddUser() {
    const data: UserEditDialogData = {
      user: newUser(),
      validateUsername: (schema) => this.#usersService.validateHttpUsername(schema),
      userModules: this.#userModules,
    };
    const dialogRef = this.#dialog.open(UserEditDialogComponent, { data });
    const result: UserCreate | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (!result) {
      return;
    }
    await this.#update(async (message) => {
      const user = await this.#usersService.addUser(result);
      message(`Lietotājs ${user.username} izveidots!`);
      this.name.set('');
      this.onReload();
      this.#navigate(['./', user.username]);
    });
  }
}
