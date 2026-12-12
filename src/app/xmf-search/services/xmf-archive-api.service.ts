import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom, map, Observable } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import { httpFilter, httpParams, validateAsync, validatorFn } from 'src/app/library';
import { z } from 'zod';
import {
  ArchiveFacet,
  ArchiveFacetSchema,
  ArchiveRecord,
  SearchFilter,
  searchFilterToQuery,
  XmfUserPreferences,
  XmfUserPreferencesSchema,
} from '../interfaces';

@Service()
export class XmfArchiveApiService {
  #path = getAppParams('apiPath') + 'xmf-search/';
  #http = inject(HttpClient);

  getXmfCustomers(): Observable<string[]> {
    return this.#http.get(this.#path + 'customers').pipe(map(validatorFn(z.string().array())));
  }

  getArchive(filter: SearchFilter): Promise<ArchiveRecord[]> {
    const query = searchFilterToQuery.encode(filter);
    const data$ = this.#http.get(this.#path, httpParams(query)).pipe(map(validatorFn(ArchiveRecord.array())));
    return firstValueFrom(data$);
  }

  getCount(filter: SearchFilter): Observable<number> {
    const options = httpFilter(searchFilterToQuery, filter);
    return this.#http.get(this.#path + 'count', options).pipe(
      map(validatorFn(z.object({ count: z.number() }))),
      map((data) => data.count),
    );
  }

  getFacet(filter: SearchFilter): Observable<ArchiveFacet> {
    const options = httpFilter(searchFilterToQuery, filter);
    return this.#http.get(this.#path + 'facet', options).pipe(map(validatorFn(ArchiveFacetSchema)));
  }

  getUserPreferences(user?: string): Promise<XmfUserPreferences> {
    const path = `${this.#path}preferences/${user ?? ''}`;
    const data$ = this.#http.get(path);
    return validateAsync(XmfUserPreferencesSchema, data$);
  }

  setUserPreferences(preferences: XmfUserPreferences, user?: string): Promise<XmfUserPreferences> {
    const path = `${this.#path}preferences/${user ?? ''}`;
    const data$ = this.#http.patch(path, preferences);
    return validateAsync(XmfUserPreferencesSchema, data$);
  }
}
