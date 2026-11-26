import { z } from 'zod';
import { JobSchema } from './job.schema';
import { optionalToNullable } from 'src/app/library';

export const JobUpdateSchema = optionalToNullable(JobSchema)
  .omit({
    jobId: true,
  })
  .partial();
export type JobUpdate = z.infer<typeof JobUpdateSchema>;

export const JobBulkUpdateSchema = z.object({
  jobId: z.number(),
  ...JobUpdateSchema.shape,
});
export type JobBulkUpdate = z.infer<typeof JobBulkUpdateSchema>;

export const JobBulkUpdateResponseSchema = z.object({
  count: z.number().int().nonnegative(),
});
export type JobBulkUpdateResponse = z.infer<typeof JobBulkUpdateResponseSchema>;
