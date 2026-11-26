import { AsyncPipe } from '@angular/common';
import { afterRenderEffect, Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { applyEach, disabled, form, FormRoot, required, SchemaPath, validate } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDivider } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RouterLink } from '@angular/router';
import { isEqual } from 'lodash-es';
import { concatMap, EMPTY, Observable, of, Subscription } from 'rxjs';
import { CustomerList } from 'src/app/interfaces';
import {
  CanComponentDeactivate,
  computedChanges,
  ConfirmationDialogService,
  evaluatableString,
  KeyPressDirective,
  navigateToReturn,
  nonNullResource,
  notNullOrThrow,
  RouterLinkToReturnDirective,
  trimValidator,
  updateCatching,
} from 'src/app/library';
import { ViewSizeDirective } from 'src/app/library/view-size';
import { FileUploadMessage, NewJob } from '../../interfaces';
import { ReproJobService } from '../services/repro-job.service';
import { UploadRef } from '../services/upload-ref';
import { SnackbarMessageComponent } from '../snackbar-message/snackbar-message.component';
import { UploadProgressComponent } from '../upload-progress/upload-progress.component';
import { DropFolderComponent } from './drop-folder/drop-folder.component';
import { FolderPathComponent } from './folder-path/folder-path.component';
import { JobFormComponent } from './job-form/job-form.component';
import { JobModel, JobModelSchema, jobToModel, modelToJobCreate, modelToJobUpdate } from './repro-job-edit.model';

@Component({
  selector: 'app-repro-job-edit',
  templateUrl: './repro-job-edit.component.html',
  styleUrls: ['./repro-job-edit.component.scss'],
  imports: [
    FormRoot,
    MatButtonModule,
    KeyPressDirective,
    MatIcon,
    RouterLink,
    JobFormComponent,
    MatCardModule,
    FolderPathComponent,
    UploadProgressComponent,
    DropFolderComponent,
    AsyncPipe,
    MatFormFieldModule,
    MatDivider,
    MatInputModule,
    RouterLinkToReturnDirective,
  ],
  hostDirectives: [ViewSizeDirective],
  host: {
    '[class.app-disabled]': 'form().disabled()',
  },
})
export class ReproJobEditComponent implements CanComponentDeactivate {
  protected busy = signal(false);
  #snack = inject(MatSnackBar);
  #jobService = inject(ReproJobService);
  #dialog = inject(ConfirmationDialogService);

  #update = updateCatching(this.busy);

  #navigate = navigateToReturn();

  initialValue = input.required<NewJob>({ alias: 'job' });
  jobId = input<number | null>(null);
  uploadRef = input<UploadRef | null>(null);

  #initialModel = linkedSignal(() => jobToModel(this.initialValue()));
  #jobModel = linkedSignal(() => this.#initialModel());

  protected customers = input.required<CustomerList[]>();

  #customer = computed(() => (this.form.customer().valid() ? this.form().value().customer : undefined));
  #customerProducts = this.#jobService.customerProducts(this.#customer);
  protected customerProducts = nonNullResource(this.#customerProducts, []);

  protected form = form(
    this.#jobModel,
    (schema) => {
      required(schema.customer);
      this.#validateCustomerName(schema.customer);

      required(schema.name);
      trimValidator(schema.name);

      required(schema.receivedDate);
      required(schema.dueDate);
      required(schema.jobStatus);
      required(schema.production);

      applyEach(schema.products, (p) => {
        required(p.name);
        required(p.units);
        required(p.count);
        required(p.price);
        evaluatableString(p.count);
        evaluatableString(p.price);
        this.#validateProductName(p.name);
      });

      disabled(schema, { when: () => this.busy() });
    },
    {
      submission: {
        action: async (field) => {
          const jobId = this.jobId();
          if (jobId) {
            await this.onUpdate(jobId, field().value());
          } else {
            await this.onCreate(field().value());
          }
        },
      },
    },
  );

  #hasChanges = computed(() => !!computedChanges(this.#jobModel(), this.#initialModel()));

  protected hasFiles = computed(() => this.uploadRef() || !!this.initialValue().files);

  protected selectedDropFolder = linkedSignal(() => this.dropFoldersResource.value()[0] || null);
  protected dropFolderActive = linkedSignal(() => !!this.uploadRef() && this.selectedDropFolder() !== null);

  protected fileUploadProgress$: Observable<FileUploadMessage[]> = of([]);
  protected folderPath = computed(() => this.initialValue().files?.path?.join('/') || '');

  #dropFoldersRequestParams = computed(
    () => {
      if (this.form.customer().valid() && this.form.products().valid()) {
        return {
          customer: this.form.customer().value(),
          productNames: JobModelSchema.shape.products.encode(this.form.products().value()).map((p) => p.name),
        };
      }
    },
    { equal: isEqual },
  );

