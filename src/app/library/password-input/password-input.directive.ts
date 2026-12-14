import { Directive, inject, input, output } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import {
  PasswordDialogData,
  PasswordInputDialogComponent,
} from './password-input-dialog/password-input-dialog.component';

@Directive({
  selector: 'button[appPasswordInput]',
  standalone: true,
  host: {
    '(click)': 'onClick()',
  },
})
export class PasswordInputDirective {
  private dialog = inject(MatDialog);

  passwordMinimumLength = input<number>();

  appPasswordChange = output<string>();

  async onClick() {
    const config: MatDialogConfig<PasswordDialogData> = {
      data: {
        minLength: this.passwordMinimumLength() || undefined,
      },
    };

    const dialogRef = this.dialog.open(PasswordInputDialogComponent, config);
    const result = await firstValueFrom(dialogRef.afterClosed());
    if (result && typeof result === 'string') {
      this.appPasswordChange.emit(result);
    }
  }
}
