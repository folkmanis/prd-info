import { Component, inject, model } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';
import { ProductionStageList } from 'src/app/interfaces';
import { ProductProductionStage, ProductProductionStageMaterial } from 'src/app/interfaces/product-production-stage';
import { MaterialsService } from 'src/app/jobs-admin/materials/services/materials.service';
import { ProductionStagesService } from 'src/app/jobs-admin/production-stages/services/production-stages.service';
import { ConfirmationDirective } from 'src/app/library';
import {
  ProductionEditDialogComponent,
  ProductionEditDialogData,
} from './production-edit-dialog/production-edit-dialog.component';
import { ProductionMaterialComponent } from './production-material/production-material.component';

@Component({
  selector: 'app-product-production',
  templateUrl: './product-production.component.html',
  styleUrls: ['./product-production.component.scss'],
  imports: [
    MatTableModule,
    ProductionMaterialComponent,
    MatIconButton,
    MatIcon,
    MatProgressSpinner,
    ConfirmationDirective,
  ],
})
export class ProductProductionComponent {
  #dialog = inject(MatDialog);
  protected materials = inject(MaterialsService).getMaterialsResource().asReadonly();
  protected productionStages = inject(ProductionStagesService).getProductionStagesResource().asReadonly();

  productProductionStages = model.required<ProductProductionStage[]>();

  protected tableColumns = ['name', 'amount', 'fixedAmount', 'buttons'];

  protected getProductName = (id: string, stages: ProductionStageList[]) =>
    stages.find((s) => s._id === id)?.name ?? 'Deleted';

  onDeleteStage(stage: ProductProductionStage) {
    this.productProductionStages.update((st) => st.filter((s) => s !== stage));
  }

  onSetMaterials(stage: ProductProductionStage, materials: ProductProductionStageMaterial[]) {
    this.productProductionStages.update((st) => st.map((s) => (s === stage ? { ...s, materials } : s)));
  }

  async onNewProductionStage() {
    const dialogData: ProductionEditDialogData = {
      productionStage: {
        productionStageId: '',
        amount: NaN,
        fixedAmount: NaN,
        materials: [],
      },
      stagesRef: this.productionStages,
    };
    const dialogRef = this.#dialog.open(ProductionEditDialogComponent, { data: dialogData });
    const result: ProductProductionStage | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.productProductionStages.update((st) => st.concat(result));
    }
  }

  async onEditProductionStage(stage: ProductProductionStage) {
    const dialogData: ProductionEditDialogData = {
      productionStage: stage,
      stagesRef: this.productionStages,
    };
    const dialogRef = this.#dialog.open(ProductionEditDialogComponent, { data: dialogData });
    const result: ProductProductionStage | undefined = await firstValueFrom(dialogRef.afterClosed());
    if (result) {
      this.productProductionStages.update((st) => st.map((s) => (s === stage ? result : s)));
    }
  }
}
