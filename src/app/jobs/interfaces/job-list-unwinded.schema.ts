import { z } from 'zod';
import { JobListSchema } from './job-list.schema';
import { JobProductSchema } from './job-product.schema';

export const JobListUnwindedSchema = z
  .object({
    ...JobListSchema.shape,
    productsIdx: z.number().int(),
    products: JobProductSchema,
  })
  .extend({});
export type JobListUnwinded = z.infer<typeof JobListUnwindedSchema>;
