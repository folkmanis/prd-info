import { isoDatetimeToDate } from 'src/app/library';
import { z } from 'zod';

export const TimeStampsSchema = z.object({
  created: isoDatetimeToDate,
  updated: isoDatetimeToDate.optional(),
});

export type TimeStamps = z.infer<typeof TimeStampsSchema>;
