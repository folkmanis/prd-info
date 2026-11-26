import { Component, debounced, inject, model } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Observable, of } from 'rxjs';
import { PaytraqProductItem } from 'src/app/interfaces/paytraq';
import { withPreviousValue } from 'src/app/library';
import { PaytraqProductTableComponent } from '../paytraq-product-table/paytraq-product-table.component';

export interface PaytraqProductDialogData {
  productSearchFn: (name: string) => Observable<PaytraqProductItem[]>;
  productName: string;
}

@Component({
  imports: [
    MatDialogModule,
    MatButton,
    PaytraqProductTableComponent,
    MatFormFieldModule,
    MatIconButton,
    MatIcon,
    FormsModule,
    MatProgressSpinner,
    MatInput,
  ],
  selector: 'app-paytraq-product-dialog',
  styleUrl: './paytraq-product-dialog.component.scss',
  templateUrl: './paytraq-product-dialog.component.html',
})
export class PaytraqProductDialogComponent {
  #data = inject<PaytraqProductDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  protected search = model(this.#data.productName);
  #searchDebounced = debounced(() => this.search(), 300);

  protected poductsResource = rxResource({
    params: () => this.#searchDebounced.value(),
    stream: ({ params: id }) => (id ? this.#data.productSearchFn(id) : of([])),
  });
  products = withPreviousValue(this.poductsResource);

  protected onSubmit(product: PaytraqProductItem) {
    this.#dialogRef.close(product);
  }
}
