import { Component, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import {
  applyWhen,
  disabled,
  form,
  FormField,
  FormRoot,
  min,
  required,
  SchemaPath,
  validate,
} from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { Observable } from 'rxjs';
import { ProductPrice } from 'src/app/interfaces';
import { trimValidator } from 'src/app/library';

export interface ProductPriceDialogData {
  customerNames$: Observable<string[]>;
  customerPrice: ProductPrice;
  existingNames: string[];
  units: string;
}

@Component({
  imports: [FormField, FormRoot, MatButton, MatInput, MatFormFieldModule, MatDialogModule, MatSelect, MatOption],
  selector: 'app-product-price-dialog',
  styleUrl: './product-price-dialog.component.scss',
  templateUrl: './product-price-dialog.component.html',
})
export class ProductPriceDialogComponent {
  #data = inject<ProductPriceDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  #initialValue = this.#data.customerPrice;

  protected units = this.#data.units;

  protected customerNames = rxResource({
    stream: () => this.#data.customerNames$,
  });

  #formModel = signal({
    customerName: this.#initialValue.customerName,
    price: this.#initialValue.price,
  });
  protected form = form(
    this.#formModel,
    (schema) => {
      required(schema.customerName);
      trimValidator(schema.customerName);
      disabled(schema.customerName, { when: () => this.customerNames.hasValue() === false });

      applyWhen(
        schema.customerName,
        ({ value }) => value() !== this.#initialValue.customerName,
        (p) => {
          this.#duplicateCustomersValidator(p);
        },
      );

      required(schema.price);
      min(schema.price, 0, { message: `Cenai jābūt lielākai par nulli` });
    },
    {
      submission: {
        action: async (f) => {
          if (f().dirty() === true && f().valid() === true) {
            const value = f().value();
            this.#dialogRef.close({ ...this.#initialValue, ...value });
          } else {
            this.#dialogRef.close();
          }
        },
      },
    },
  );

  #duplicateCustomersValidator(path: SchemaPath<string>): void {
    validate(path, ({ value }) =>
      this.#data.existingNames.includes(value()) ? { kind: 'duplicate', message: `Atkārtota izvēle` } : null,
    );
  }
}
