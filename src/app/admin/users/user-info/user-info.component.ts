import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { User } from 'src/app/user';

@Component({
  imports: [MatIcon],
  selector: 'app-user-info',
  styleUrl: './user-info.component.scss',
  templateUrl: './user-info.component.html',
})
export class UserInfoComponent {
  user = input.required<User>();
}
