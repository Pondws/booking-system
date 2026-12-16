import { z } from 'zod'; 
import { moneySchema, statusSchema } from './common';

const serviceFields = {
  name: z.string().trim().min(1).max(100),
  durationMin: z.number().int().min(5).max(480),
  price: moneySchema,
  status: statusSchema,
};

export const serviceSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  durationMin: z.number().int(),
  price: z.string(),
  status: statusSchema,
});

export const publicServiceSchema = serviceSchema.omit({ status: true })

export const createServiceSchema = z.object({
  ...serviceFields,
  status: serviceFields.status.default("ACTIVE"),
});

export const updateServiceSchema = z
  .object(serviceFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, "ต้องแก้อย่างน้อย 1 ค่า");

export type Service = z.infer<typeof serviceSchema>;
export type PublicService = z.infer<typeof publicServiceSchema>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;