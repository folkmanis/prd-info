import { User, UserSchema } from './user';
import { z } from 'zod';

export const UserCreateSchema = UserSchema.omit({
  last_login: true,
}).extend({
  password: z.string(),
});
export type UserCreate = z.infer<typeof UserCreateSchema>;

export function newUser(): User {
  return {
    username: '',
    name: '',
    userDisabled: false,
    eMail: '',
    modules: [],
    prefersDarkMode: false,
  };
}
