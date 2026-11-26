import { z } from 'zod';

export const JobProductionStageMaterialSchema = z.object({
  materialId: z.string(),
  amount: z.number(),
  fixedAmount: z.number(),
  cost: z.number(),
});
export type JobProductionStageMaterial = z.infer<typeof JobProductionStageMaterialSchema>;

export const JobProductionStageSchema = z.object({
  productionStageId: z.string(),
  materials: z.array(JobProductionStageMaterialSchema),
  amount: z.number(),
  fixedAmount: z.number(),
  productionStatus: z.number().int(),
  dropFolder: z.string().array().optional(),
});
export type JobProductionStage = z.infer<typeof JobProductionStageSchema>;

export function newJobProductionStage(): JobProductionStage {
  return {
    productionStageId: '',
    materials: [],
    amount: 0,
    fixedAmount: 0,
    productionStatus: 10,
  };
}

export function newJobProductionStageMaterial(): JobProductionStageMaterial {
  return {
    materialId: '',
    amount: 0,
    fixedAmount: 0,
    cost: 0,
  };
}
