import { HttpResourceRef } from '@angular/common/http';
import { Service, Signal, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PaytraqProductItem, RequestOptions } from 'src/app/interfaces/paytraq';
import { PaytraqApiService } from 'src/app/services/prd-api/paytraq-api.service';

@Service()
export class PaytraqProductsService {
  #api = inject(PaytraqApiService);

  getProducts(filter?: RequestOptions): Observable<PaytraqProductItem[]> {
    return this.#api.getProducts(filter);
  }

  productResource(productId: Signal<number | undefined>): HttpResourceRef<PaytraqProductItem | undefined> {
    return this.#api.productResource(productId);
  }
}
