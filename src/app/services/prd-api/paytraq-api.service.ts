import { HttpClient, httpResource, HttpResourceRef } from '@angular/common/http';
import { inject, Service, Signal } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { getAppParams } from 'src/app/app-params';
import * as Pt from 'src/app/interfaces/paytraq';
import { cacheable, httpParams, httpResponseRequest, rxValidator, stringToInt, validatorFn } from 'src/app/library';

function asArray<T>(val: T | T[]): T[] {
  return Array.isArray(val) ? val : [val];
}

@Service()
export class PaytraqApiService {
  readonly path = getAppParams('apiPath') + 'paytraq/';
  private http = inject(HttpClient);

  getClients(filter: Pt.RequestOptions): Observable<Pt.PaytraqClients> {
    const query = Pt.RequestOptionsSchema.encode(filter);
    return this.http
      .get<{ clients: Pt.PaytraqClients }>(this.path + 'clients', httpParams(query).cacheable())
      .pipe(map((data) => data.clients));
  }

  async getClientShippingAddresses(id: number): Promise<Pt.PaytraqShippingAddress[]> {
    const { shippingAddresses } = await firstValueFrom(
      this.http.get<Pt.PaytraqShippingAddresses>(this.path + 'client/shippingAddresses/' + id),
    );
    return shippingAddresses.length > 0 ? asArray(shippingAddresses[0].shippingAddress) : [];
  }

  getProducts(filter?: Pt.RequestOptions): Observable<Pt.PaytraqProductItem[]> {
    const query = Pt.RequestOptionsSchema.optional().encode(filter);
    return this.http.get(this.path + 'products/', httpParams(query).cacheable()).pipe(
      rxValidator(Pt.PaytraqProductsSchema),
      map((data) => data.products?.product ?? []),
    );
  }

  productResource(productId: Signal<number | undefined>): HttpResourceRef<Pt.PaytraqProductItem | undefined> {
    return httpResource(
      () => {
        const id = productId();
        if (typeof id !== 'number') {
          return undefined;
        }
        const path = this.path + 'products/' + stringToInt.encode(id);
        return httpResponseRequest(path, cacheable());
      },
      {
        parse: validatorFn(Pt.PaytraqProductSchema.transform((data) => data.product)),
      },
    );
  }

  async getSale(id: number): Promise<Pt.PaytraqInvoice> {
    return firstValueFrom(this.http.get<Pt.PaytraqInvoice>(this.path + 'sale/' + id, cacheable()));
  }

  async postSale(data: Pt.PaytraqInvoice): Promise<Pt.PaytraqNewInvoiceResponse> {
    return firstValueFrom(this.http.put<Pt.PaytraqNewInvoiceResponse>(this.path + 'sale', { data }));
  }
}
