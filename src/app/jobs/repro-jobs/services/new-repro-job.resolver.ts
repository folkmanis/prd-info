import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Job, NewJob } from '../../interfaces';
import { ReproJobService } from './repro-job.service';

const defaultReproJob: (template?: Partial<Job>) => NewJob = (template) => ({
  name: template?.name ?? '',
  customer: template?.customer ?? '',
  receivedDate: new Date(),
  dueDate: new Date(),
  production: template?.production ?? {
    category: 'repro' as const,
  },
  comment: template?.comment,
  customerJobId: template?.customerJobId,
  jobStatus: {
    generalStatus: 20,
    timestamp: new Date(),
  },
  products: template?.products ?? [],
});

export const newReproJob: ResolveFn<NewJob> = async (route) => {
  const template = inject(ReproJobService).retrieveJobTemplate();
  return defaultReproJob(template);
};
