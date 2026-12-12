import { calculateTransportCommission, type TransportCommissionRule } from "@/lib/transportCommission";
import { DIESEL_CITIES } from "@/lib/sammanDiesel";

/** Pending approval routes come only from the client's registered destination. */
export function sammanApprovalRoute(client?: { diesel_city?: string | null }) {
  // Keep the directory's exact names: existing route rules use "جبيل", not "الجبيل".
  const to = client?.diesel_city === "jubail" ? "جبيل" : DIESEL_CITIES.find((city) => city.value === client?.diesel_city)?.label || "";
  return { from: "مجمع كسارات الصمان (كوبري 200)", to };
}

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
