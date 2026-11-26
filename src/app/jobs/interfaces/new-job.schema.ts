import { JobSchema } from './job.schema';
import { z } from 'zod';

export const NewJobSchema = JobSchema.omit({ jobId: true });
export type NewJob = z.infer<typeof NewJobSchema>;
