import { Route } from '@angular/router';
import { canComponentDeactivate } from 'src/app/library/guards/can-deactivate.guard';
import { UserEditComponent } from './user-edit/user-edit.component';
import { resolveUser } from './user-resolver';
import { UsersListComponent } from './users-list/users-list.component';

export default [
  {
    path: '',
    component: UsersListComponent,
    children: [
      {
        path: ':id',
        component: UserEditComponent,
        resolve: {
          user: resolveUser,
        },
        canDeactivate: [canComponentDeactivate],
        runGuardsAndResolvers: 'always',
      },
    ],
  },
] as Route[];
