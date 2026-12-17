import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { isEqual } from 'lodash-es';
import { tap, catchError, firstValueFrom, Observable, of, switchMap } from 'rxjs';
import { notNullOrThrow } from 'src/app/library';
import { LoginService } from 'src/app/login';
import { defaultJobsUserPreferences, JobsUserPreferences } from '../interfaces/jobs-user-preferences';
import { JobsApiService } from './jobs-api.service';

@Service()
export class JobsUserPreferencesService {
  readonly #api = inject(JobsApiService);
  readonly #login = inject(LoginService);

  #preferences$ = this.#login.user$.pipe(
    switchMap((user) => (user ? this.#api.getUserPreferences() : of(undefined))),
    catchError((err) => this.#setMissingPreferences(err)),
  );

  #preferencesResource = rxResource({
    stream: () => this.#preferences$,
    equal: isEqual,
  });
  readonly userPreferences = this.#preferencesResource.value.asReadonly();

  async patchUserPreferences(patch: Partial<JobsUserPreferences>): Promise<JobsUserPreferences> {
    const update = {
      ...notNullOrThrow(this.userPreferences()),
      ...patch,
    };
    const updated = await firstValueFrom(this.#api.setUserPreferences(update));
    this.#preferencesResource.set(updated);
    return updated;
  }

  #setMissingPreferences(error: unknown): Observable<JobsUserPreferences> {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return this.#api.setUserPreferences(defaultJobsUserPreferences());
    }
    throw error;
  }
}
