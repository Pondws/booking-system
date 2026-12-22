import { z } from "zod";

const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_DAYS = 366;

const dateSchema = z.iso.date({ error: "วันที่ไม่ถูกต้อง" });

export const holidaySchema = z.object({
  id: z.uuid(),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  note: z.string().nullable(),
});

export const createHolidaySchema = z
  .object({
    startDate: dateSchema,
    endDate: dateSchema,
    note: z
      .string()
      .trim()
      .max(200, { error: "หมายเหตุยาวได้ไม่เกิน 200 ตัวอักษร" })
      .optional(),
  })
  .superRefine((h, ctx) => {
    if (h.endDate < h.startDate) {
      ctx.addIssue({
        code: "custom",
        message: "วันสุดท้ายต้องไม่ก่อนวันแรก",
        path: ["endDate"],
      });
      return;
    }
    const days = (Date.parse(h.endDate) - Date.parse(h.startDate)) / DAY_MS + 1;
    if (days > MAX_DAYS) {
      ctx.addIssue({
        code: "custom",
        message: `หยุดต่อเนื่องได้ไม่เกิน ${MAX_DAYS} วัน`,
        path: ["endDate"],
      });
    }
  });

export type Holiday = z.infer<typeof holidaySchema>;
export type CreateHolidayInput = z.infer<typeof createHolidaySchema>;
