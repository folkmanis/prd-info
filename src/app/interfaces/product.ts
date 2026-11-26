import { z } from 'zod';
import { isoDatetimeToDate, optionalString, optionalToNullable, stringToInt } from '../library';
import { ProductProductionStageSchema } from './product-production-stage';

export const CustomerProductSchema = z.object({
  productName: z.string(),
  category: z.string(),
  units: z.string(),
  description: z.string().optional(),
  customerName: z.string().optional(),
  price: z.number().optional(),
  lastUsed: isoDatetimeToDate.optional(),
});
export type CustomerProduct = z.infer<typeof CustomerProductSchema>;

export const ProductPriceSchema = z.object({
  customerName: z.string(),
  price: z.number(),
  lastUsed: isoDatetimeToDate.optional(),
});
export type ProductPrice = z.infer<typeof ProductPriceSchema>;

export const ProductSchema = z.object({
  _id: z.string(),
  name: z.string(),
  inactive: z.boolean(),
  category: z.string(),
  description: z.string().optional(),
  units: z.string(),
  prices: ProductPriceSchema.array(),
  productionStages: ProductProductionStageSchema.array().optional(),
  paytraqId: z.number().optional(),
});
export type Product = z.infer<typeof ProductSchema>;

export const ProductUpdateSchema = optionalToNullable(ProductSchema)
  .omit({
    _id: true,
  })
  .partial();
export type ProductUpdate = z.infer<typeof ProductUpdateSchema>;

export const ProductListSchema = ProductSchema.pick({
  _id: true,
  category: true,
  name: true,
  inactive: true,
});
export type ProductList = z.infer<typeof ProductListSchema>;

export const ProductCreateSchema = ProductSchema.omit({
  _id: true,
});
export type ProductCreate = z.infer<typeof ProductCreateSchema>;

export const ProductsFilterSchema = z
  .object({
    name: optionalString,
    start: stringToInt,
    limit: stringToInt,
    disabled: z.stringbool(),
  })
  .partial();
export type ProductsFilter = z.infer<typeof ProductsFilterSchema>;
