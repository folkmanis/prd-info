import { Component, inject, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CustomerProduct } from 'src/app/interfaces';
import { KeyPressDirective } from 'src/app/library/directives';
import { LoginService } from 'src/app/login';
import { JobProductModel } from '../repro-job-edit.model';
import { ReproProductComponent } from './repro-product/repro-product.component';

function newProduct(): JobProductModel {
  return {
    name: '',
    units: '',
    price: '',
    count: '',
    comment: '',
  };
}

@Component({
  selector: 'app-repro-products-editor',
  templateUrl: './repro-products-editor.component.html',
  styleUrls: ['./repro-products-editor.component.scss'],
  imports: [
    MatCardModule,
    ReproProductComponent,
    MatButtonModule,
    KeyPressDirective,
    MatTooltipModule,
    MatIcon,
    MatDivider,
  ],
})
export class ReproProductsEditorComponent {
  form = input.required<FieldTree<JobProductModel[]>>();

  customerProducts = input.required<CustomerProduct[]>();

  protected showPrices = inject(LoginService).isModule('calculations');

  onRemoveProduct(idx: number) {
    this.form()().value.update((products) => products.filter((_, i) => i !== idx));
  }

  onAddProduct() {
    this.form()().value.update((products) => [...products, newProduct()]);
    setTimeout(() => this.#focusLatest(), 0);
  }

  #focusLatest() {
    [...this.form()].slice(-1)[0]().focusBoundControl(); // last element
  }
}
