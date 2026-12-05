import { z } from 'zod';
import { UserSchema } from './user';
import { optionalToNullable } from 'src/app/library';

export const UserUpdateSchema = optionalToNullable(UserSchema)
  .omit({
    last_login: true,
    username: true,
  })
  .partial();
export type UserUpdate = z.infer<typeof UserUpdateSchema>;
