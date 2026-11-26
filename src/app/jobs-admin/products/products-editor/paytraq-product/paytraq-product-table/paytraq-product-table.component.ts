import { Component, input, output } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { PaytraqProductItem } from 'src/app/interfaces/paytraq';

@Component({
  selector: 'app-paytraq-product-table',
  templateUrl: './paytraq-product-table.component.html',
  styleUrls: ['./paytraq-product-table.component.scss'],
  imports: [MatTableModule],
})
export class PaytraqProductTableComponent {
  products = input<PaytraqProductItem[]>([]);

  productSelected = output<PaytraqProductItem>();

  protected displayedColumns: (keyof PaytraqProductItem)[] = ['itemID', 'name'];
}
