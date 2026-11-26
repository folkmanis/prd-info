import { Directive, inject, input } from '@angular/core';
import { ConfirmationDialogService, navigateRelative } from 'src/app/library';
import { Job, jobIdToString } from '../../interfaces';

interface JobCopyQueryParams {
  copyId: string;
  copyFiles?: string;
  fileNames?: string[];
}

@Directive({
  selector: '[appJobCopy]',
  host: {
    '(click)': 'onCopy()',
  },
})
export class JobCopyDirective {
  private dialog = inject(ConfirmationDialogService);
  private navigate = navigateRelative();

  job = input.required<Pick<Job, 'files' | 'jobId'>>({ alias: 'appJobCopy' });
  async onCopy() {
    const queryParams: JobCopyQueryParams = {
      copyId: jobIdToString.encode(this.job().jobId),
    };
    if (
      this.hasFolder() &&
      (await this.dialog.confirm('Vai kopēt arī visus failus?', {
        data: { title: 'Kopēt darbu' },
      }))
    ) {
      queryParams.copyFiles = 'true';
      queryParams.fileNames = this.job().files?.fileNames ?? [];
    }
    this.navigate(['..', 'copy'], { queryParams, state: { returnUrl: '/jobs/repro' } });
  }

  private hasFolder(): boolean {
    return Array.isArray(this.job().files?.path);
  }
}
