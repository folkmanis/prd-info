import { DatePipe } from '@angular/common';
import { Component, input, TrackByFunction } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { RouterLinkWithReturnDirective } from 'src/app/library/navigation';
import { JobListUnwinded } from '../../interfaces';

@Component({
  selector: 'app-jobs-table',
  imports: [MatTableModule, DatePipe, RouterLinkWithReturnDirective, MatButton],
  templateUrl: './jobs-table.component.html',
  styleUrl: './jobs-table.component.scss',
})
export class JobsTableComponent {
  jobs = input.required<JobListUnwinded[]>();

  protected displayedColumns = ['receivedDate', 'custCode', 'jobId', 'name', 'productsName', 'productsCount'];

  protected jobsTrack: TrackByFunction<JobListUnwinded> = (_, j) => j.jobId;
}
