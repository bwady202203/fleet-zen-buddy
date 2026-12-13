import { ClipboardCheck, CheckCircle2, ClipboardList, Fuel, Hash, Layers, Truck, Users } from "lucide-react";

/** Shared order and visual groups for the home shortcuts and page navigation. */
export const SAMMAN_SCREEN_ITEMS = [
  { title: "شحنة جديدة", path: "/samman/new", icon: Truck, tone: "shipment" },
  { title: "عرض الشحنات", path: "/samman/shipments", icon: ClipboardList, tone: "shipment" },
  { title: "اعتماد شحنة", path: "/samman/approval", icon: CheckCircle2, tone: "approval" },
  { title: "الشحنات المعتمدة", path: "/samman/approved-shipments", icon: ClipboardCheck, tone: "approval" },
  { title: "حمولة نقل", path: "/samman/transport-register", icon: Truck, tone: "transport" },
  { title: "سجل الحمولات", path: "/samman/transport-register?tab=loads", icon: ClipboardList, tone: "transport" },
  { title: "السائقين", path: "/samman/data?tab=driver", icon: Users, tone: "default", tab: "driver" },
  { title: "السريال نمبر", path: "/samman/data?tab=serial", icon: Hash, tone: "default", tab: "serial" },
  { title: "الإضافات", path: "/samman/data?tab=supplier", icon: Layers, tone: "default", tab: "addons" },
  { title: "إعدادات الديزل", path: "/samman/diesel-settings", icon: Fuel, tone: "default" },
];

export const getSammanReturnPath = (sammanOnly = false): string =>
  sammanOnly ? "/" : "/?tab=samman";

/** Tabs grouped under the Samman "الإضافات" icon, in display order. */
export const SAMMAN_ADDON_TABS = ["supplier", "client", "company", "commission", "material"] as const;

export const isSammanAddonTab = (tab: string | null | undefined): boolean =>
  (SAMMAN_ADDON_TABS as readonly string[]).includes(tab || "");
