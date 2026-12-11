import { Component, computed, effect, inject, linkedSignal, signal, untracked } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ActivatedRoute } from '@angular/router';
import { CanComponentDeactivate } from 'src/app/library/guards/can-deactivate.guard';
import { LoginService } from 'src/app/login';
import { PasswordInputDirective } from '../library/password-input';
import { computedChanges } from '../library/signals';
import { updateCatching } from '../library/update-catching';
import { DEMO_MODE } from '../services/app-mode.provider';
import { User, UserUpdate } from '../user/interfaces';
import { GoogleInfoComponent } from './google-info/google-info.component';
import { z } from 'zod';
import { nullableString, optionalString } from '../library';

const UserModelSchema = z.object({
  name: z.string(),
  eMail: nullableString,
});
type UserModel = z.infer<typeof UserModelSchema>;

const toModel = (user?: Pick<User, 'name' | 'eMail'> | null): UserModel => UserModelSchema.decode(user ?? { name: '' });
const toUpdate = (model: UserModel): UserUpdate => UserModelSchema.encode(model);

@Component({
  selector: 'app-user-settings',
  templateUrl: './user-settings.component.html',
  styleUrls: ['./user-settings.component.scss'],
  imports: [
    FormField,
    MatCardModule,
    MatFormFieldModule,
    MatInput,
    GoogleInfoComponent,
    MatDivider,
    MatButton,
    PasswordInputDirective,
  ],
})
export class UserSettingsComponent implements CanComponentDeactivate {
  private loginService = inject(LoginService);

  protected busy = signal(false);
  #update = updateCatching(this.busy);

  user = this.loginService.user;

  #initialModel = computed(() => toModel(this.user()));

  #userModel = linkedSignal(() => this.#initialModel());

  form = form(this.#userModel, (schema) => {
    required(schema.name);
    email(schema.eMail);
  });

  isDemo = inject(DEMO_MODE);

  changes = computed(() => computedChanges(this.#userModel(), this.#initialModel()));

  returnPath = inject(ActivatedRoute).snapshot.url.join('%2F');

  canDeactivate = () => !this.changes() || this.form().dirty() === false;

  constructor() {
    effect(() => {
      this.user();
      untracked(() => this.form().reset());
    });
  }

  async onSave() {
    if (!this.changes()) {
      return;
    }
    this.#update(async (message) => {
      await this.loginService.updateUser(toUpdate(this.#userModel()));
      message('Dati saglabāti');
    });
  }

  onReset() {
    this.form().reset(this.#initialModel());
  }

  async onPasswordChange(password: string) {
    this.#update(async (message) => {
      await this.loginService.updateUser({ password });
      message('Parole nomainīta!');
    });
  }

  async onDeleteGoogle() {
    this.#update(async (message) => {
      await this.loginService.updateUser({ google: null });
      message('Google savienojums dzēsts');
    });
  }

  onGoogleValueClicked<K extends keyof UserModel>([key, value]: [K, UserModel[K]]) {
    this.form().value.update((user) => ({
      ...user,
      [key]: value,
    }));
    this.form().markAsDirty();
  }
}
