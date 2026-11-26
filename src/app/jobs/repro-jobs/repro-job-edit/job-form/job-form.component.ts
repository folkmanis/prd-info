import { Component, computed, inject, input } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { CustomerList, CustomerProduct } from 'src/app/interfaces';
import { ClipboardService } from 'src/app/library/clipboard';
import { ViewSizeDirective } from 'src/app/library/view-size';
import { configuration } from 'src/app/services/config.provider';
import { CustomerInputComponent } from '../../customer-input/customer-input.component';
import { JobModel } from '../repro-job-edit.model';
import { ReproProductsEditorComponent } from '../repro-products-editor/repro-products-editor.component';

@Component({
  selector: 'app-job-form',
  templateUrl: './job-form.component.html',
  styleUrls: ['./job-form.component.scss'],
  imports: [
    FormField,
    CustomerInputComponent,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatButtonModule,
    MatIcon,
    MatSelectModule,
    MatOptionModule,
    ReproProductsEditorComponent,
    MatCardModule,
  ],
  hostDirectives: [ViewSizeDirective],
})
export class JobFormComponent {
  form = input.required<FieldTree<JobModel>>();
  jobId = input<number | null>(null);

  customers = input.required<CustomerList[]>();
  customerProducts = input.required<CustomerProduct[]>();

  #clipboard = inject(ClipboardService);

  #allJobStates = configuration('jobs', 'jobStates');
  protected jobStates = computed(() => this.#allJobStates().filter((st) => st.state < 50));
  protected categories = configuration('jobs', 'productCategories');

  #value = computed(() => this.form()().value());

  protected copyJobName() {
    return this.#clipboard.copySanitized(`${this.jobId()}-${this.#value().name}`);
  }
}
