import { computed, inject, Service } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { PRIMARY_OUTLET, Router, UrlSegment } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { getAppParams } from '../app-params';
import { MenuModule } from '../interfaces';
import { LoginService } from '../login';
import { SystemModules } from '../user';

export function findModulesPath(url: string | UrlSegment[], modules: MenuModule[]): MenuModule[] {
  let segments: string[];
  if (typeof url === 'string') {
    const [, ...path] = url.split(/[/;?]/);
    segments = path;
  } else {
    segments = url.map((segm) => segm.path);
  }

  let menuModules: MenuModule[] | undefined = [...modules];
  const activeModules: MenuModule[] = [];

  for (const segm of segments) {
    const module: MenuModule | undefined = menuModules?.find((mod) => mod.route === segm);

    if (!module) {
      break;
    }

    menuModules = module.childMenu;
    activeModules.push(module);
  }

  return activeModules;
}

@Service()
export class LayoutService {
  #router = inject(Router);
  #currentUrl = this.#router.routerState.snapshot.url;
  #loginService = inject(LoginService);
  readonly #menuModules = getAppParams('menuModules');
  #url = computed(() => {
    this.#currentUrl =
      this.#router
        .currentNavigation()
        ?.finalUrl?.root.children[PRIMARY_OUTLET].segments.map((s) => s.path)
        .join('/') || this.#router.routerState.snapshot.url;
    return this.#currentUrl;
  });

  modules$ = this.#loginService.user$.pipe(
    switchMap((usr) =>
      of(this.#menuModules.filter((mod) => usr && usr.modules.includes(mod.route as SystemModules))).pipe(
        map((modules) => (usr?.google ? modules : this.#removeGmail(modules))),
      ),
    ),
  );
  modules = toSignal(this.modules$, { initialValue: [] });

  activeModules = computed(() => findModulesPath(this.#url(), this.modules()));

  childMenu = computed(() => this.activeModules()[0]?.childMenu || []);

  #removeGmail(modules: MenuModule[]): MenuModule[] {
    return modules
      .filter((module) => module.name !== 'gmail')
      .map((module) => (module.childMenu ? { ...module, childMenu: this.#removeGmail(module.childMenu) } : module));
  }
}
