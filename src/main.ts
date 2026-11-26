import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import localeLv from '@angular/common/locales/lv';
import {
  DEFAULT_CURRENCY_CODE,
  enableProdMode,
  ErrorHandler,
  LOCALE_ID,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideDateFnsAdapter } from '@angular/material-date-fns-adapter';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { MAT_SNACK_BAR_DEFAULT_OPTIONS } from '@angular/material/snack-bar';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withRouterConfig,
  withRouterResources,
} from '@angular/router';
import { lv } from 'date-fns/locale';
import { APP_ROUTES } from './app/app-routes';
import { AppComponent } from './app/app.component';
import { ModulePageTitleStrategy } from './app/layout/module-page-title.strategy';
import { DATE_FNS_LOCALE } from './app/library/date-services';
import { ErrorsService } from './app/library/errors/errors.service';
import { httpInterceptors } from './app/library/http/http-interceptors';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

registerLocaleData(localeLv);

bootstrapApplication(AppComponent, {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'lv' },
    { provide: DATE_FNS_LOCALE, useValue: lv },
    { provide: MAT_DATE_LOCALE, useExisting: DATE_FNS_LOCALE },
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'EUR' },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: { appearance: 'outline' },
    },
    {
      provide: MAT_SNACK_BAR_DEFAULT_OPTIONS,
      useValue: {
        horizontalPosition: 'center',
        verticalPosition: 'bottom',
      },
    },
    { provide: ErrorHandler, useClass: ErrorsService },
    { provide: TitleStrategy, useClass: ModulePageTitleStrategy },
    provideRouter(
      APP_ROUTES,
      withComponentInputBinding(),
      withRouterResources(),
      withRouterConfig({ onSameUrlNavigation: 'reload', paramsInheritanceStrategy: 'always' }),
    ),
    provideHttpClient(withInterceptors(httpInterceptors)),
    provideDateFnsAdapter(),
  ],
  // eslint-disable-next-line no-console
}).catch((err) => console.error(err));