  protected dropFoldersResource = rxResource({
    params: () => this.#dropFoldersRequestParams(),
    stream: ({ params: { productNames, customer } }) => this.#jobService.getDropFolders(productNames, customer),
    defaultValue: [],
    equal: isEqual,
  });

  saveDisabled = computed(() => {
    return (
      (this.form().valid() === false || (this.#hasChanges() === false && !!this.jobId())) && !this.dropFolderActive()
    );
  });

  constructor() {
    afterRenderEffect(() => {
      if (!this.initialValue().customer) {
        this.form.customer().focusBoundControl();
      }
    });

    effect((onCleanup) => {
      let subs: Subscription;

      const uploadRef = this.uploadRef();
      if (uploadRef) {
        this.fileUploadProgress$ = uploadRef.onMessages();
        subs = uploadRef.onAddedToJob().subscribe({
          error: (error) =>
            this.#snack.openFromComponent(SnackbarMessageComponent, {
              data: { progress: this.fileUploadProgress$, error },
              duration: Infinity,
            }),
        });
      }

      onCleanup(() => subs?.unsubscribe());
    });
  }

  async canDeactivate() {
    const uploadRef = this.uploadRef();
    if (uploadRef && uploadRef.waiting) {
      if (await this.#dialog.discardChanges()) {
        uploadRef.cancel();
        return true;
      } else {
        return false;
      }
    }

    if (this.form().dirty() === false || this.#hasChanges() === null) {
      return true;
    }

    return this.#dialog.discardChanges();
  }

  protected async onUpdate(jobId: number, value: JobModel) {
    await this.#update(
      async () => {
        const changes = notNullOrThrow(computedChanges(value, this.#initialModel()));
        const updatedJob = await this.#jobService.updateJob(jobId, modelToJobUpdate(changes));

        const dropFolder = this.selectedDropFolder();
        if (this.dropFolderActive() && dropFolder !== null) {
          const files = notNullOrThrow(updatedJob.files);
          this.#jobService.copyToDropFolder(files.path, dropFolder.path);
        }

        this.form().reset();
        this.#saveSuccessMessage({ jobId, name: updatedJob.name });
        this.#navigate();
      },
      (_, err) => {
        this.#saveErrorMessage(err);
      },
    );
  }

  protected async onCreate(value: JobModel) {
    await this.#update(
      async () => {
        const job = modelToJobCreate(value);
        const createdJob = await this.#jobService.createJob(job);

        const dropFolder = this.selectedDropFolder();
        const uploadRef = this.uploadRef();
        if (uploadRef && this.dropFolderActive() && dropFolder !== null) {
          uploadRef
            .onAddedToJob()
            .pipe(
              concatMap((j) => (j.files ? this.#jobService.copyToDropFolder(j.files.path, dropFolder.path) : EMPTY)),
            )
            .subscribe();
        }
        if (uploadRef) {
          uploadRef.addToJob(createdJob.jobId);
        }
        this.form().reset();
        this.#saveSuccessMessage(createdJob);
        this.#navigate();
      },
      (err) => {
        this.#saveErrorMessage(err);
      },
    );
  }

  #validateCustomerName(schema: SchemaPath<string>): void {
    validate(schema, ({ value }) => {
      const customers = this.customers();
      const v = value();
      if (customers.every((c) => c.customerName !== v)) {
        return {
          kind: 'not_found',
          message: `Nav atrasts`,
        };
      }
    });
  }

  #validateProductName(schema: SchemaPath<string>): void {
    validate(schema, ({ value }) => {
      if (this.#customerProducts.hasValue() === false) {
        return { kind: 'no_data' };
      }
      const products = this.#customerProducts.value();
      const v = value();
      if (products.every((p) => p.productName !== v)) {
        return {
          kind: 'not_found',
          message: `Nav atrasts`,
        };
      }
    });
  }

  #saveSuccessMessage({ jobId, name }: { jobId: number; name: string }) {
    this.#snack.openFromComponent(SnackbarMessageComponent, {
      data: { jobId, name, progress: this.fileUploadProgress$ },
      duration: Infinity,
    });
  }

  #saveErrorMessage(error: unknown) {
    this.#snack.openFromComponent(SnackbarMessageComponent, {
      data: { progress: this.fileUploadProgress$, error },
      duration: Infinity,
    });
  }
}
