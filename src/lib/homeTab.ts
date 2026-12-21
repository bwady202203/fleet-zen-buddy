import { navigationGroups } from "@/components/SystemNavigationSidebar";
import { ACCOUNTING_DASHBOARD_PATH } from "@/lib/accountingNavigation";
import { LOADS_MANAGEMENT_PATH } from "@/lib/registerNavigation";
import { getSammanReturnPath } from "@/lib/sammanNavigation";
import { ACCOUNTING_WORKSPACES } from "@/lib/independentAccounting";

export type HomeTab = "overview" | "accounting" | "loads" | "fleet" | "hr" | "favorites" | "statistics";

// خريطة مجموعات القائمة الجانبية إلى تبويبات الشاشة الرئيسية
const groupToHomeTab: Record<string, HomeTab> = {
  accounting: "accounting",
  "trade-invoices": "accounting",
  closing: "accounting",
  vouchers: "accounting",
  custody: "accounting",
  zatca: "accounting",
  projects: "accounting",
  loads: "loads",
  fleet: "fleet",
  hr: "hr",
};

/**
 * يحدد تبويب الشاشة الرئيسية المناسب لمسار معين
 * بناءً على مجموعات التنقل (أطول مسار مطابق يفوز)
 */
export const getHomeTabForPath = (pathname: string): HomeTab => {
  let best: { length: number; tab: HomeTab } | null = null;

  for (const group of navigationGroups) {
    const tab = groupToHomeTab[group.key];
    if (!tab) continue;
    for (const child of group.children) {
      if (child.path === "/") continue;
      const matches = pathname === child.path || pathname.startsWith(child.path + "/");
      if (matches && (!best || child.path.length > best.length)) {
        best = { length: child.path.length, tab };
      }
    }
  }

  return best?.tab ?? "overview";
};

/** مسار الرجوع إلى الشاشة الرئيسية مع التبويب المناسب */
export const getHomePathForPath = (pathname: string): string => {
  const workspace = ACCOUNTING_WORKSPACES.find(w => pathname === `/independent-accounting/${w.key}` || pathname.startsWith(`/independent-accounting/${w.key}/`));
  if (workspace) return `/?tab=${workspace.key}`;
  if (pathname === "/samman" || pathname.startsWith("/samman/")) return getSammanReturnPath();
  if (pathname === "/loads/list") return LOADS_MANAGEMENT_PATH;
  // العودة إلى بطاقات المحاسبة المالية في الشاشة الرئيسية
  if (pathname === "/accounting" || pathname.startsWith("/accounting/")) return ACCOUNTING_DASHBOARD_PATH;
  const tab = getHomeTabForPath(pathname);
  // الشاشات المحاسبية ترجع لشاشة أقسام المحاسبة المالية مباشرة
  if (tab === "accounting") return ACCOUNTING_DASHBOARD_PATH;
  return tab === "overview" ? "/" : `/?tab=${tab}`;
};
