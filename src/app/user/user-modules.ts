import { UserModule } from './interfaces';

export const USER_MODULES: UserModule[] = [
  { description: 'XMF arhīvs', route: 'xmf-search', name: 'xmf-search' },
  { description: 'Pievienot XMF arhīvu', route: 'xmf-upload', name: 'xmf-upload' },
  {
    description: 'Ražošanas darbi',
    route: 'jobs',
    name: 'jobs',
  },
  {
    description: 'Aprēķini',
    route: 'calculations',
    name: 'calculations',
  },
  {
    description: 'Darbu iestatījumi',
    route: 'jobs-admin',
    name: 'jobs-admin',
  },
  {
    description: 'Pakošana kastēs',
    route: 'kastes',
    name: 'kastes',
  },
  {
    description: 'Transports',
    route: 'transportation',
    name: 'transportation',
  },
  {
    description: 'Administrēšana',
    route: 'admin',
    name: 'admin',
  },
] as const;
