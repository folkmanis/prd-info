import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatTooltip } from '@angular/material/tooltip';
import { ExpressionInputDirective } from 'prd-cdk';
import { CustomerProduct } from 'src/app/interfaces';
import { ViewSizeDirective } from 'src/app/library/view-size';
import { JobProductModel, JobProductModelSchema } from '../../repro-job-edit.model';
import { ProductAutocompleteComponent } from '../product-autocomplete/product-autocomplete.component';

@Component({
  selector: 'app-repro-product',
  templateUrl: './repro-product.component.html',
  styleUrls: ['./repro-product.component.scss'],
  imports: [
    MatButton,
    MatIconButton,
    MatIcon,
    ProductAutocompleteComponent,
    MatFormFieldModule,
    MatInput,
    CurrencyPipe,
    ExpressionInputDirective,
    FormField,
    MatTooltip,
  ],
  host: {
    '[class.disabled]': 'form()().disabled()',
  },
  hostDirectives: [
    {
      directive: ViewSizeDirective,
    },
  ],
})
export class ReproProductComponent {
  form = input.required<FieldTree<JobProductModel>>();
  customerProducts = input.required<CustomerProduct[]>();
  showPrices = input(false);

  remove = output<void>();

  protected isSmall = inject(ViewSizeDirective, { host: true }).isSmall;

  protected computedValue = computed(() => {
    const result = JobProductModelSchema.safeEncode(this.form()().value());
    if (result.success) {
      return result.data;
    }
  });

  protected onSetPrice() {
    const name = this.form().name().value();
    const products = this.customerProducts();
    const price = products.find((p) => p.productName === name)?.price;
    if (price) {
      this.form().price().value.set(price.toString());
    }
  }

  protected onProductNameSelected(event: string) {
    const products = this.customerProducts();
    const product = products.find((p) => p.productName === event);
    if (product) {
      this.#onProductSelected(product);
    }
  }

  #onProductSelected({ units, price }: CustomerProduct) {
    const formValue = this.form()().value();
    if (units && formValue.units !== units) {
      this.form().units().value.set(units);
    }
    if (price && !formValue.price && formValue.price !== price.toString()) {
      this.form().price().value.set(price.toString());
    }
  }
}
