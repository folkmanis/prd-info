import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { SchemaPath } from '@angular/forms/signals';
import { isEqual } from 'lodash-es';
import { firstValueFrom, map, Observable } from 'rxjs';
import { getAppParams } from 'src/app/app-params';
import {
  CustomerProduct,
  CustomerProductSchema,
  pluckDeletedCount,
  Product,
  ProductCreate,
  ProductCreateSchema,
  ProductList,
  ProductListSchema,
  ProductProductionStage,
  ProductProductionStageSchema,
  ProductSchema,
  ProductsFilter,
  ProductsFilterSchema,
  ProductUpdate,
  ProductUpdateSchema,
} from 'src/app/interfaces';
import { httpFilterSignal, validatePropertyHttp, validatorFn } from 'src/app/library';
import { cacheable, httpResponseRequest } from 'src/app/library/http';

@Service()
export class ProductsApiService {
  readonly #path = getAppParams('apiPath') + 'products/';
  #http = inject(HttpClient);

  productsResource(filter: Signal<ProductsFilter | undefined>): HttpResourceRef<ProductList[]> {
    const query = httpFilterSignal(ProductsFilterSchema, filter);

    return httpResource(() => httpResponseRequest(this.#path, query().cacheable()), {
      defaultValue: [],
      parse: validatorFn(ProductListSchema.array()),
      equal: isEqual,
    });
  }

  productResource(id: Signal<string | undefined>): HttpResourceRef<Product | undefined> {
    return httpResource(() => (id() ? httpResponseRequest(this.#path + id()) : undefined), {
      parse: validatorFn(ProductSchema),
      equal: isEqual,
    });
  }

  productByNameResource(name: Signal<string | undefined>): HttpResourceRef<Product | undefined> {
    return httpResource(() => (name() ? httpResponseRequest(this.#path + 'name/' + name()) : undefined), {
      parse: validatorFn(ProductSchema),
      equal: isEqual,
    });
  }

  getProducts(filter: ProductsFilter): Observable<ProductList[]> {
    const query = ProductsFilterSchema.encode(filter);
    const data$ = this.#http.get(this.#path, cacheable(query));
    return data$.pipe(map(validatorFn(ProductListSchema.array())));
  }

  getOne(id: string): Promise<Product> {
    const data$ = this.#http.get(this.#path + id).pipe(map(validatorFn(ProductSchema)));
    return firstValueFrom(data$);
  }

  getOneByName(name: string): Promise<Product> {
    const data$ = this.#http.get(this.#path + 'name/' + name).pipe(map(validatorFn(ProductSchema)));
    return firstValueFrom(data$);
  }

  deleteOne(id: string): Promise<number> {
    const data$ = this.#http.delete(this.#path + id).pipe(pluckDeletedCount());
    return firstValueFrom(data$);
  }

  updateOne(id: string, update: ProductUpdate): Promise<Product> {
    const data = ProductUpdateSchema.encode(update);
    const update$ = this.#http.patch(this.#path + id, data).pipe(map(validatorFn(ProductSchema)));
    return firstValueFrom(update$);
  }

  insertOne(create: ProductCreate): Promise<Product> {
    const data = ProductCreateSchema.encode(create);
    const update$ = this.#http.put(this.#path, data).pipe(map(validatorFn(ProductSchema)));
    return firstValueFrom(update$);
  }

  validateProperty<K extends keyof Pick<Product, 'name'>>(schemaPath: SchemaPath<Product[K]>, key: K) {
    validatePropertyHttp(this.#path, schemaPath, key, ProductSchema.shape[key]);
  }

  productsCustomerResource(name: Signal<string | undefined>): HttpResourceRef<CustomerProduct[] | undefined> {
    return httpResource(() => (name() ? httpResponseRequest(this.#path + 'prices/customer/' + name()) : undefined), {
      parse: validatorFn(CustomerProductSchema.array()),
      equal: isEqual,
    });
  }

  productsCustomer(customer: string): Observable<CustomerProduct[]> {
    return this.#http
      .get(this.#path + 'prices/customer/' + customer, cacheable())
      .pipe(map(validatorFn(CustomerProductSchema.array())));
  }

  productionStages(productName: string): Promise<ProductProductionStage[]> {
    const data$ = this.#http
      .get<Record<string, unknown>[]>(this.#path + productName + '/productionStages', cacheable())
      .pipe(map(validatorFn(ProductProductionStageSchema.array())));
    return firstValueFrom(data$);
  }
}
