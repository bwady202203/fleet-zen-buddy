import { calculateTransportCommission, type TransportCommissionRule } from "@/lib/transportCommission";

const kg = (raw: string) => (raw.trim() ? Number(raw.trim().replace(/,/g, ".")) : NaN);

/** Net shipment weight in tons from the approval screen's raw kilogram fields; null when it is not a positive weight. */
export function sammanNetTons(emptyKgRaw: string, fullKgRaw: string): number | null {
  const empty = kg(emptyKgRaw);
  const full = kg(fullKgRaw);
  if (!Number.isFinite(empty) || !Number.isFinite(full) || empty < 0 || full <= empty) return null;
  return (full - empty) / 1000;
}

/** Driver commission for a Samman shipment: the registered rules applied to its net weight (tons) and chosen route. */
export function calculateSammanCommission(emptyKgRaw: string, fullKgRaw: string, rules: TransportCommissionRule[], fromLocation = "", toLocation = ""): number | null {
  const tons = sammanNetTons(emptyKgRaw, fullKgRaw);
  return tons === null ? null : calculateTransportCommission(String(tons), rules, fromLocation, toLocation);
}
