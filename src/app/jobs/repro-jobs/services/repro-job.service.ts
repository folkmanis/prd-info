import { HttpResourceRef } from '@angular/common/http';
import { Service, Signal, inject } from '@angular/core';
import { flatten } from 'lodash-es';
import { Observable, concatMap, firstValueFrom, from, map, of, reduce } from 'rxjs';
import { JobFilesService } from 'src/app/filesystem';
import {
  CustomerProduct,
  DropFolder,
  JobProductionStage,
  JobProductionStageMaterial,
  Material,
  ProductProductionStage,
  ProductProductionStageMaterial,
} from 'src/app/interfaces';
import { MaterialsService } from 'src/app/jobs-admin/materials/services/materials.service';
import { ProductionStagesService } from 'src/app/jobs-admin/production-stages/services/production-stages.service';
import { ProductsService } from 'src/app/services';
import { Job, JobCreate, JobProduct, JobUpdate, NewJob } from '../../interfaces';
import { JobService } from '../../services/job.service';

type JobTemplate = Partial<NewJob>;

const MAX_JOB_NAME_LENGTH = 100; // TODO take from global config

@Service()
export class ReproJobService {
  #productsService = inject(ProductsService);
  #jobService = inject(JobService);
  #jobFilesService = inject(JobFilesService);
  #stagesService = inject(ProductionStagesService);
  #materialsService = inject(MaterialsService);

  #jobTemplate: JobTemplate | null = null;

  setJobTemplate(template: JobTemplate) {
    this.#jobTemplate = template;
  }

  retrieveJobTemplate(): JobTemplate {
    const template = this.#jobTemplate;
    this.#jobTemplate = null;
    return template ?? {};
  }

  async updateJob(jobId: number, jobUpdate: JobUpdate): Promise<Job> {
    const update = await this.#addProductionStages(jobUpdate);

    return this.#jobService.updateJob(jobId, update);
  }

  async createJob(jobUpdate: JobCreate): Promise<Job> {
    const update = await this.#addProductionStages(jobUpdate);
    return this.#jobService.newJob(update);
  }

  jobNameFromFiles(fileNames: string[]): string {
    return fileNames
      .reduce((acc, curr) => [...acc, curr.replace(/\.[^/.]+$/, '')], [] as string[])
      .reduce((acc, curr, _, names) => [...acc, curr.slice(0, MAX_JOB_NAME_LENGTH / names.length)], [] as string[])
      .join('_');
  }

  async copyToDropFolder(jobFilesPath: string[], dropFolder: string[]): Promise<boolean> {
    try {
      await this.#jobFilesService.copyJobFolderToDropFolder(jobFilesPath, dropFolder);
      return true;
    } catch (error) {
      return false;
    }
  }

  async getFolderLocation(jobId: number): Promise<string[] | null> {
    const job = await this.#jobService.getJob(jobId);
    return job.files?.path ?? null;
  }

  createFolder(jobId: number) {
    return this.#jobService.createFolder(jobId);
  }

  customerProducts(customer: Signal<string | undefined>): HttpResourceRef<CustomerProduct[] | undefined> {
    return this.#productsService.productsCustomerResource(customer);
  }

  getDropFolders(productNames: string[], customer: string): Observable<DropFolder[]> {
    if (productNames.length === 0) {
      return of([]);
    }
    const dropFolders$ = from(productNames).pipe(
      concatMap((productName) => this.#productsService.productionStages(productName)),
      map((stages) => new Set(stages.map((stage) => stage.productionStageId))),
      concatMap((stages) =>
        from(stages.values()).pipe(
          concatMap((productionStageId) => this.#stagesService.getDropFolder(productionStageId, customer)),
          reduce((acc, value) => [...acc, ...value], [] as DropFolder[]),
        ),
      ),
      map((folders) => this.#dropFolderSort(folders)),
    );
    return dropFolders$;
  }

  async updateFilesLocation(jobId: number): Promise<Job> {
    return this.#jobFilesService.updateFolderLocation(jobId);
  }

  async #addProductionStages<T extends JobCreate | JobUpdate>(job: T): Promise<T> {
    if (!Array.isArray(job?.products) || job.products.length === 0) {
      return job;
    }

    const productionStages = await this.#productionStages(job.products);
    return {
      ...job,
      productionStages,
    };
  }

  async #productionStages(products: Pick<JobProduct, 'name' | 'count'>[]): Promise<JobProductionStage[]> {
    const productStages = products.map(async (product) => {
      if (!product.name) {
        return [];
      }

      const stages = await this.#productsService.productionStages(product.name);
      return await Promise.all(stages.map((stage) => this.#jobProductionStage(stage, product)));
    });
    const allStages = await Promise.all(productStages);
    return flatten(allStages);
  }

  async #jobProductionStage(
    stage: ProductProductionStage,
    product: Pick<JobProduct, 'count'>,
  ): Promise<JobProductionStage> {
    const fixedAmount = stage.fixedAmount ?? 0;
    const amount = stage.amount * product.count;

    const materials = await Promise.all(stage.materials.map((m) => this.#productionStageMaterial(m, product.count)));
    return {
      productionStageId: stage.productionStageId,
      fixedAmount,
      amount,
      productionStatus: 10,
      materials,
    };
  }

  async #productionStageMaterial(
    stageMaterial: ProductProductionStageMaterial,
    productCount: number,
  ): Promise<JobProductionStageMaterial> {
    const material = await firstValueFrom(this.#materialsService.getMaterial(stageMaterial.materialId));
    const amount = stageMaterial.amount * productCount;
    const cost = this.#getMaterialCost(material, amount + stageMaterial.fixedAmount);
    return {
      materialId: stageMaterial.materialId,
      amount,
      fixedAmount: stageMaterial.fixedAmount,
      cost,
    };
  }

  #getMaterialCost({ prices, fixedPrice }: Material, amount: number): number {
    const price = [...prices].sort((a, b) => b.price - a.price).find((p) => amount >= p.min)?.price ?? 0;
    return price * amount + fixedPrice;
  }

  #dropFolderSort(dropFolders: DropFolder[]): DropFolder[] {
    const sorted = [...dropFolders];
    sorted.sort((a: DropFolder, b: DropFolder) => {
      if (this.#stagesService.isDefault(a)) {
        return 1;
      }
      if (this.#stagesService.isDefault(b)) {
        return -1;
      }
      return 0;
    });
    return sorted;
  }
}
