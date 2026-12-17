import { inject, resource, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { XmfArchiveApiService } from './xmf-archive-api.service';
import { XmfUserPreferences } from '../interfaces';
import { isEqual } from 'lodash-es';
import { notNullOrThrow } from 'src/app/library';
import { HttpErrorResponse } from '@angular/common/http';
import { LoginService } from 'src/app/login';

const DEFAULT_XMF_USER_PREFERENCES: XmfUserPreferences = { customers: [] };

@Service()
export class XmfSearchService {
  #api = inject(XmfArchiveApiService);
  #login = inject(LoginService);

  getXmfCustomers(): Observable<string[]> {
    return this.#api.getXmfCustomers();
  }

  #preferencesResource = resource({
    params: () => ({ user: this.#login.user() }),
    loader: async ({ params: { user } }) => {
      return user ? this.getUserPreferences() : undefined;
    },
    equal: isEqual,
  });

  readonly userPreferencesResource = this.#preferencesResource.asReadonly();
  readonly userPreferences = this.#preferencesResource.value.asReadonly();

  async patchUserPreferences(patch: Partial<XmfUserPreferences>) {
    const update = {
      ...notNullOrThrow(this.userPreferences()),
      ...patch,
    };
    return this.setUserPreferences(update);
  }

  async setUserPreferences(preferences: XmfUserPreferences, user?: string): Promise<XmfUserPreferences> {
    if (user) {
      return await this.#api.setUserPreferences(preferences, user);
    }
    this.#preferencesResource.set(preferences);
    const updatedPreferences = await this.#api.setUserPreferences(preferences);
    if (isEqual(preferences, updatedPreferences) === false) {
      this.#preferencesResource.set(updatedPreferences);
    }
    return updatedPreferences;
  }

  async getUserPreferences(user?: string): Promise<XmfUserPreferences> {
    try {
      return await this.#api.getUserPreferences(user);
    } catch (error) {
      return this.#setMissingPreferences(error, user);
    }
  }

  #setMissingPreferences(error: unknown, user?: string): Promise<XmfUserPreferences> {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return this.setUserPreferences(DEFAULT_XMF_USER_PREFERENCES, user);
    }
    throw error;
  }
}
