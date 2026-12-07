import { z } from "zod";

export const DIESEL_CITIES = [
  { value: "other", label: "أخرى", column: "other_amount" },
  { value: "dammam", label: "الدمام", column: "dammam_amount" },
  { value: "jubail", label: "الجبيل", column: "jubail_amount" },
  { value: "riyadh", label: "الرياض", column: "riyadh_amount" },
] as const;

export const dieselAmountSchema = z.string().trim().transform((value, ctx) => {
  if (!value) return null;
  const normalized = value.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632)).replace("٫", ".").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(normalized) || !Number.isFinite(Number(normalized)) || Number(normalized) >= 1e16) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "أدخل قيمة ديزل غير سالبة وبحد أقصى منزلتين عشريتين" });
    return z.NEVER;
  }
  return Number(normalized);
});

export const dieselSettingSchema = z.object({
  vehicle_name: z.string().trim().min(1, "أدخل اسم السيارة أو رقمها").max(150),
  other_amount: dieselAmountSchema,
  dammam_amount: dieselAmountSchema,
  jubail_amount: dieselAmountSchema,
  riyadh_amount: dieselAmountSchema,
});

export function dieselValueForCity(setting: Record<string, unknown> | null, city: string): number | null {
  const column = DIESEL_CITIES.find((item) => item.value === city)?.column;
  const value = column && setting ? setting[column] : null;
  return value === null || value === undefined ? null : Number(value);
}

export function clientDieselDestination(clientName: string, destinations: Record<string, string>): string {
  return DIESEL_CITIES.find((city) => city.value === destinations[clientName])?.label || "غير محدد";
}