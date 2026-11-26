import { Component, input, output } from '@angular/core';
import { JobsProductsTotals } from '../../interfaces';

@Component({
  selector: 'app-products-summary',
  templateUrl: './products-summary.component.html',
  styleUrls: ['./products-summary.component.scss'],
  standalone: true,
})
export class ProductsSummaryComponent {
  productsSummary = input.required<JobsProductsTotals[]>();

  productHover = output<string | null>();

  onMouseEnter(name: string) {
    this.productHover.emit(name);
  }

  onMouseLeave() {
    this.productHover.emit(null);
  }
}
