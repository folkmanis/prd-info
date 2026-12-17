import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { isEqual } from 'lodash-es';
import { CustomerList, ProductList } from 'src/app/interfaces';
import { ScrollTopDirective } from 'src/app/library/scroll-to-top/scroll-top.directive';
import { JobFilter } from '../interfaces';
import { JobsTableComponent } from './jobs-table/jobs-table.component';
import { QuickCreateInputComponent } from './quick-create-input/quick-create-input.component';
import { QuickCreateService } from './quick-create.service';

const DEFAULT_FILTER = { limit: 100, jobStatus: [30] };

@Component({
  selector: 'app-quick-create',
  imports: [QuickCreateInputComponent, JobsTableComponent],
  templateUrl: './quick-create.component.html',
  styleUrl: './quick-create.component.scss',
  hostDirectives: [ScrollTopDirective],
})
export class QuickCreateComponent {
  readonly #service = inject(QuickCreateService);
  #preferences = this.#service.userPreferences;
  #filter = linkedSignal<JobFilter | undefined>(
    () => {
      const customer = this.initialJob()?.customerName;
      if (customer) {
        return { ...DEFAULT_FILTER, customer };
      } else {
        return undefined;
      }
    },
    { equal: isEqual },
  );

  protected jobs = this.#service.jobsResource(this.#filter);

  products = input.required<ProductList[]>();
  customers = input.required<CustomerList[]>();

  initialJob = computed(() => this.#preferences()?.quickCreateJob);

  onSetCustomer(customer: string | undefined | null) {
    if (customer) {
      this.#filter.update((f) => (f ? { ...f, customer } : { ...DEFAULT_FILTER, customer }));
    } else {
      this.#filter.set(undefined);
    }
  }

  onReload() {
    this.jobs.reload();
  }
}
