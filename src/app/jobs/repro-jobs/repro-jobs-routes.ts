import { Route } from '@angular/router';
import { canComponentDeactivate } from 'src/app/library';
import { JobListComponent } from './job-list/job-list.component';
import { JobViewComponent } from './job-view/job-view.component';
import { ReproJobEditComponent } from './repro-job-edit/repro-job-edit.component';
import { resolveCustomerList } from './services/customers.resolver';
import { newReproJob } from './services/new-repro-job.resolver';
import { resolveReproJob } from './services/repro-job-resolver';
import { jobIdResolver } from './services/job-id.resolver';
import { inject } from '@angular/core';
import { UploadRefService } from './services/upload-ref.service';
import { copyJobFiles, copyReproJob } from './services/copy-job.resolver';

export default [
  {
    path: 'new',
    component: ReproJobEditComponent,
    resolve: {
      job: newReproJob,
      uploadRef: () => inject(UploadRefService).retrieveUploadRef(),
      customers: resolveCustomerList,
    },
    canDeactivate: [canComponentDeactivate],
    data: {
      jobId: null,
    },
    title: 'Jauns repro darbs',
  },
  {
    path: 'copy',
    component: ReproJobEditComponent,
    resolve: {
      job: copyReproJob,
      uploadRef: copyJobFiles,
      customers: resolveCustomerList,
    },
    canDeactivate: [canComponentDeactivate],
    data: {
      jobId: null,
    },
    title: 'Repro darba kopija',
  },
  {
    path: ':jobId',
    resolve: {
      job: resolveReproJob,
    },
    title: (route) => `Repro darbs ${route.paramMap.get('jobId')}`,
    runGuardsAndResolvers: 'always',
    children: [
      {
        path: 'edit',
        component: ReproJobEditComponent,
        canDeactivate: [canComponentDeactivate],
        resolve: {
          customers: resolveCustomerList,
          jobId: jobIdResolver,
        },
        data: {
          uploadRef: null,
        },
      },
      {
        path: '',
        component: JobViewComponent,
        pathMatch: 'full',
      },
      {
        path: '**',
        redirectTo: '',
      },
    ],
  },
  {
    path: '',
    component: JobListComponent,
    pathMatch: 'full',
    runGuardsAndResolvers: 'paramsOrQueryParamsChange',
    title: 'Repro darbu saraksts',
  },
  {
    path: '**',
    redirectTo: '',
  },
] as Route[];
