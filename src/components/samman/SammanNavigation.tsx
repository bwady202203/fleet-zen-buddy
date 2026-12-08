import { Package, ClipboardCheck, CheckCircle2, ClipboardList, Fuel, Hash, Layers, Truck, Users } from "lucide-react";
import { isSammanAddonTab } from "@/lib/sammanNavigation";
import { Link, useLocation } from "react-router-dom";
import "@/styles/samman.css";

const items = [
  { title: "شحنة جديدة", path: "/samman/new", icon: Truck },
  { title: "اعتماد شحنة", path: "/samman/approval", icon: CheckCircle2 },
  { title: "الشحنات المعتمدة", path: "/samman/approved-shipments", icon: ClipboardCheck },
  { title: "عرض الشحنات", path: "/samman/shipments", icon: ClipboardList },
  { title: "حمولة نقل", path: "/samman/transport-register", icon: Package },
  { title: "السائقين", path: "/samman/data?tab=driver", icon: Users, tab: "driver" },
  { title: "السريال نمبر", path: "/samman/data?tab=serial", icon: Hash, tab: "serial" },
  { title: "الإضافات", path: "/samman/data?tab=supplier", icon: Layers, tab: "addons" },
  { title: "إعدادات الديزل", path: "/samman/diesel-settings", icon: Fuel },
];

const SammanNavigation = () => {
  const { pathname, search } = useLocation();
  const currentTab = new URLSearchParams(search).get("tab") || "driver";

  return (
    <nav aria-label="شاشات برنامج الصمان" className="samman-theme samman-nav sticky top-0 z-30 print:hidden">
      <div className="container mx-auto grid max-w-5xl grid-cols-3 gap-2 px-4 py-3 sm:grid-cols-6">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.tab === "addons"
            ? (pathname === "/samman/data" && isSammanAddonTab(currentTab)) || pathname.startsWith("/samman/clients/")
            : item.tab
              ? pathname === "/samman/data" && currentTab === item.tab
              : pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? "page" : undefined}
              className="samman-nav-item flex min-w-0 flex-col items-center justify-center gap-1.5 px-2 py-3 text-center text-xs font-bold sm:text-sm"
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="leading-5">{item.title}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default SammanNavigation;
