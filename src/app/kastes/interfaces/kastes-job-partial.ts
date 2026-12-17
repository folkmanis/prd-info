import { JobSchema, KastesJobSchema, KastesProductionSchema } from 'src/app/jobs';
import { z } from 'zod';

// export const KastesJobListSchema = KastesJobSchema.pick({
//   jobId: true,
//   customer: true,
//   name: true,
//   customerJobId: true,
//   receivedDate: true,
//   dueDate: true,
//   products: true,
//   invoiceId: true,
//   jobStatus: true,
// }).extend({
//   custCode: z.string(),
//   production: KastesProductionSchema,
// });
// export type KastesJobList = z.infer<typeof KastesJobListSchema>;

export const KastesJobListSchema = JobSchema.pick({
  jobId: true,
  name: true,
  receivedDate: true,
  dueDate: true,
}).extend({
  veikaliCount: z.number(),
});
export type KastesJobList = z.infer<typeof KastesJobListSchema>;
