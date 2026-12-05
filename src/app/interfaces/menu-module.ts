export interface MenuModule {
  name: string;
  description: string; // Garais apraksts
  route: string;
  childMenu?: MenuModule[];
}
