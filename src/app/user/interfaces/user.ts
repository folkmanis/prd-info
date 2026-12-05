import { isoDatetimeToDate } from 'src/app/library';
import { z } from 'zod';
import { SYSTEM_MODULES } from './system-modules';

export const GoogleUserSchema = z.object({
  id: z.string(),
  email: z.email(),
  verified_email: z.boolean().optional(),
  name: z.string(),
  given_name: z.string().optional(),
  family_name: z.string(),
  picture: z.url(),
  hd: z.string().optional(),
});
export type GoogleUser = z.infer<typeof GoogleUserSchema>;

export const UserSchema = z.object({
  username: z.string(),
  last_login: isoDatetimeToDate.optional(),
  name: z.string(),
  modules: SYSTEM_MODULES.array(),
  prefersDarkMode: z.boolean(),
  userDisabled: z.boolean(),
  eMail: z.email({ pattern: z.regexes.html5Email }).optional(),
  google: GoogleUserSchema.optional(),
});
export type User = z.infer<typeof UserSchema>;
