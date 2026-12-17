import { TitleCasePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
} from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { COLORS } from 'src/app/interfaces';
import { configuration } from 'src/app/services/config.provider';
import { AddressPackage } from '../../interfaces/address-package';

export interface KasteDialogData {
  addressPackage: AddressPackage;
  allAddressPackages: AddressPackage[];
}

@Component({
  selector: 'app-kaste-dialog',
  templateUrl: './kaste-dialog.component.html',
  styleUrls: ['./kaste-dialog.component.scss'],
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatIcon, MatDialogClose, TitleCasePipe, MatIconButton],
})
export class KasteDialogComponent {
  addressPackage = inject<KasteDialogData>(MAT_DIALOG_DATA).addressPackage;
  allAddressPackages = inject<KasteDialogData>(MAT_DIALOG_DATA).allAddressPackages;

  colors = COLORS;

  protected colorCodes = configuration('kastes', 'colors');
}
