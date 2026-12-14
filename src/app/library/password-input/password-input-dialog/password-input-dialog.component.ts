import { Component, inject, signal } from '@angular/core';
import { form, FormField, minLength, required, validate } from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';

export interface PasswordDialogData {
  minLength?: number;
}

@Component({
  selector: 'app-password-input-dialog',
  templateUrl: './password-input-dialog.component.html',
  styleUrls: ['./password-input-dialog.component.scss'],
  imports: [FormField, MatDialogModule, MatButton, MatFormFieldModule, MatInput, MatIconButton, MatIcon],
  standalone: true,
})
export class PasswordInputDialogComponent {
  #data: PasswordDialogData = inject(MAT_DIALOG_DATA);

  protected hide = true;

  #passwordModel = signal({ password: '', confirmation: '' });
  protected passwordForm = form(this.#passwordModel, (schema) => {
    required(schema.password);
    minLength(schema.password, this.#data.minLength ?? 0, {
      message: `Jābūt vismaz ${this.#data.minLength} simboliem`,
    });
    required(schema.confirmation);
    validate(schema.confirmation, ({ value, valueOf }) => {
      const confirm = value();
      const password = valueOf(schema.password);
      if (confirm !== password) {
        return {
          kind: 'passwordMismatch',
          message: `Parolēm jāsakrīt`,
        };
      }
    });
  });
}
