import { z } from "zod";

const intBetween = (min: number, max: number, unit: string) => {
  const error = `ต้องเป็นจำนวนเต็ม ${min}–${max} ${unit}`;
  return z.int({ error }).min(min, { error }).max(max, { error });
};

export const shopSettingsSchema = z.object({
  cancelBeforeHours: intBetween(0, 168, "ชั่วโมง"),
  remindBeforeHours: intBetween(0, 168, "ชั่วโมง"),
  bookAheadDays: intBetween(1, 365, "วัน"),
});

export const updateShopSettingsSchema = shopSettingsSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, "ต้องแก้อย่างน้อย 1 ค่า");

export type ShopSettings = z.infer<typeof shopSettingsSchema>;
export type UpdateShopSettingsInput = z.infer<typeof updateShopSettingsSchema>;
