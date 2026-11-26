import { z } from 'zod';
import { TimeStampsSchema } from './timestamps';

const UnitSchema = z.object({
  unitID: z.number(),
  unitName: z.string(),
});
export type Unit = z.infer<typeof UnitSchema>;

const GroupSchema = z.object({
  groupID: z.number(),
  groupName: z.string(),
});
export type Group = z.infer<typeof GroupSchema>;

const PaytraqProductItemSchema = z.object({
  itemID: z.number(),
  name: z.string(),
  unit: UnitSchema,
  hasImage: z.boolean(),
  status: z.number(),
  type: z.number(),
  orderLeadTime: z.number(),
  group: GroupSchema,
  hasLots: z.boolean(),
  timeStamps: TimeStampsSchema,
});
export type PaytraqProductItem = z.infer<typeof PaytraqProductItemSchema>;

export const PaytraqProductSchema = z.object({
  product: PaytraqProductItemSchema,
});
export type PaytraqProduct = z.infer<typeof PaytraqProductSchema>;

export const PaytraqProductsSchema = z.object({
  products: z.object({ product: PaytraqProductItemSchema.array() }).optional(),
});
export type PaytraqProducts = z.infer<typeof PaytraqProductsSchema>;
