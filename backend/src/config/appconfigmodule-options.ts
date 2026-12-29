import { z } from 'zod';

export const appConfigModuleOptions = {
  isGlobal: true,
  envFilePath: '.env',
  cache: true,
  validationSchema: z.object({
    NODE_ENV: z
      .enum(['development', 'production', 'test', 'provision'])
      .default('development'),
    PORT: z.coerce.number(),
    DATABASE_URL: z.url(),
    HOST: z.url(),
    FRONT_URL: z.url(),
    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    JWT_ACCESS_TTL: z.coerce.number().int().positive(),
    JWT_REFRESH_TTL: z.coerce.number().int().positive(),
  }),
};
