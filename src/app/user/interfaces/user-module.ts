import { SystemModules } from './system-modules';

export interface UserModule {
  name: SystemModules;
  description: string; // Garais apraksts
  route: string;
}
