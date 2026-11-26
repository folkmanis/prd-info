import { Product, ProductCreate, ProductUpdate } from 'src/app/interfaces';
import { nullableString, pickNotNull } from 'src/app/library';
import { z } from 'zod';

export const ProductEditModelSchema = z.object({
  name: z.string(),
  inactive: z.boolean(),
  category: z.string(),
  description: nullableString,
  units: z.string(),
});
export type ProductEditModel = z.infer<typeof ProductEditModelSchema>;

export function productToModel(product: Product): ProductEditModel {
  return ProductEditModelSchema.decode(product);
}

export function modelToProductUpdate(model: Partial<ProductEditModel>): ProductUpdate {
  const update = ProductEditModelSchema.partial().encode(model);
  return update;
}

export function modelToProductCreate(model: ProductEditModel): ProductCreate {
  const create = pickNotNull(ProductEditModelSchema.encode(model));
  return {
    ...create,
    prices: [],
  };
}
