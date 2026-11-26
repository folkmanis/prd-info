import { Component, inject, input, model } from '@angular/core';
import { disabled, form, FormField, FormRoot, readonly, required } from '@angular/forms/signals';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { trimValidator } from 'src/app/library';
import { ProductsService } from 'src/app/services';
import { configuration } from 'src/app/services/config.provider';
import { ProductEditModel } from '../../services/product-edit-model';

@Component({
  imports: [FormField, FormRoot, MatFormFieldModule, MatInput, MatSelect, MatOption, MatCheckbox],
  selector: 'app-product-form',
  styleUrl: './product-form.component.scss',
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent {
  product = model.required<ProductEditModel>();
  busy = input(false);
  active = input(false);
  nameEditable = input(false);

  protected units = configuration('jobs', 'productUnits');
  protected categories = configuration('jobs', 'productCategories');

  #service = inject(ProductsService);

  protected form = form(this.product, (schema) => {
    required(schema.name);
    trimValidator(schema.name);
    this.#service.validate(schema.name, 'name');
    disabled(schema.name, { when: () => this.nameEditable() === false });

    required(schema.category);
    required(schema.units);

    disabled(schema, { when: () => this.busy() });
    readonly(schema, { when: () => this.active() === false });
  });
}
