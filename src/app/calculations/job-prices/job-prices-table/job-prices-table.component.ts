import { SelectionModel } from '@angular/cdk/collections';
import { CurrencyPipe } from '@angular/common';
import { Component, effect, input } from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Job, JobListUnwinded } from 'src/app/jobs';
import { ScrollTopDirective } from 'src/app/library/scroll-to-top/scroll-top.directive';
import { ViewSizeDirective } from 'src/app/library/view-size';
import { COLUMNS, COLUMNS_SMALL, JobWithUpdate } from '../interfaces';

@Component({
  selector: 'app-job-prices-table',
  templateUrl: './job-prices-table.component.html',
  styleUrls: ['./job-prices-table.component.scss'],
  imports: [
    MatTableModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    RouterLink,
    CurrencyPipe,
    ViewSizeDirective,
  ],
  hostDirectives: [ScrollTopDirective],
})
export class JobPricesTableComponent {
  jobs = input<JobListUnwinded[]>([]);

  selection = new SelectionModel<JobListUnwinded>(true, [], true);

  jobChange = outputFromObservable(
    this.selection.changed.pipe(
      map((changes) => changes.source.selected),
      map((selected) => this.jobUpdateFields(selected)),
    ),
  );

  trackByFn = (_: number, item: JobListUnwinded) => `${item.jobId}-${item.productsIdx}`;

  col = COLUMNS;
  colSmall = COLUMNS_SMALL;

  constructor() {
    effect(() => {
      if (this.jobs()) {
        this.selection.clear();
      }
    });
  }

  private jobUpdateFields(
    jobs: Pick<JobWithUpdate, 'jobId' | 'productsIdx' | 'products.priceUpdate'>[],
  ): Partial<Job>[] {
    return jobs.map((job) => ({
      jobId: job.jobId,
      [`products.${job.productsIdx}.price`]: job['products.priceUpdate'],
    }));
  }
}
