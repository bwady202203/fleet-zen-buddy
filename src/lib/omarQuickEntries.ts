export const OMAR_QUICK_REFERENCE = "omar_custody_quick";

export function parseQuickEntryAmount(raw: string): number | null {
  const normalized = raw.trim().replace(/[٠-٩]/g, c => String(c.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, c => String(c.charCodeAt(0) - 1776)).replace(/[٫,]/g, ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}

export function isOmarQuickEntry(reference: string | null): boolean {
  return reference === OMAR_QUICK_REFERENCE;
}