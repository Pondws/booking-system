import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(8080),
  DATABASE_URL: z.string().min(1),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:3000')
    .transform((s) =>
      s
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  DEFAULT_SHOP_SLUG: z.string().min(1),
});

export type Env = z.infer<typeof envSchema>;
