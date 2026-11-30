import { Component, computed, effect, input, linkedSignal, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { CustomerProduct } from 'src/app/interfaces';

@Component({
  selector: 'app-product-autocomplete',
  templateUrl: './product-autocomplete.component.html',
  styleUrls: ['./product-autocomplete.component.scss'],
  imports: [MatFormFieldModule, MatInput, MatAutocompleteModule, MatIconButton, MatIcon, MatOption, FormField],
})
export class ProductAutocompleteComponent {
  form = input.required<FieldTree<string>>();
  customerProducts = input<CustomerProduct[]>([]);

  product = output<string>();

  protected productInput = linkedSignal(() => this.form()().value());

  filtered = computed(() => this.#filterProducts(this.productInput(), this.customerProducts()));
  firstProducts = computed(() => this.filtered().filter((pr) => pr.price !== undefined));
  restProducts = computed(() => this.filtered().filter((pr) => pr.price == undefined));

  onOptionSelected(event: MatAutocompleteSelectedEvent) {
    this.product.emit(event.option.value);
  }

  #filterProducts(controlValue: string | null, products: CustomerProduct[]): CustomerProduct[] {
    const name = controlValue?.toUpperCase() ?? '';
    return products.filter((pr) => pr.productName.toUpperCase().includes(name));
  }
}
