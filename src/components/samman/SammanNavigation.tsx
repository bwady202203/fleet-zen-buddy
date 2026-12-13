import { isSammanAddonTab, SAMMAN_SCREEN_ITEMS } from "@/lib/sammanNavigation";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import "@/styles/samman.css";

const SammanNavigation = () => {
  const { pathname, search } = useLocation();
  const { t } = useLanguage();
  const currentTab = new URLSearchParams(search).get("tab") || "driver";

  return (
    <nav aria-label="شاشات برنامج الصمان" className="samman-theme samman-nav sticky top-0 z-30 print:hidden">
      <div className="container mx-auto grid max-w-5xl grid-cols-3 gap-2 px-4 py-3 sm:grid-cols-6">
        {SAMMAN_SCREEN_ITEMS.map((item) => {
          const Icon = item.icon;
          const [itemPath, itemSearch] = item.path.split("?");
          const active = itemPath === "/samman/transport-register"
            ? pathname === itemPath && (new URLSearchParams(search).get("tab") || "register") === (new URLSearchParams(itemSearch).get("tab") || "register")
            : item.tab === "addons"
            ? (pathname === "/samman/data" && isSammanAddonTab(currentTab)) || pathname.startsWith("/samman/clients/")
            : item.tab
              ? pathname === "/samman/data" && currentTab === item.tab
              : pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              aria-current={active ? "page" : undefined}
              data-tone={item.tone}
              className="samman-nav-item samman-dimensional flex min-w-0 flex-col items-center justify-center gap-1.5 px-2 py-3 text-center text-xs font-bold sm:text-sm"
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span className="leading-5">{t(item.title)}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default SammanNavigation;
