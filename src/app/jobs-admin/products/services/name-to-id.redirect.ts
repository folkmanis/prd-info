import { inject } from '@angular/core';
import { RedirectFunction } from '@angular/router';
import { ConfirmationDialogService } from 'src/app/library';
import { ProductsService } from 'src/app/services';

export const nameToIdRedirect: RedirectFunction = async (snapshot) => {
  const name = snapshot.paramMap.get('name');
  const confirmation = inject(ConfirmationDialogService);
  if (!name) {
    return '/jobs-admin/products';
  }
  try {
    const product = await inject(ProductsService).getProductByName(name);
    return `/jobs-admin/products/${product._id}`;
  } catch (error) {
    confirmation.confirmDataError(`Prece ${name} netika atrasta`);
    return '/jobs-admin/products';
  }
};
