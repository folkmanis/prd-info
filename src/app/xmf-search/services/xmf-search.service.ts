import { inject, resource, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { XmfArchiveApiService } from './xmf-archive-api.service';
import { XmfUserPreferences } from '../interfaces';
import { isEqual } from 'lodash-es';
import { notNullOrThrow } from 'src/app/library';
import { HttpErrorResponse } from '@angular/common/http';

const DEFAULT_XMF_USER_PREFERENCES: XmfUserPreferences = { customers: [] };

@Service()
export class XmfSearchService {
  #api = inject(XmfArchiveApiService);

  getXmfCustomers(): Observable<string[]> {
    return this.#api.getXmfCustomers();
  }

  #preferencesResource = resource<XmfUserPreferences, void>({
    loader: () => {
      return this.#getUserPreferences();
    },
    equal: isEqual,
  });

  readonly userPreferencesResource = this.#preferencesResource.asReadonly();
  readonly userPreferences = this.#preferencesResource.value.asReadonly();

  patchUserPreferences(patch: Partial<XmfUserPreferences>) {
    const update = {
      ...notNullOrThrow(this.userPreferences()),
      ...patch,
    };
    return this.#setUserPreferences(update);
  }

  async #setUserPreferences(preferences: XmfUserPreferences): Promise<XmfUserPreferences> {
    this.#preferencesResource.set(preferences);
    const updatedPreferences = await this.#api.setUserPreferences(preferences);
    if (isEqual(preferences, updatedPreferences) === false) {
      this.#preferencesResource.set(updatedPreferences);
    }
    return updatedPreferences;
  }

  async #getUserPreferences(): Promise<XmfUserPreferences> {
    try {
      return await this.#api.getUserPreferences();
    } catch (error) {
      return this.#setMissingPreferences(error);
    }
  }

  #setMissingPreferences(error: unknown): Promise<XmfUserPreferences> {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return this.#setUserPreferences(DEFAULT_XMF_USER_PREFERENCES);
    }
    throw error;
  }
}
