import { ResolveFn } from '@angular/router';
import { resolveCatching } from 'src/app/library';
import { jobIdToString } from '../../interfaces';

export const jobIdResolver: ResolveFn<number> = (route, state) =>
  resolveCatching(state.url, async () => jobIdToString.parse(route.paramMap.get('jobId')));
