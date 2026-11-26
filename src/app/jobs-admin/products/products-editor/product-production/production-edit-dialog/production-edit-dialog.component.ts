import { Component, inject, Resource, signal } from '@angular/core';
import { form, FormField, FormRoot, min, required } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatOption, MatSelect } from '@angular/material/select';
import { pick } from 'lodash-es';
import { ProductionStageList, ProductProductionStage, ProductProductionStageMaterial } from 'src/app/interfaces';
import { idValidator } from 'src/app/library';

export interface ProductionEditDialogData {
  productionStage: ProductProductionStage;
  stagesRef: Resource<ProductionStageList[] | undefined>;
}

interface ProductionStageModel {
  productionStageId: string;
  amount: number;
  fixedAmount: number;
}

function toProductionStageModel(value: ProductProductionStage): ProductionStageModel {
  return pick(value, 'productionStageId', 'amount', 'fixedAmount');
}
function toProductionStage(
  model: ProductionStageModel,
  materials: ProductProductionStageMaterial[],
): ProductProductionStage {
  return { ...model, materials };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatInput,
    MatButton,
    MatFormFieldModule,
    MatSelect,
    MatOption,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
  ],
  selector: 'app-production-edit-dialog',
  styleUrl: './production-edit-dialog.component.scss',
  templateUrl: './production-edit-dialog.component.html',
})
export class ProductionEditDialogComponent {
  #data = inject<ProductionEditDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  protected stages = this.#data.stagesRef;

  #formModel = signal(toProductionStageModel(this.#data.productionStage));
  protected form = form(
    this.#formModel,
    (schema) => {
      required(schema.productionStageId);
      idValidator(schema.productionStageId);
      required(schema.amount);
      min(schema.amount, 0, { message: `Jābūt pozitīvam skaitlim` });
      required(schema.fixedAmount);
      min(schema.fixedAmount, 0, { message: `Jābūt pozitīvam skaitlim` });
    },
    {
      submission: {
        ignoreValidators: 'none',
        action: async (f) => {
          if (f().valid() === false) {
            this.#dialogRef.close();
          }
          const value = toProductionStage(f().value(), this.#data.productionStage.materials);
          this.#dialogRef.close(value);
        },
      },
    },
  );
}
