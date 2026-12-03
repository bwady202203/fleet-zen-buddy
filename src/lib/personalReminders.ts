import { z } from "zod";

export const reminderSchema = z.object({
  title: z.string().trim().min(1, "اكتب عنوان التذكير").max(200, "العنوان طويل جدًا"),
  details: z.string().max(5000, "التفاصيل طويلة جدًا"),
  remindAt: z.string().refine(value => !value || Number.isFinite(new Date(value).getTime()), "الموعد غير صالح"),
});
export type NotebookTableRow = { label: string; value: string };
export const TABLE_ROW_COUNT = 4;
export const TABLE_MAX_ROWS = 100;

export function normalizeTableRows(raw: unknown): NotebookTableRow[] {
  const list = Array.isArray(raw) ? raw : [];
  const length = Math.min(TABLE_MAX_ROWS, Math.max(TABLE_ROW_COUNT, list.length));
  return Array.from({ length }, (_, i) => {
    const row = (list[i] ?? {}) as Partial<NotebookTableRow>;
    return { label: typeof row.label === "string" ? row.label : "", value: typeof row.value === "string" ? row.value : "" };
  });
}

/** Reads a cell as a number (Arabic or Latin digits, commas as thousands); text cells return null. */
export function parseCellNumber(value: string): number | null {
  const latin = value.trim()
    .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
    .replace(/٫/g, ".").replace(/[٬,\s]/g, "");
  if (!/^-?\d+(\.\d+)?$/.test(latin)) return null;
  return Number(latin);
}

export function sumTableRows(rows: NotebookTableRow[]): number {
  return rows.reduce((total, row) => total + (parseCellNumber(row.value) ?? 0), 0);
}
