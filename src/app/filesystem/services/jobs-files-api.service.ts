import { HttpClient, HttpEvent, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { isEqual } from 'lodash-es';
import { concatMap, from, map, Observable, reduce } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import { Job, JobSchema } from 'src/app/jobs';
import {
  cacheable,
  httpFilterSignal,
  httpResponseRequest,
  rxValidator,
  stringToArray,
  validateAsync,
  validatorFn,
} from 'src/app/library';
import { z } from 'zod';
import { FileElement, FileElementSchema } from '../interfaces/file-element';
import { FileLocationTypes } from '../interfaces/file-location-types';

const PathFilterSchema = z
  .object({
    path: stringToArray(z.string(), '/'),
  })
  .partial();
export type PathFilter = z.infer<typeof PathFilterSchema>;

@Service()
export class JobsFilesApiService {
  #path = getAppParams('apiPath') + 'jobs/files/';
  #http = inject(HttpClient);

  userFileUpload(form: FormData): Observable<HttpEvent<{ names: string[] }>> {
    return this.#http.put<{ names: string[] }>(this.#path + 'user/upload', form, {
      observe: 'events',
    });
  }

  transferUserfilesToJob(jobId: number, fileNames: string[]): Observable<Job> {
    return this.#http
      .patch(this.#path + 'move/user/' + jobId, {
        fileNames,
      })
      .pipe(rxValidator(JobSchema));
  }

  transferFtpFilesToJob(jobId: number, fileNames: string[][]): Observable<Job> {
    return this.#http
      .patch(`${this.#path}copy/ftp/${jobId}`, {
        files: fileNames,
      })
      .pipe(rxValidator(JobSchema));
  }

  deleteUserFiles(fileNames: string[]): Observable<number> {
    return from(fileNames).pipe(
      concatMap((fileName) => this.#http.delete<{ deletedCount: number }>(this.#path + 'user/' + fileName)),
      map((resp) => resp.deletedCount),
      reduce((acc, value) => acc + value, 0),
    );
  }

  readFtp(path?: string): Observable<FileElement[]> {
    return this.#http.get(this.#path + 'read/ftp', cacheable({ path })).pipe(rxValidator(FileElementSchema.array()));
  }

  dropFoldersResource(filter: Signal<PathFilter | undefined>): HttpResourceRef<FileElement[] | undefined> {
    const query = httpFilterSignal(PathFilterSchema, filter);
    return httpResource(() => httpResponseRequest(this.#path + 'read/drop-folder', query()), {
      parse: validatorFn(FileElementSchema.array()),
      equal: isEqual,
    });
  }

  updateFilesLocation(jobId: number): Promise<Job> {
    const result$ = this.#http.patch(this.#path + jobId + '/update-files-location', {});
    return validateAsync(JobSchema, result$);
  }

  copyFromJobToJob(srcJobId: number, dstJobId: number): Observable<Job> {
    return this.#http.put(this.#path + srcJobId + '/copy/' + dstJobId, {}).pipe(rxValidator(JobSchema));
  }

  copyFile(
    srcType: FileLocationTypes,
    dstType: FileLocationTypes,
    srcPath: string,
    dstPath: string,
  ): Observable<number> {
    const body = {
      ['source-path']: srcPath,
      ['destination-path']: dstPath,
    };
    return this.#http.patch(this.#path + `copy/${srcType}/${dstType}`, body).pipe(
      rxValidator(z.object({ copied: z.number() })),
      map((resp) => resp.copied),
    );
  }
}
