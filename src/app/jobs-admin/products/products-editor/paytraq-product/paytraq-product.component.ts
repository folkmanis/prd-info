import { Component, inject, input, output } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { firstValueFrom } from 'rxjs';
import { PaytraqProductItem } from 'src/app/interfaces/paytraq';
import { PaytraqProductsService } from '../../services/paytraq-products.service';
import {
  PaytraqProductDialogComponent,
  PaytraqProductDialogData,
} from './paytraq-product-dialog/paytraq-product-dialog.component';

@Component({
  selector: 'app-paytraq-product',
  templateUrl: './paytraq-product.component.html',
  styleUrls: ['./paytraq-product.component.scss'],
  imports: [],
})
export class PaytraqProductComponent {
  #paytraqService = inject(PaytraqProductsService);
  #dialog = inject(MatDialog);

  productName = input<string>('');
  paytraqIdChange = output<number | null>();
  paytraqId = input<number | undefined>();

  protected paytraqProduct = this.#paytraqService.productResource(this.paytraqId);

  async onChangeValue() {
    const productName = this.paytraqProduct.hasValue() ? this.paytraqProduct.value().name : this.productName();
    await this.#setPaytraqId(productName);
  }

  async onSetValue() {
    await this.#setPaytraqId(this.productName());
  }

  async #setPaytraqId(name: string) {
    const dialogData: PaytraqProductDialogData = {
      productName: name,
      productSearchFn: (query) => this.#paytraqService.getProducts({ query }),
    };
    const dialogRef = this.#dialog.open(PaytraqProductDialogComponent, { data: dialogData });
    const result: PaytraqProductItem | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.paytraqIdChange.emit(result.itemID);
    }
  }

  onClearValue() {
    this.paytraqIdChange.emit(null);
  }
}
