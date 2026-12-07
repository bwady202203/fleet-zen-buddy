import { z } from "zod";

const amount = z.string().transform((value) => Number(value.trim().replace(",", ".")))
  .pipe(z.number().finite().nonnegative("القيمة يجب ألا تكون سالبة"));
export const sammanApprovalSchema = z.object({
  invoice_number: z.string().trim().min(1, "أدخل رقم الفاتورة"),
  shipment_number: z.string(),
  entry_date: z.string().min(1, "أدخل وقت الدخول").refine((v) => Number.isFinite(Date.parse(v)), "التاريخ غير صحيح"),
  exit_date: z.string().refine((v) => !v || Number.isFinite(Date.parse(v)), "التاريخ غير صحيح"),
  company_id: z.string(), client_id: z.string(), supplier_id: z.string(), material_type_id: z.string(), driver_id: z.string(),
  kilometers: amount, invoice_value: amount, empty_weight: amount, full_weight: amount,
}).refine((v) => v.full_weight >= v.empty_weight, { path: ["full_weight"], message: "الوزن القائم يجب ألا يقل عن الفارغ" })
  .refine((v) => !v.exit_date || Date.parse(v.exit_date) >= Date.parse(v.entry_date), { path: ["exit_date"], message: "الخروج يجب ألا يسبق الدخول" });