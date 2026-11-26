import { inject, Service, Signal } from '@angular/core';
import {
  CustomerProduct,
  ProductCreate,
  Product,
  ProductList,
  ProductProductionStage,
  ProductProductionStageMaterial,
  ProductUpdate,
  ProductsFilter,
} from 'src/app/interfaces';
import { ProductsApiService } from 'src/app/services/prd-api/products-api.service';
import { assertNotNull, FilterInput, toFilterSignal } from '../library';
import { HttpResourceRef } from '@angular/common/http';
import { catchError, Observable, of } from 'rxjs';
import { SchemaPath } from '@angular/forms/signals';

@Service()
export class ProductsService {
  private api = inject(ProductsApiService);

  getProductsResource(filterSignal?: FilterInput<ProductsFilter>): HttpResourceRef<ProductList[]> {
    return this.api.productsResource(toFilterSignal(filterSignal));
  }

  getProducts(filter: ProductsFilter = {}): Observable<ProductList[]> {
    return this.api.getProducts(filter);
  }

  getProduct(id: string): Promise<Product> {
    return this.api.getOne(id);
  }

  getProductByNameResource(name: Signal<string | undefined>): HttpResourceRef<Product | undefined> {
    return this.api.productByNameResource(name);
  }

  getProductResource(id: Signal<string | undefined>): HttpResourceRef<Product | undefined> {
    return this.api.productResource(id);
  }

  getProductByName(name: string): Promise<Product> {
    return this.api.getOneByName(name);
  }

  productsCustomer(customer: string): Observable<CustomerProduct[]> {
    return this.api.productsCustomer(customer).pipe(catchError(() => of([] as CustomerProduct[])));
  }

  productsCustomerResource(name: Signal<string | undefined>): HttpResourceRef<CustomerProduct[] | undefined> {
    return this.api.productsCustomerResource(name);
  }

  productionStages(product: string): Promise<ProductProductionStage[]> {
    return this.api.productionStages(product);
  }

  validate<K extends keyof Pick<Product, 'name'>>(schemaPath: SchemaPath<Product[K]>, key: K): void {
    this.api.validateProperty(schemaPath, key);
  }

  updateProduct(id: string, update: ProductUpdate): Promise<Product> {
    assertNotNull(id, 'Product ID is required');
    return this.api.updateOne(id, update);
  }

  insertProduct(prod: ProductCreate): Promise<Product> {
    return this.api.insertOne(prod);
  }

  newProduct(): ProductCreate {
    return {
      inactive: false,
      category: '',
      name: '',
      units: '',
      prices: [],
      productionStages: [],
    };
  }

  newProductProductionStageMaterial(): ProductProductionStageMaterial {
    return {
      materialId: '',
      amount: 0,
      fixedAmount: 0,
    };
  }

  newProductProductionStage(): ProductProductionStage {
    return {
      productionStageId: '',
      amount: 0,
      fixedAmount: 0,
      materials: [],
    };
  }
}
