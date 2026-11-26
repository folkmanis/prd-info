import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Job, jobIdToString } from 'src/app/jobs/interfaces';
import { resolveCatching } from 'src/app/library';
import { JobService } from '../../services/job.service';

export const resolveReproJob: ResolveFn<Job> = (route) =>
  resolveCatching('jobs/repro/', async () => {
    const jobId = jobIdToString.parse(route.paramMap.get('jobId'));
    return inject(JobService).getJob(jobId);
  });
