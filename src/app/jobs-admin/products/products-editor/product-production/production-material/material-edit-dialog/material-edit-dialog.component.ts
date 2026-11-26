import { Component, inject, signal } from '@angular/core';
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
import { MaterialList, ProductProductionStageMaterial } from 'src/app/interfaces';
import { idValidator } from 'src/app/library';

export interface MaterialEditDialogData {
  materials: MaterialList[];
  productProductionStagesMaterial: ProductProductionStageMaterial;
}

interface MaterialModel {
  materialId: string;
  amount: number;
  fixedAmount: number;
}

function toModel(material: ProductProductionStageMaterial): MaterialModel {
  return { ...material };
}
function toMaterial(model: MaterialModel): ProductProductionStageMaterial {
  return { ...model };
}

@Component({
  imports: [
    FormField,
    FormRoot,
    MatDialogTitle,
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatFormFieldModule,
    MatSelect,
    MatOption,
    MatButton,
    MatInput,
  ],
  selector: 'app-material-edit-dialog',
  styleUrl: './material-edit-dialog.component.scss',
  templateUrl: './material-edit-dialog.component.html',
})
export class MaterialEditDialogComponent {
  #data = inject<MaterialEditDialogData>(MAT_DIALOG_DATA);
  #dialogRef = inject(MatDialogRef);

  protected materials = this.#data.materials;

  #formModel = signal(toModel(this.#data.productProductionStagesMaterial));
  protected form = form(
    this.#formModel,
    (schema) => {
      required(schema.materialId);
      idValidator(schema.materialId);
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
          const value = toMaterial(f().value());
          this.#dialogRef.close(value);
        },
      },
    },
  );
}
