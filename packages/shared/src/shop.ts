import { z } from "zod";

export const shopSlugSchema = z
  .string()
  .max(60, { error: "ไม่พบร้านนี้" })
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: "ไม่พบร้านนี้" });

export const publicShopSchema = z.object({
  slug: z.string(),
  name: z.string(),
  timezone: z.string(),
});

export type PublicShop = z.infer<typeof publicShopSchema>;
