import { Component, computed, inject, signal } from '@angular/core';
import {
  applyWhen,
  disabled,
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  pattern,
  required,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { computedChanges } from 'src/app/library';
import { User, UserModule } from 'src/app/user';
import { toModel, toUserCreate, toUserUpdate } from './user-edit.model';

export interface UserEditDialogData {
  user: User;
  validateUsername: (schema: SchemaPath<string>) => void;
  userModules: UserModule[];
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormFieldModule,
    MatInput,
    MatButton,
    MatSelect,
    MatOption,
    MatCheckbox,
    MatIcon,
    MatIconButton,
  ],
  selector: 'app-user-edit-dialog',
  styleUrl: './user-edit-dialog.component.scss',
  templateUrl: './user-edit-dialog.component.html',
})
export class UserEditDialogComponent {
  #data = inject<UserEditDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  protected hidePassword = true;

  protected userName = this.#data.user.username;

  protected userModules = this.#data.userModules;

  protected isNew = !this.#data.user.username;

  #initialModel = toModel(this.#data.user);
  #userModel = signal(this.#initialModel);

  protected form = form(
    this.#userModel,
    (s) => {
      required(s.name);

      applyWhen(
        s.username,
        () => this.isNew,
        (p) => {
          required(p);
          minLength(p, 3, { message: `Jāsatur vismaz 3 zīmes` });
          maxLength(p, 12, { message: `Ne vairāk kā 12 zīmes` });
          pattern(p, /^[A-Za-z0-9_]+$/, { message: `Atļauti tikai burti un skaitļi` });
          this.#data.validateUsername(p);
        },
      );

      // disabled(s.password, { when: () => !this.isNew });
      applyWhen(
        s.password,
        () => this.isNew,
        (p) => {
          required(p.password);
          minLength(p.password, 3, { message: `Parolei jāsatur vismaz 3 zīmes` });
          required(p.confirmation);
          validate(p.confirmation, ({ value, valueOf }) => {
            const confirm = value();
            const password = valueOf(p.password);
            if (confirm !== password) {
              return {
                kind: 'passwordMismatch',
                message: `Paroles nesakrīt`,
              };
            }
          });
        },
      );

      email(s.eMail, { message: `Neatbilst e-pasta formātam` });
    },
    {
      submission: {
        ignoreValidators: 'none',
        action: async (f) => {
          if (f().pending() || f().valid() === false) {
            return;
          }
          const value = f().value();
          if (this.isNew) {
            this.#dialogRef.close(toUserCreate(value));
          } else {
            this.#dialogRef.close(toUserUpdate(value));
          }
        },
      },
    },
  );

  protected changes = computed(() => computedChanges(this.#userModel(), this.#initialModel));

  constructor() {
    console.log(this.form().value());
  }
}
