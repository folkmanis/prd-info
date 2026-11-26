import { Component, computed, inject, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCheckbox } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { Product } from 'src/app/interfaces';
import { computedChanges } from 'src/app/library';
import { configuration } from 'src/app/services/config.provider';
import { modelToProductUpdate, productToModel } from '../../services/product-edit-model';

export interface ProductsEditDialogData {
  product: Product;
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatDialogModule,
    MatFormFieldModule,
    MatCheckbox,
    MatInput,
    MatSelect,
    MatOption,
    MatButton,
  ],
  selector: 'app-products-edit-dialog',
  styleUrl: './products-edit-dialog.component.scss',
  templateUrl: './products-edit-dialog.component.html',
})
export class ProductsEditDialogComponent {
  #data = inject<ProductsEditDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  protected units = configuration('jobs', 'productUnits');
  protected categories = configuration('jobs', 'productCategories');

  protected name = this.#data.product.name;

  #initialModel = productToModel(this.#data.product);

  #formModel = signal(this.#initialModel);
  protected form = form(
    this.#formModel,
    (schema) => {
      disabled(schema.name);
      required(schema.category);
      required(schema.units);
    },
    {
      submission: {
        action: async (f) => {
          const value = f().value();
          const changes = computedChanges(value, this.#initialModel);
          if (changes) {
            this.#dialogRef.close(modelToProductUpdate(changes));
          } else {
            this.#dialogRef.close();
          }
        },
        ignoreValidators: 'none',
      },
    },
  );

  protected changes = computed(() => computedChanges(this.#formModel(), this.#initialModel));
}
