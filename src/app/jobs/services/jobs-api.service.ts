import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { isEqual } from 'lodash-es';
import { map, Observable } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import { cacheable, httpFilter, httpResponseRequest, rxValidator, validateAsync, validatorFn } from 'src/app/library';
import { z } from 'zod';
import {
  Job,
  JobBulkUpdate,
  JobBulkUpdateResponse,
  JobBulkUpdateResponseSchema,
  JobBulkUpdateSchema,
  JobCreate,
  JobCreateSchema,
  JobFilter,
  JobFilterSchema,
  JobList,
  JobListSchema,
  JobListUnwinded,
  JobListUnwindedSchema,
  JobSchema,
  JobsProductionFilter,
  JobsProductionFilterSchema,
  JobsProductsTotals,
  JobsProductsTotalsSchema,
  JobsWithoutInvoicesTotals,
  JobsWithoutInvoicesTotalsSchema,
  JobUpdate,
  JobUpdateSchema,
} from '../interfaces';
import { JobsUserPreferences, JobsUserPreferencesSchema } from '../interfaces/jobs-user-preferences';

@Service()
export class JobsApiService {
  #path = getAppParams('apiPath') + 'jobs/';
  #http = inject(HttpClient);

  getAll(filter: JobFilter = {}): Promise<JobList[]> {
    const options = httpFilter(JobFilterSchema, filter);
    const response$ = this.#http.get(this.#path, options);
    return validateAsync(JobListSchema.array(), response$);
  }

  getAllUnwinded(filter: JobFilter = {}): Promise<JobListUnwinded[]> {
    const options = httpFilter(JobFilterSchema, filter);
    const response$ = this.#http.get(this.#path + 'unwinded/', options);
    return validateAsync(JobListUnwindedSchema.array(), response$);
  }

  getJobsCount(filter?: JobFilter): Observable<{ count: number }> {
    const options = httpFilter(JobFilterSchema, filter);
    const response$ = this.#http.get(this.#path + 'count', options);
    return response$.pipe(map(validatorFn(z.object({ count: z.number().nonnegative() }))));
  }

  getJobsCountUnwinded(filter?: JobFilter): Observable<{ count: number }> {
    const options = httpFilter(JobFilterSchema, filter);
    const response$ = this.#http.get(this.#path + 'unwinded/count', options);
    return response$.pipe(map(validatorFn(z.object({ count: z.number().nonnegative() }))));
  }

  jobsResource(filter: Signal<JobFilter | undefined>): HttpResourceRef<JobList[] | undefined> {
    return httpResource(
      () => (filter() ? httpResponseRequest(this.#path, httpFilter(JobFilterSchema, filter())) : undefined),
      {
        parse: validatorFn(JobListSchema.array()),
        equal: isEqual,
      },
    );
  }

  jobsUnwindedResource(filter: Signal<JobFilter | undefined>): HttpResourceRef<JobListUnwinded[] | undefined> {
    return httpResource(
      () =>
        filter() ? httpResponseRequest(this.#path + 'unwinded/', httpFilter(JobFilterSchema, filter())) : undefined,
      {
        parse: validatorFn(JobListUnwindedSchema.array()),
        equal: isEqual,
      },
    );
  }

  updateMany(jobs: JobBulkUpdate[]): Promise<JobBulkUpdateResponse> {
    const data = JobBulkUpdateSchema.array().encode(jobs);
    const response$ = this.#http.patch(this.#path, data);
    return validateAsync(JobBulkUpdateResponseSchema, response$);
  }

  getOne(jobId: number): Promise<Job> {
    const data$ = this.#http.get(this.#path + jobId);
    return validateAsync(JobSchema, data$);
  }

  insertOne(job: JobCreate): Promise<Job> {
    const data = JobCreateSchema.encode(job);
    const response$ = this.#http.put(this.#path, data);
    return validateAsync(JobSchema, response$);
  }

  updateOne(jobId: number, job: JobUpdate): Promise<Job> {
    const data = JobUpdateSchema.encode(job);
    const respone$ = this.#http.patch(this.#path + jobId, data);
    return validateAsync(JobSchema, respone$);
  }

  createFolder(jobId: number): Promise<Job> {
    const response$ = this.#http.patch(this.#path + jobId + '/createFolder', {});
    return validateAsync(JobSchema, response$);
  }

  jobsWithoutInvoicesTotals(): Observable<JobsWithoutInvoicesTotals[]> {
    return this.#http
      .get(this.#path + 'jobs-without-invoices-totals', cacheable())
      .pipe(map(validatorFn(JobsWithoutInvoicesTotalsSchema.array())));
  }

  getJobsProductionSummaryResource(
    filter: Signal<JobsProductionFilter | undefined>,
  ): HttpResourceRef<JobsProductsTotals[] | undefined> {
    return httpResource(
      () => {
        const f = filter();
        if (!f) return;
        const params = httpFilter(JobsProductionFilterSchema, f);
        return httpResponseRequest(this.#path + 'products/', params);
      },
      {
        parse: validatorFn(JobsProductsTotalsSchema.array()),
        equal: isEqual,
      },
    );
  }

  jobsProductionSummary(filter: JobFilter): Observable<JobsProductsTotals[]> {
    const params = httpFilter(JobFilterSchema, filter);
    const data$ = this.#http.get(this.#path + 'products/', params);
    return data$.pipe(map(validatorFn(JobsProductsTotalsSchema.array())));
  }

  getUserPreferences(): Observable<JobsUserPreferences> {
    return this.#http.get(this.#path + 'preferences/').pipe(rxValidator(JobsUserPreferencesSchema));
  }

  setUserPreferences(preferences: JobsUserPreferences): Observable<JobsUserPreferences> {
    return this.#http.patch(this.#path + 'preferences/', preferences).pipe(rxValidator(JobsUserPreferencesSchema));
  }
}
