import { inject, resource } from '@angular/core';
import { RedirectCommand, Route, Router } from '@angular/router';
import { validateId } from 'src/app/library';
import { canComponentDeactivate } from 'src/app/library/guards/can-deactivate.guard';
import { ProductsService } from 'src/app/services';
import { ProductsEditorComponent } from './products-editor/products-editor.component';
import { ProductsListComponent } from './products-list/products-list.component';
import { nameToIdRedirect } from './services/name-to-id.redirect';
import { NewProductComponent } from './new-product/new-product.component';

export default [
  {
    path: '',
    component: ProductsListComponent,
    children: [
      {
        path: 'new',
        component: NewProductComponent,
        canDeactivate: [canComponentDeactivate],
        resolve: {
          product: () => inject(ProductsService).newProduct(),
        },
      },
      {
        path: 'by-name/:name',
        redirectTo: nameToIdRedirect,
        pathMatch: 'full',
      },
      {
        path: ':id',
        component: ProductsEditorComponent,
        canDeactivate: [canComponentDeactivate],
        resources: (ctx) => {
          const router = inject(Router);
          const service = inject(ProductsService);
          return {
            product: resource({
              params: () => validateId(ctx.params()['id']),
              loader: async ({ params: id }) => {
                try {
                  return service.getProduct(id);
                } catch (error) {
                  return new RedirectCommand(router.parseUrl('/jobs-admin/products'));
                }
              },
            }),
          };
        },
      },
      {
        path: '**',
        pathMatch: 'full',
        redirectTo: '',
      },
    ],
  },
] as Route[];
