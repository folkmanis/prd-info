import { isoDateToDate, stringToArray } from 'src/app/library';
import { z } from 'zod';

export const JobsProductionFilterSchema = z
  .object({
    fromDate: isoDateToDate,
    toDate: isoDateToDate,
    jobStatus: stringToArray(z.number()),
    category: stringToArray(z.string()),
    customer: z.string(),
    sort: z.string(),
  })
  .partial();
export type JobsProductionFilter = z.infer<typeof JobsProductionFilterSchema>;
