import { optionalToNullable } from 'src/app/library';
import { UserSchema } from './user';
import { z } from 'zod';

export const UserSelfChangeableSchema = optionalToNullable(UserSchema)
  .pick({
    eMail: true,
    name: true,
    google: true,
    prefersDarkMode: true,
  })
  .extend({
    password: z.string(),
  })
  .partial();
export type UserSelfChangeable = z.infer<typeof UserSelfChangeableSchema>;
