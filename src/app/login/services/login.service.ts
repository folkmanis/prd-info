import { computed, inject, Service, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, catchError, map, merge, Observable, of, shareReplay, Subject, switchMap } from 'rxjs';
import { Login } from '../login.interface';
import { LoginApiService } from './login-api.service';
import { SystemModules, User, UserSelfChangeable } from 'src/app/user/interfaces';

@Service()
export class LoginService {
  private api = inject(LoginApiService);

  private loginUpdate$ = new Subject<User | null>();
  private reload$ = new BehaviorSubject<void>(undefined);

  user$: Observable<User | null> = merge(
    this.reload$.pipe(switchMap(() => this.api.getLogin())),
    this.loginUpdate$,
  ).pipe(
    catchError(() => of(null)),
    shareReplay(1),
  );
  user = toSignal(this.user$);

  isModule = (module: SystemModules): Signal<boolean> => computed(() => !!this.user()?.modules.includes(module));

  async logIn(login: Login): Promise<User> {
    const user = await this.api.login(login);
    this.loginUpdate$.next(user);
    return user;
  }

  reloadUser() {
    this.reload$.next();
  }

  async logOut(): Promise<void> {
    await this.api.logout();
    this.loginUpdate$.next(null);
  }

  isModuleAvailable(module?: string): Observable<boolean> {
    return this.user$.pipe(map((user) => !!module && !!user?.modules.includes(module as SystemModules)));
  }

  sessionToken(): Observable<string> {
    return this.api.getSessionToken();
  }

  async updateUser(update: UserSelfChangeable): Promise<User> {
    const user = await this.api.patchUser(update);
    this.loginUpdate$.next(user);
    return user;
  }

  async getSessionId(): Promise<string> {
    return this.api.getSessionId();
  }
}
