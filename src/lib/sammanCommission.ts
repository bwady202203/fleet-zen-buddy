import { calculateTransportCommission, type TransportCommissionRule } from "@/lib/transportCommission";

/** Net shipment weight in tons from the approval screen's raw net-kilogram field; null when it is not a positive weight. */
export function sammanNetTons(netKgRaw: string): number | null {
  const net = netKgRaw.trim() ? Number(netKgRaw.trim().replace(/,/g, ".")) : NaN;
  return Number.isFinite(net) && net > 0 ? net / 1000 : null;
}

/** Driver commission for a Samman shipment: the registered rules applied to its net weight (tons) and chosen route. */
export function calculateSammanCommission(netKgRaw: string, rules: TransportCommissionRule[], fromLocation = "", toLocation = ""): number | null {
  const tons = sammanNetTons(netKgRaw);
  return tons === null ? null : calculateTransportCommission(String(tons), rules, fromLocation, toLocation);
}
