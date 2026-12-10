import { transportLoadFields } from "./transportLoads";

type LoadData = Record<(typeof transportLoadFields)[number]["key"], string | number | null> & { isDraft?: boolean };

/** Self-contained shipment data, not a public URL or a tax-invoice QR. */
export function transportLoadQR(load: LoadData, company: string): string {
  return JSON.stringify({
    "المستند": "حمولة نقل", "الشركة": company,
    "الحالة": load.isDraft ? "مسودة" : "محفوظة",
    ...Object.fromEntries(transportLoadFields.map(field => [
      field.key === "commission" ? "عمولة السائق (ريال)" : field.key === "delivery_weight" ? "وزن التسليم (طن)" : field.label,
      load[field.key] ?? "",
    ])),
  });
}