import { Component, computed, input } from '@angular/core';
import { Colors, COLORS } from 'src/app/interfaces';
import { configuration } from 'src/app/services/config.provider';
import { totalsByColor, totalsBySize } from '../../services/item-packing.utilities';

type OrderTotalsInput = Record<Colors, number> & {
  total: number;
};

@Component({
  selector: 'app-order-totals',
  templateUrl: './order-totals.component.html',
  styleUrls: ['./order-totals.component.scss'],
  standalone: true,
})
export class OrderTotalsComponent {
  colors = COLORS;

  protected colorCodes = configuration('kastes', 'colors');

  packages = input.required<OrderTotalsInput[]>();

  totalsBySize = computed(() => totalsBySize(this.packages()));

  colorTotals = computed(() => totalsByColor(this.packages()));
}
