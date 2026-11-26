import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { CustomerList } from 'src/app/interfaces';
import { CustomersService } from 'src/app/services';

export const resolveCustomerList: ResolveFn<CustomerList[]> = () =>
  inject(CustomersService).getCustomerList({ disabled: false });
