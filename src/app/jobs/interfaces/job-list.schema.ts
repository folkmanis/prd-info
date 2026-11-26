import { z } from 'zod';
import { JobSchema } from './job.schema';
import { JOB_CATEGORIES } from './job-categories';

export const JobListSchema = JobSchema.pick({
  jobId: true,
  customer: true,
  name: true,
  customerJobId: true,
  receivedDate: true,
  dueDate: true,
  products: true,
  invoiceId: true,
  jobStatus: true,
  comment: true,
}).extend({
  production: z.object({ category: JOB_CATEGORIES }),
  custCode: z.string(),
});
export type JobList = z.infer<typeof JobListSchema>;
