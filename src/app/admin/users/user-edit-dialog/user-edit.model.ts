import { optionalString, pickNotNull } from 'src/app/library';
import { SYSTEM_MODULES, User, UserCreate, UserUpdate } from 'src/app/user';
import { z } from 'zod';

const passwordConfirmation = z.codec(
  z.string().optional(),
  z.object({
    password: z.string(),
    confirmation: z.string(),
  }),
  {
    decode: () => ({ password: '', confirmation: '' }),
    encode: ({ password }) => password || undefined,
  },
);

export const UserEditModelSchema = z.object({
  username: z.string(),
  name: z.string(),
  userDisabled: z.boolean(),
  eMail: optionalString,
  modules: SYSTEM_MODULES.array(),
  prefersDarkMode: z.boolean(),
  password: passwordConfirmation,
});
export type UserEditModel = z.infer<typeof UserEditModelSchema>;

export function toModel(user: User): UserEditModel {
  const model = UserEditModelSchema.decode(user);
  return model;
}

export function toUserCreate(model: UserEditModel): UserCreate {
  const user = UserEditModelSchema.encode(model);
  return pickNotNull(user);
}

export function toUserUpdate(model: UserEditModel): UserUpdate {
  const user = UserEditModelSchema.partial().encode(model);
  return user;
}
