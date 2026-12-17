import { TitleCasePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { Colors, COLORS } from 'src/app/interfaces';
import { configuration } from 'src/app/services/config.provider';

@Component({
  selector: 'app-color-totals',
  templateUrl: './color-totals.component.html',
  styleUrl: './color-totals.component.scss',
  imports: [TitleCasePipe],
})
export class ColorTotalsComponent {
  colors = COLORS;

  protected colorStyles = configuration('kastes', 'colors');

  colorTotals = input.required<Record<Colors, number> | null>();
}
