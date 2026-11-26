import { JobProductionStageSchema } from 'src/app/interfaces/job-production-stage';
import { isoDatetimeToDate } from 'src/app/library';
import { z } from 'zod';
import { KastesProductionSchema, ProductionSchema } from './job-categories';
import { JobProductSchema } from './job-product.schema';

export const jobIdSchema = z.number().int().nonnegative();

export const jobIdToString = z.codec(z.string(), jobIdSchema, {
  decode: (value) => Number.parseInt(value, 10),
  encode: (value) => value.toString(),
});

export const JobStatusSchema = z.object({
  generalStatus: z.number().int(),
  timestamp: isoDatetimeToDate,
});
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const FilesSchema = z.object({
  path: z.array(z.string()),
  fileNames: z.array(z.string()).optional(),
});
export type Files = z.infer<typeof FilesSchema>;

export const JobSchema = z.object({
  jobId: jobIdSchema,
  customer: z.string(),
  name: z.string(),
  receivedDate: isoDatetimeToDate,
  dueDate: isoDatetimeToDate,
  production: ProductionSchema,
  comment: z.string().optional(),
  customerJobId: z.string().optional(),
  jobStatus: JobStatusSchema,
  products: z.array(JobProductSchema),
  files: FilesSchema.optional(),
  productionStages: z.array(JobProductionStageSchema).optional(),
  invoiceId: z.string().optional(),
});
export type Job = z.infer<typeof JobSchema>;

export const KastesJobSchema = z.object({
  ...JobSchema.shape,
  production: KastesProductionSchema,
});
export type KastesJob = z.infer<typeof KastesJobSchema>;
