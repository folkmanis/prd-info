import { AsyncPipe } from '@angular/common';
import { Component, computed, effect, inject, linkedSignal, resource, signal } from '@angular/core';
import { disabled, form, FormField, FormRoot } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatListOption, MatSelectionList } from '@angular/material/list';
import { map, Observable } from 'rxjs';
import { computedChanges, PendingSuffix, updateCatching } from 'src/app/library';
import { XmfUserPreferences } from 'src/app/xmf-search/interfaces';
import { XmfSearchService } from 'src/app/xmf-search/services/xmf-search.service';

export interface XmfCustomersDialogData {
  username: string;
}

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
  #data = inject<XmfCustomersDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  #xmfSearchService = inject(XmfSearchService);

  protected xmfCustomers$: Observable<{ name: string; value: string }[]> = this.#xmfSearchService
    .getXmfCustomers()
    .pipe(map((customers) => customers.map((cust) => ({ name: cust || 'Nenoteikts', value: cust }))));

  #userSettings = resource({ loader: () => this.#xmfSearchService.getUserPreferences(this.#data.username) });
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
          if (f().valid() === false || this.#userSettings.hasValue() === false) {
            return;
          }
          await this.#update(async (message) => {
            const preferences: XmfUserPreferences = { ...this.#userSettings.value(), customers: f().value().customers };
            await this.#xmfSearchService.setUserPreferences(preferences, this.#data.username);
            message(`Iestatījumi saglabāti`);
            this.#dialogRef.close();
          });
        },
      },
    },
  );
  protected changes = computed(() => computedChanges(this.#customersModel(), { customers: this.#currentCustomers() }));
}
