import { z } from "zod";

export const moneySchema = z.string().trim().regex(/^\d{1,8}(\.\d{1,2})?$/);
export const statusSchema = z.enum(["ACTIVE", "INACTIVE"]);
