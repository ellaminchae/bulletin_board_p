import { z } from 'zod'

export const appConfigModuleOptions={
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
      }),
    }