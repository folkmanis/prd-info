import { inject, Service } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { getAppParams } from '../app-params';
import { findModulesPath } from './layout.service';

const DEFAULT_TITLE = 'Darbu meklētājs';

@Service()
export class ModulePageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private menuModules = getAppParams('menuModules');

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const title = this.buildTitle(snapshot) ?? this.moduleTitle(snapshot.url);
    this.title.setTitle(title);
  }

  private moduleTitle(url: string) {
    const lastModule = findModulesPath(url, this.menuModules).pop();
    return lastModule?.name ?? DEFAULT_TITLE;
  }
}
