import { Component, computed, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconButton } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { CustomerList } from 'src/app/interfaces';

@Component({
  selector: 'app-customer-input',
  templateUrl: './customer-input.component.html',
  styleUrls: ['./customer-input.component.scss'],
  imports: [
    FormField,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatIconButton,
    MatIcon,
    MatOptionModule,
  ],
})
export class CustomerInputComponent {
  form = input.required<FieldTree<string>>();
  customers = input.required<CustomerList[]>();

  customerNames = computed(() => this.customers().map((c) => c.customerName));

  inputValue = computed(() => this.form()().value());

  customersFiltered = computed(() => this.filterCustomer(this.customers(), this.inputValue()));

  private filterCustomer(customers: CustomerList[], value: string | null): CustomerList[] {
    const filterValue = new RegExp(value || '', 'i');
    return customers.filter((customer) => filterValue.test(customer.customerName));
  }
}
