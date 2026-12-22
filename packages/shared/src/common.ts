import { z } from "zod";

export const idSchema = z.uuid({ error: "รหัสไม่ถูกต้อง" });

export const moneySchema = z
  .string({ error: "กรุณากรอกราคา" })
  .trim()
  .regex(/^\d{1,8}(\.\d{1,2})?$/, { error: "กรุณากรอกราคา" });

export const statusSchema = z.enum(["ACTIVE", "INACTIVE"]);
