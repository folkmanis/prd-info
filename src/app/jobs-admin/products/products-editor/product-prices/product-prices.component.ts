import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, model, TrackByFunction } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom, map } from 'rxjs';
import { ProductPrice } from 'src/app/interfaces';
import { ConfirmationDirective } from 'src/app/library';
import { CustomersService } from 'src/app/services';
import {
  ProductPriceDialogComponent,
  ProductPriceDialogData,
} from './product-price-dialog/product-price-dialog.component';

const sortPrices = (prices: ProductPrice[]) => [...prices].sort((a, b) => (a.customerName > b.customerName ? 1 : -1));

@Component({
  selector: 'app-product-prices',
  templateUrl: './product-prices.component.html',
  styleUrls: ['./product-prices.component.scss'],
  imports: [MatIcon, MatIconButton, MatTableModule, ConfirmationDirective, CurrencyPipe],
})
export class ProductPricesComponent {
  #customerNames$ = inject(CustomersService)
    .getCustomerList({ disabled: false })
    .pipe(map((customers) => customers.map((c) => c.customerName)));
  #dialog = inject(MatDialog);

  prices = model.required<ProductPrice[]>();

  units = input('');

  protected displayedColumns = ['customerName', 'price', 'buttons'];
  protected trackByFn: TrackByFunction<ProductPrice> = (_, item) => item.customerName;

  removePrice(idx: number): void {
    this.prices.update((ps) => ps.filter((_, i) => i !== idx));
  }

  async addPrice() {
    const data: ProductPriceDialogData = {
      customerNames$: this.#customerNames$,
      customerPrice: {
        customerName: '',
        price: Number.NaN,
      },
      existingNames: this.prices().map((price) => price.customerName),
      units: this.units(),
    };
    const dialogRef = this.#dialog.open(ProductPriceDialogComponent, { data });
    const result: ProductPrice | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.prices.update((ps) => sortPrices([...ps, result]));
    }
  }

  async updatePrice(idx: number) {
    const data: ProductPriceDialogData = {
      customerNames$: this.#customerNames$,
      customerPrice: this.prices()[idx],
      existingNames: this.prices().map((price) => price.customerName),
      units: this.units(),
    };
    const dialogRef = this.#dialog.open(ProductPriceDialogComponent, { data });
    const result: ProductPrice | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.prices.update((ps) => sortPrices(ps.map((p, i) => (i === idx ? result : p))));
    }
  }
}
