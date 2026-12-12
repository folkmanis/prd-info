import { isoDatetimeToDate, stringToArray } from 'src/app/library';
import { z } from 'zod';

export const UserSessionSchema = z.object({
  _id: z.string(),
  lastSeen: z.object({
    date: isoDatetimeToDate,
    ip: z.string(),
  }),
});
export type UserSession = z.infer<typeof UserSessionSchema>;

export const DeleteSessionsQuerySchema = z.object({
  ids: stringToArray(z.string()),
});
export type DeleteSessionsQuery = z.infer<typeof DeleteSessionsQuerySchema>;
