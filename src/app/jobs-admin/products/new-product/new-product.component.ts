import { Component, inject, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckbox } from '@angular/material/checkbox';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { ProductCreate } from 'src/app/interfaces';
import {
  CanComponentDeactivate,
  navigateRelative,
  PendingSuffix,
  SimpleContentContainerComponent,
  trimValidator,
  updateCatching,
} from 'src/app/library';
import { ProductsService } from 'src/app/services';
import { configuration } from 'src/app/services/config.provider';
import { ProductsListComponent } from '../products-list/products-list.component';
import { modelToProductCreate, ProductEditModel } from '../services/product-edit-model';

@Component({
  imports: [
    FormRoot,
    FormField,
    SimpleContentContainerComponent,
    MatFormFieldModule,
    MatInput,
    MatSelect,
    MatOption,
    MatCheckbox,
    MatButton,
    PendingSuffix,
    MatCardModule,
  ],
  selector: 'app-new-product',
  styleUrl: './new-product.component.scss',
  templateUrl: './new-product.component.html',
})
export class NewProductComponent implements CanComponentDeactivate {
  #listComponent = inject(ProductsListComponent);
  #productService = inject(ProductsService);
  protected units = configuration('jobs', 'productUnits');
  protected categories = configuration('jobs', 'productCategories');
  #navigate = navigateRelative();

  protected busy = signal(false);
  #update = updateCatching(this.busy);

  #initialModel: ProductEditModel = {
    inactive: false,
    category: '',
    name: '',
    units: '',
    description: '',
  };
  #formModel = signal(this.#initialModel);

  protected form = form(
    this.#formModel,
    (schema) => {
      required(schema.name);
      trimValidator(schema.name);
      this.#productService.validate(schema.name, 'name');

      required(schema.category);
      required(schema.units);

      disabled(schema, { when: () => this.busy() });
    },
    {
      submission: {
        action: async (f) => {
          const value = f().value();
          const create = modelToProductCreate(value);
          await this.#onCreate(create);
        },
      },
    },
  );

  canDeactivate() {
    return this.form().dirty() === false;
  }

  async #onCreate(create: ProductCreate) {
    this.#update(async (message) => {
      const { _id } = await this.#productService.insertProduct(create);
      this.form().reset();
      this.#listComponent.onReload();
      this.#navigate(['..', _id]);
      message(`Prece saglabāta`);
    });
  }
}
