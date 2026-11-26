import { Component, inject, input, model } from '@angular/core';
import { MatIconButton, MatMiniFabButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { MaterialList, ProductProductionStageMaterial } from 'src/app/interfaces';
import {
  MaterialEditDialogComponent,
  MaterialEditDialogData,
} from './material-edit-dialog/material-edit-dialog.component';

@Component({
  selector: 'app-production-material',
  templateUrl: './production-material.component.html',
  styleUrls: ['./production-material.component.scss'],
  imports: [MatIconButton, MatIcon, MatMiniFabButton, MatTableModule],
})
export class ProductionMaterialComponent {
  #dialog = inject(MatDialog);

  materials = input<MaterialList[]>([]);
  productProductionStagesMaterials = model.required<ProductProductionStageMaterial[]>();

  protected tableColumns = ['name', 'amount', 'fixedAmount', 'buttons'];

  getMaterialName = (id: string, materials: MaterialList[]) => materials.find((m) => m._id === id)?.name;
  getMaterial = (id: string, materials: MaterialList[]) => materials.find((m) => m._id === id);

  async onNewMaterial() {
    const dialogData: MaterialEditDialogData = {
      materials: this.materials(),
      productProductionStagesMaterial: {
        materialId: '',
        amount: NaN,
        fixedAmount: NaN,
      },
    };
    const dialogRef = this.#dialog.open(MaterialEditDialogComponent, { data: dialogData });
    const result: ProductProductionStageMaterial | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.productProductionStagesMaterials.update((ms) => ms.concat(result));
    }
  }

  async onDeleteMaterial(material: ProductProductionStageMaterial) {
    this.productProductionStagesMaterials.update((ms) => ms.filter((m) => m !== material));
  }

  async onEditMaterial(material: ProductProductionStageMaterial) {
    const dialogData: MaterialEditDialogData = {
      materials: this.materials(),
      productProductionStagesMaterial: material,
    };
    const dialogRef = this.#dialog.open(MaterialEditDialogComponent, { data: dialogData });
    const result: ProductProductionStageMaterial | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.productProductionStagesMaterials.update((ms) => ms.map((m) => (m === material ? result : m)));
    }
  }
}
