import { z } from 'zod';

export const JobsWithoutInvoicesTotalsSchema = z.object({
  _id: z.string(),
  jobs: z.number(),
  totals: z.number(),
  noPrice: z.number(),
});
export type JobsWithoutInvoicesTotals = z.infer<typeof JobsWithoutInvoicesTotalsSchema>;
