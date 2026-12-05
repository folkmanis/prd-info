import { inject, Service, Signal } from '@angular/core';
import { SchemaPath } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { FilterInput, toFilterSignal } from 'src/app/library';
import { User, UserCreate, UsersFilter, UserUpdate } from '../interfaces';
import { UsersApiService } from './users-api.service';

@Service()
export class UsersService {
  #api = inject(UsersApiService);

  getUsersResource(filter?: FilterInput<UsersFilter | undefined>) {
    return this.#api.usersResource(toFilterSignal(filter));
  }

  getUser(username: string): Promise<User> {
    return this.#api.getOne(username);
  }

  async updateUser(username: string, update: UserUpdate): Promise<User> {
    await this.#api.updateOne(username, update);
    return this.getUser(username);
  }

  async updatePassword(username: string, password: string): Promise<User> {
    await this.#api.passwordUpdate(username, password);
    return this.getUser(username);
  }

  async addUser(data: UserCreate): Promise<User> {
    const user = await this.#api.insertOne(data);
    return this.getUser(user.username);
  }

  deleteUser(username: string): Promise<boolean> {
    return firstValueFrom(this.#api.deleteOne(username));
  }

  getUserSessionsResource(username: Signal<string>) {
    return this.#api.userSessionsResource(username);
  }

  deleteSessions(username: string, sessionIds: string[]): Promise<number> {
    return this.#api.deleteSessions(username, { ids: sessionIds });
  }

  uploadToFirestore(username: string) {
    return this.#api.uploadToFirestore(username);
  }

  validateHttpUsername(schema: SchemaPath<string>): void {
    this.#api.validate(schema, 'username');
  }
}
