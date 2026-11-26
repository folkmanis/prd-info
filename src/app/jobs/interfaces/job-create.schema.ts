import { z } from 'zod';
import { JobSchema } from './job.schema';

export const JobCreateSchema = JobSchema.omit({
  jobId: true,
});
export type JobCreate = z.infer<typeof JobCreateSchema>;
