import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { resolveCatching, validateId } from 'src/app/library';
import { User, UsersService } from 'src/app/user';
import { z } from 'zod';

export const resolveUser: ResolveFn<User> = (route, state) =>
  resolveCatching(state.url, () => inject(UsersService).getUser(z.string().parse(route.paramMap.get('id'))));
