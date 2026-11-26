import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { resolveCatching } from 'src/app/library';
import { z } from 'zod';
import { Job, jobIdToString, NewJob } from '../../interfaces';
import { JobService } from '../../services/job.service';
import { UploadRef } from './upload-ref';
import { UploadRefService } from './upload-ref.service';

const reproJobCopy: (oldJob: Job) => NewJob = (oldJob) => ({
  ...oldJob,
  receivedDate: new Date(),
  dueDate: new Date(),
  comment: `[${oldJob.jobId}] ${oldJob.comment ?? ''}`.trimEnd(),
  jobStatus: {
    generalStatus: 20,
    timestamp: new Date(),
  },
});

export const copyReproJob: ResolveFn<NewJob> = (route, state) =>
  resolveCatching(state.url, async () => {
    const oldJobId = jobIdToString.parse(route.queryParams.copyId);
    const oldJob = await inject(JobService).getJob(oldJobId);
    const newJob = reproJobCopy(oldJob);
    return newJob;
  });

export const copyJobFiles: ResolveFn<UploadRef | null> = (route, state) =>
  resolveCatching(state.url, async () => {
    const uploadRefService = inject(UploadRefService);

    if (route.queryParams.copyFiles === 'true') {
      const oldJobId = jobIdToString.parse(route.queryParams.copyId);
      const fileNames = z.string().array().parse(route.queryParamMap.getAll('fileNames'));
      return uploadRefService.setJobFolderCopy(oldJobId, fileNames);
    } else {
      return null;
    }
  });
