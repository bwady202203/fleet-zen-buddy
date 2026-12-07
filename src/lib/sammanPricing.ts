import { z } from "zod";

export const clientMaterialPriceSchema = z.string().trim().min(1, "أدخل سعر المادة")
  .transform((v) => Number(v.replace(",", ".")))
  .pipe(z.number().finite("السعر غير صحيح").nonnegative("السعر يجب ألا يكون سالبًا"));

export function calculateSammanInvoice(pricePerTon: number, emptyKg: number, fullKg: number) {
  if (![pricePerTon, emptyKg, fullKg].every(Number.isFinite) || Math.min(pricePerTon, emptyKg, fullKg) < 0 || fullKg < emptyKg) return null;
  const tons = (fullKg - emptyKg) / 1000;
  return { tons, amount: Math.round((pricePerTon * tons + Number.EPSILON) * 100) / 100 };
}