import { Building2, ClipboardCheck, CheckCircle2, ClipboardList, Contact, Fuel, Hash, PackageOpen, Truck, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import "@/styles/samman.css";

const items = [
  { title: "شحنة جديدة", path: "/samman/new", icon: Truck },
  { title: "اعتماد شحنة", path: "/samman/approval", icon: CheckCircle2 },
  { title: "الشحنات المعتمدة", path: "/samman/approved-shipments", icon: ClipboardCheck },
  { title: "عرض الشحنات", path: "/samman/shipments", icon: ClipboardList },
  { title: "السائقين", path: "/samman/data?tab=driver", icon: Users, tab: "driver" },
  { title: "السريال نمبر", path: "/samman/data?tab=serial", icon: Hash, tab: "serial" },
  { title: "الشركات", path: "/samman/data?tab=company", icon: Building2, tab: "company" },
  { title: "الموردين", path: "/samman/data?tab=supplier", icon: PackageOpen, tab: "supplier" },
  { title: "العملاء", path: "/samman/data?tab=client", icon: Contact, tab: "client" },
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
          const active = item.tab
            ? (pathname === "/samman/data" && currentTab === item.tab) || (item.tab === "client" && pathname.startsWith("/samman/clients/"))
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
