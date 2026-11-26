import { z } from 'zod';

export const ProductProductionStageMaterialSchema = z.object({
  materialId: z.string(),
  amount: z.number(),
  fixedAmount: z.number(),
});
export type ProductProductionStageMaterial = z.infer<typeof ProductProductionStageMaterialSchema>;

export const ProductProductionStageSchema = z.object({
  productionStageId: z.string(),
  amount: z.number(),
  fixedAmount: z.number(),
  materials: z.array(ProductProductionStageMaterialSchema),
});
export type ProductProductionStage = z.infer<typeof ProductProductionStageSchema>;
