import { optionalString } from 'src/app/library';
import { z } from 'zod';

export const UsersFilterSchema = z
  .object({
    name: optionalString,
  })
  .partial();
export type UsersFilter = z.infer<typeof UsersFilterSchema>;
