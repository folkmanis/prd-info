import { AsyncPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatAnchor, MatButton } from '@angular/material/button';
import { notNullOrThrow } from 'src/app/library';
import { LoginService } from 'src/app/login';
import { CustomersService } from 'src/app/services';
import { ScrollTopDirective } from '../../library/scroll-to-top/scroll-top.directive';
import { FilterUpdate, ProductsFilterComponent } from './products-filter/products-filter.component';
import { ProductsTableComponent } from './products-table/products-table.component';
import { ProductsProductionService } from './services/products-production.service';
import { Totals } from './services/totals';
import { JobsProductsTotals } from '../interfaces';

@Component({
  selector: 'app-products-production',
  templateUrl: './products-production.component.html',
  styleUrls: ['./products-production.component.scss'],
  imports: [ProductsFilterComponent, ProductsTableComponent, ScrollTopDirective, AsyncPipe, MatAnchor, MatButton],
})
export class ProductsProductionComponent {
  #service = inject(ProductsProductionService);

  protected query = this.#service.getSavedQuery();
  protected data = this.#service.getJobsProductionResource(this.query);

  protected customers = inject(CustomersService).getCustomerList({ disabled: false });

  isAdmin = toSignal(inject(LoginService).isModuleAvailable('jobs-admin'), { initialValue: false });

  selection = signal<JobsProductsTotals[]>([]);

  totals = computed(() => {
    const selection = this.selection();
    return selection.reduce((acc, curr) => acc.add(curr), new Totals());
  });

  constructor() {
    effect(() => {
      if (this.data.hasValue()) {
        this.selection.set(this.data.value());
      }
    });
  }

  onSort(sort: string | undefined) {
    const query = notNullOrThrow(this.query());
    this.#service.setSavedQuery({
      ...query,
      sort,
    });
  }

  async onFilter(filter: FilterUpdate) {
    const { sort } = notNullOrThrow(this.query());
    this.#service.setSavedQuery({
      sort,
      ...filter,
    });
  }

  openPrintReport() {
    const query = notNullOrThrow(this.query());
    window.open(this.#service.getReportURL(query), '_blank', 'noopener,noreferrer');
  }
}
