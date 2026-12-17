import { HttpErrorResponse } from '@angular/common/http';
import { computed, inject, Service, Signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { get } from 'lodash-es';
import { catchError, firstValueFrom, Observable, of, switchMap } from 'rxjs';
import { LoginService } from 'src/app/login';
import { KastesUserPreferences } from '../interfaces';
import { KastesApiService } from './kastes-api.service';

type P = KastesUserPreferences;

export function kastesPreferences(): Signal<P>;
export function kastesPreferences<K1 extends keyof P>(k1: K1): Signal<P[K1]>;
export function kastesPreferences<K1 extends keyof P, K2 extends keyof P[K1]>(k1: K1, k2: K2): Signal<P[K1][K2]>;
export function kastesPreferences(...path: string[]): Signal<unknown> {
  const preferences = inject(KastesPreferencesService).preferences;
  return computed(() => {
    const value = preferences();
    return path.length ? get(value, path, value) : value;
  });
}

const DEFAULT_USER_PREFERENCES: KastesUserPreferences = {};

@Service()
export class KastesPreferencesService {
  #api = inject(KastesApiService);
  #login = inject(LoginService);

  #kastesUserPreferences$ = this.#login.user$.pipe(
    switchMap((user) => (user ? this.#api.getUserPreferences() : of(undefined))),
    catchError((err) => this.#setDefaultPreferences(err)),
  );
  #userPreferencesResource = rxResource({
    stream: () => this.#kastesUserPreferences$,
  });

  preferences = computed(() =>
    this.#userPreferencesResource.hasValue() ? this.#userPreferencesResource.value() : undefined,
  );

  async updateUserPreferences(update: Partial<KastesUserPreferences>): Promise<void> {
    if (this.#userPreferencesResource.hasValue() === false) {
      return;
    }
    const oldValue = this.#userPreferencesResource.value();
    const updated = await firstValueFrom(this.#api.setUserPreferences({ ...oldValue, ...update }));
    this.#userPreferencesResource.set(updated);
  }

  #setDefaultPreferences(err: unknown): Observable<KastesUserPreferences> {
    if (err instanceof HttpErrorResponse && err.status === 404) {
      return this.#api.setUserPreferences(DEFAULT_USER_PREFERENCES);
    }
    throw err;
  }
}
