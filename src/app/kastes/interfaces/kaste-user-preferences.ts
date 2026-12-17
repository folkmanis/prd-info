import { z } from 'zod';

export const MAX_ITEMS_BOX = 5;
export const SINGLE_ITEM_CONTENTS = 500;

export const KastesUserPreferencesSchema = z.object({
  pasutijums: z.number().optional(),
});
export type KastesUserPreferences = z.infer<typeof KastesUserPreferencesSchema>;
