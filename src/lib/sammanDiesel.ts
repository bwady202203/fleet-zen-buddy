import { z } from "zod";
import * as XLSX from "xlsx";

export const DIESEL_CITIES = [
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
  vehicle_type: z.string().trim().max(150, "نوع السيارة طويل جدًا").transform((value) => value || null),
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

export function vehicleOptionLabel(vehicle: { vehicle_name: string; vehicle_type?: string | null }): string {
  const type = vehicle.vehicle_type?.trim();
  return type ? `${vehicle.vehicle_name} — ${type}` : vehicle.vehicle_name;
}

export const DIESEL_PASTE_COLUMNS = ["vehicle_name", "vehicle_type", ...DIESEL_CITIES.map((city) => city.column)] as const;

export function parseDieselExcelPaste(text: string, startColumn = 0): string[][] {
  if (!text.trim()) return [];
  const workbook = XLSX.read(text, { type: "string", raw: true, FS: "\t" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: true, defval: "", blankrows: true })
    .map((row) => row.map((cell) => String(cell ?? "").trim()));
  while (rows.length && rows[rows.length - 1].every((cell) => !cell)) rows.pop();
  if (startColumn === 0 && /^(اسم السيارة|اسم السياره|رقم السيارة|رقم السياره|رقم الشاحنة)/.test(rows[0]?.[0] || "")) rows.shift();
  if (rows.some((row) => row.length > DIESEL_PASTE_COLUMNS.length - startColumn)) throw new Error("عدد الأعمدة المنسوخة يتجاوز الأعمدة المتاحة في جدول الديزل");
  if (rows.length > 1000) throw new Error("يمكن لصق حتى 1000 صف في المرة الواحدة");
  return rows;
}

export function duplicateVehicleNames(names: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  names.forEach((name) => { const key = name.trim(); if (seen.has(key)) repeated.add(key); seen.add(key); });
  return [...repeated];
}
