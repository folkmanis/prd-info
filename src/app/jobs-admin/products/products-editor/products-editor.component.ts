import { Component, computed, inject, input, signal } from '@angular/core';
import { MatButton, MatMiniFabButton } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatIcon } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { firstValueFrom, Observable } from 'rxjs';
import { Product, ProductUpdate } from 'src/app/interfaces';
import { ConfirmationDirective, PendingSuffix, updateCatching, validateId } from 'src/app/library';
import { CanComponentDeactivate } from 'src/app/library/guards/can-deactivate.guard';
import { SimpleContentContainerComponent } from 'src/app/library/simple-form';
import { ProductsService } from 'src/app/services';
import { configuration } from 'src/app/services/config.provider';
import { ProductsListComponent } from '../products-list/products-list.component';
import { PaytraqProductComponent } from './paytraq-product/paytraq-product.component';
import { ProductPricesComponent } from './product-prices/product-prices.component';
import { ProductProductionComponent } from './product-production/product-production.component';
import {
  ProductsEditDialogComponent,
  ProductsEditDialogData,
} from './products-edit-dialog/products-edit-dialog.component';

@Component({
  selector: 'app-products-editor',
  templateUrl: './products-editor.component.html',
  styleUrls: ['./products-editor.component.scss'],
  imports: [
    SimpleContentContainerComponent,
    MatCardModule,
    PaytraqProductComponent,
    ProductPricesComponent,
    ProductProductionComponent,
    MatExpansionModule,
    MatIcon,
    MatButton,
    MatMiniFabButton,
    PendingSuffix,
    ConfirmationDirective,
  ],
})
export class ProductsEditorComponent implements CanComponentDeactivate {
  #listComponent = inject(ProductsListComponent);
  #productService = inject(ProductsService);
  #dialog = inject(MatDialog);
  #units = configuration('jobs', 'productUnits');
  #categories = configuration('jobs', 'productCategories');
  protected paytraqEnabled = configuration('paytraq', 'enabled');

  product = input.required<Product>();

  #productResource = inject(ActivatedRoute).resources?.['product'];

  protected busy = signal(false);
  #update = updateCatching(this.busy);

  protected unit = computed(() => {
    const value = this.product().units;
    return this.#units().find((u) => u.shortName === value);
  });
  protected category = computed(() => {
    const value = this.product().category;
    return this.#categories().find((c) => c.category === value);
  });

  protected async onEdit() {
    const dialogData: ProductsEditDialogData = {
      product: this.product(),
    };
    const dialogRef$ = this.#dialog.open(ProductsEditDialogComponent, { data: dialogData });
    const result: ProductUpdate | undefined = await firstValueFrom(dialogRef$.afterClosed());
    if (result) {
      await this.onUpdate(result);
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    return this.busy() === false;
  }

  protected async onUpdate(update: ProductUpdate) {
    this.#update(async (message) => {
      const id = validateId(this.product()._id);
      await this.#productService.updateProduct(id, update);
      this.#productResource?.reload();
      this.#listComponent.onReload();
      message(`Izmaiņas saglabātas`);
    });
  }
}
