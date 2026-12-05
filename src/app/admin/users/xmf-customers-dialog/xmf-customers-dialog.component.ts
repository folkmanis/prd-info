import { AsyncPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatListOption, MatSelectionList } from '@angular/material/list';
import { map, Observable } from 'rxjs';
import { computedChanges, PendingSuffix, updateCatching } from 'src/app/library';
import { XmfSearchService } from 'src/app/xmf-search/services/xmf-search.service';

@Component({
  imports: [
    AsyncPipe,
    MatSelectionList,
    MatListOption,
    MatDialogTitle,
    MatDialogClose,
    MatDialogContent,
    MatDialogActions,
    MatButton,
    FormRoot,
    FormField,
    PendingSuffix,
  ],
  selector: 'app-xmf-customers-dialog',
  styleUrl: './xmf-customers-dialog.component.scss',
  templateUrl: './xmf-customers-dialog.component.html',
})
export class XmfCustomersDialogComponent {
  protected busy = signal(false);
  #update = updateCatching(this.busy);
  #dialogRef = inject(MatDialogRef);

  #xmfSearchService = inject(XmfSearchService);

  protected xmfCustomers$: Observable<{ name: string; value: string }[]> = this.#xmfSearchService
    .getXmfCustomers()
    .pipe(map((customers) => customers.map((cust) => ({ name: cust || 'Nenoteikts', value: cust }))));
  #userSettings = this.#xmfSearchService.userPreferencesResource;
  #currentCustomers = computed(() =>
    this.#userSettings.hasValue() ? this.#userSettings.value().customers : ([] as string[]),
  );
  #customersModel = linkedSignal(() => ({ customers: this.#currentCustomers() }));
  protected form = form(
    this.#customersModel,
    (schema) => {
      disabled(schema, { when: () => this.busy() });
    },
    {
      submission: {
        action: async (f) => {
          if (f().valid() === false) {
            return;
          }
          await this.#update(async (message) => {
            const customers = f().value().customers;
            await this.#xmfSearchService.patchUserPreferences({ customers });
            message(`Iestatījumi saglabāti`);
            this.#dialogRef.close();
          });
        },
      },
    },
  );
  protected changes = computed(() => computedChanges(this.form.customers().value(), this.#currentCustomers()));
}
