import { SystemPreferences } from './system-preferences';
import { MenuModule } from './menu-module';
import { UserModule } from '../user';

export interface AppParams {
  apiPath: string;
  wsPath: string;
  version: {
    appBuild: number;
  };
  defaultSystemPreferences: SystemPreferences;
  menuModules: MenuModule[];
  userModules: UserModule[];
  passwordMinimumLenght: number;
  messagesReadDelay: number;
  gmailScope: string;
}
