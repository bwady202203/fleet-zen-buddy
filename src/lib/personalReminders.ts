import { z } from "zod";

export const reminderSchema = z.object({
  title: z.string().trim().min(1, "اكتب عنوان التذكير").max(200, "العنوان طويل جدًا"),
  details: z.string().max(5000, "التفاصيل طويلة جدًا"),
  remindAt: z.string().refine(value => !value || Number.isFinite(new Date(value).getTime()), "الموعد غير صالح"),
});