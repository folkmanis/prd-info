import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { SchemaPath } from '@angular/forms/signals';
import { isEqual } from 'lodash-es';
import { firstValueFrom, map, Observable } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import { pluckDeletedCount } from 'src/app/interfaces';
import { httpFilterSignal, stringToArray, validateAsync, validatePropertyHttp, validatorFn } from 'src/app/library';
import { cacheable, httpParams, httpResponseRequest } from 'src/app/library/http';
import { DEMO_MODE } from 'src/app/services/app-mode.provider';
import {
  DeleteSessionsQuery,
  DeleteSessionsQuerySchema,
  User,
  UserCreate,
  UserCreateSchema,
  UserList,
  UserListSchema,
  UserSchema,
  UserSession,
  UserSessionSchema,
  UsersFilter,
  UsersFilterSchema,
  UserUpdate,
  UserUpdateSchema,
} from '../interfaces';

@Service()
export class UsersApiService {
  readonly #path = getAppParams('apiPath') + 'users/';
  #http = inject(HttpClient);

  private isDemo = inject(DEMO_MODE);

  getOne(name: string): Promise<User> {
    const data$ = this.#http.get(this.#path + name, cacheable());
    return validateAsync(UserSchema, data$);
  }

  usersResource(filter: Signal<UsersFilter | undefined>): HttpResourceRef<UserList[]> {
    const query = httpFilterSignal(UsersFilterSchema, filter);
    return httpResource(() => httpResponseRequest(this.#path, query().cacheable()), {
      defaultValue: [],
      parse: validatorFn(UserListSchema.array()),
      equal: isEqual,
    });
  }

  userSessionsResource(username: Signal<string>): HttpResourceRef<UserSession[] | undefined> {
    return httpResource(
      () => (username() ? httpResponseRequest(this.#path + username() + '/sessions', cacheable()) : undefined),
      {
        parse: validatorFn(UserSessionSchema.array()),
        equal: isEqual,
      },
    );
  }

  updateOne(id: string | number, update: UserUpdate): Promise<User> {
    this.#checkDemoMode();
    const data = UserUpdateSchema.encode(update);
    const data$ = this.#http.patch(this.#path + id, data);
    return validateAsync(UserSchema, data$);
  }

  insertOne(create: UserCreate): Promise<User> {
    this.#checkDemoMode();
    const data = UserCreateSchema.encode(create);
    return validateAsync(UserSchema, this.#http.put(this.#path, data));
  }

  deleteOne(id: string): Observable<boolean> {
    this.#checkDemoMode();
    return this.#http.delete(this.#path + id).pipe(pluckDeletedCount(), map(Boolean));
  }

  validate<K extends keyof Pick<User, 'username' | 'name'>>(schema: SchemaPath<User[K]>, key: K): void {
    validatePropertyHttp(this.#path + 'validate', schema, key, UserSchema.shape[key]);
  }

  uploadToFirestore(id: string): Promise<number> {
    this.#checkDemoMode();
    const data$ = this.#http
      .post<{ updatedCount: number }>(this.#path + id + '/firestore/upload', {})
      .pipe(map((data) => data.updatedCount));
    return firstValueFrom(data$);
  }

  passwordUpdate(username: string, password: string): Promise<User> {
    this.#checkDemoMode();
    const data$ = this.#http.patch(this.#path + username + '/password', { password });
    return validateAsync(UserSchema, data$);
  }

  async deleteSessions(username: string, query: DeleteSessionsQuery): Promise<number> {
    this.#checkDemoMode();
    const params = DeleteSessionsQuerySchema.encode(query);
    const data$ = this.#http.delete(this.#path + username + '/session', httpParams(params)).pipe(pluckDeletedCount());

    return firstValueFrom(data$);
  }

  #checkDemoMode(): void | never {
    if (this.isDemo) {
      throw new Error('restricted in demo mode');
    }
  }
}
