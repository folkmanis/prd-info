import { evaluate } from 'simple-math-evaluator';
import { nullableString, optionalString, pickNotNull } from 'src/app/library';
import { z } from 'zod';
import { JOB_CATEGORIES, JobCreate, JobUpdate, ProductionSchema } from '../../interfaces';

const jobStatusModel = z.codec(
  z.object({
    generalStatus: z.number().int(),
    timestamp: z.date(),
  }),
  z.number(),
  {
    encode: (value) => ({
      generalStatus: value,
      timestamp: new Date(),
    }),
    decode: (value) => value.generalStatus,
  },
);

const evaluatedString = z.codec(z.number(), z.string(), {
  encode: (value, ctx) => {
    try {
      return evaluate(value).value;
    } catch (error) {
      ctx.issues.push({ code: 'custom', input: value, message: 'Nav skaitlisks rezultāts' });
      return z.NEVER;
    }
  },
  decode: (value) => value.toString(),
});

const productionModel = z.codec(ProductionSchema, JOB_CATEGORIES, {
  encode: (value) => ({ category: value }),
  decode: (value) => value.category,
});

export const JobProductModelSchema = z.object({
  name: z.string(),
  units: z.string(),
  price: evaluatedString,
  count: evaluatedString,
  comment: optionalString,
});
export type JobProductModel = z.infer<typeof JobProductModelSchema>;

export const JobModelSchema = z.object({
  customer: z.string(),
  name: z.string(),
  receivedDate: z.date(),
  dueDate: z.date(),
  customerJobId: nullableString,
  comment: nullableString,
  jobStatus: jobStatusModel,
  production: productionModel,
  products: z.array(JobProductModelSchema),
});
export type JobModel = z.infer<typeof JobModelSchema>;

export function jobToModel(job: z.input<typeof JobModelSchema>): JobModel {
  return JobModelSchema.decode(job);
}

export function modelToJobCreate(model: JobModel): JobCreate {
  const create = JobModelSchema.encode(model);
  return pickNotNull(create);
}

export function modelToJobUpdate(model: Partial<JobModel>): JobUpdate {
  const update = JobModelSchema.partial().encode(model);
  return update;
}
