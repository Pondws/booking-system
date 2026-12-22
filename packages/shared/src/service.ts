import { z } from "zod";
import { moneySchema, statusSchema } from "./common";

const serviceFields = {
  name: z
    .string({ error: "กรุณากรอกชื่อบริการ" })
    .trim()
    .min(1, { error: "กรุณากรอกชื่อบริการ" })
    .max(100, { error: "ชื่อบริการยาวได้ไม่เกิน 100 ตัวอักษร" }),
  durationMin: z
    .number({ error: "กรุณาเลือกระยะเวลา" })
    .int({ error: "ระยะเวลาต้องเป็นจำนวนเต็มนาที" })
    .min(5, { error: "ระยะเวลาอย่างน้อย 5 นาที" })
    .max(480, { error: "ระยะเวลาไม่เกิน 8 ชั่วโมง" }),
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

export const publicServiceSchema = serviceSchema.omit({ status: true });

export const createServiceSchema = z.object({
  ...serviceFields,
  status: serviceFields.status.default("ACTIVE"),
});

export const updateServiceSchema = z
  .object(serviceFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, "ต้องแก้อย่างน้อย 1 ค่า");

export const serviceStatusSchema = z.object({
  id: z.uuid(),
  status: statusSchema,
});

export type Service = z.infer<typeof serviceSchema>;
export type PublicService = z.infer<typeof publicServiceSchema>;
export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type ServiceStatus = z.infer<typeof serviceStatusSchema>;
