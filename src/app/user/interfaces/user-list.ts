import { z } from 'zod';
import { UserSchema } from './user';

export const UserListSchema = UserSchema.pick({
  username: true,
  name: true,
  last_login: true,
  modules: true,
  userDisabled: true,
});
export type UserList = z.infer<typeof UserListSchema>;
