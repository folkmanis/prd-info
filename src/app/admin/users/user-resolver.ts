import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { validateId } from 'src/app/library';
import { User, UsersService } from 'src/app/user';

export const resolveUser: ResolveFn<User> = (route) =>
  inject(UsersService).getUser(validateId(route.paramMap.get('id')));
