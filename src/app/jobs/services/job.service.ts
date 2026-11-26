import { HttpResourceRef } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { FilterInput, toFilterSignal } from 'src/app/library';
import {
  Job,
  JobBulkUpdate,
  JobCreate,
  JobFilter,
  JobList,
  JobListUnwinded,
  JobsWithoutInvoicesTotals,
  JobUpdate,
} from '../interfaces';
import { JobsApiService } from './jobs-api.service';

@Service()
export class JobService {
  #api = inject(JobsApiService);

  async newJob(job: JobCreate): Promise<Job> {
    return this.#api.insertOne(job);
  }

  async updateJob(jobId: number, job: JobUpdate): Promise<Job> {
    return this.#api.updateOne(jobId, job);
  }

  createFolder(jobId: number): Promise<Job> {
    return this.#api.createFolder(jobId);
  }

  async updateJobs(jobs: JobBulkUpdate[]): Promise<number> {
    const result = await this.#api.updateMany(jobs);
    return result.count;
  }

  getJob(jobId: number): Promise<Job> {
    return this.#api.getOne(jobId);
  }

  getJobsResource(filter: FilterInput<JobFilter | undefined>): HttpResourceRef<JobList[] | undefined> {
    return this.#api.jobsResource(toFilterSignal(filter));
  }

  getJobsUnwindedResource(filter: FilterInput<JobFilter | undefined>): HttpResourceRef<JobListUnwinded[] | undefined> {
    return this.#api.jobsUnwindedResource(toFilterSignal(filter));
  }

  getJobListUnwinded(filter: JobFilter = {}): Promise<JobListUnwinded[]> {
    return this.#api.getAllUnwinded(filter);
  }

  getJobsWithoutInvoicesTotals(): Observable<JobsWithoutInvoicesTotals[]> {
    return this.#api.jobsWithoutInvoicesTotals();
  }
}
