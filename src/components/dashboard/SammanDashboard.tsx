import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Building2,
  PackageOpen,
  Contact,
  Scale,
  CalendarDays,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import SammanNavigation from "@/components/samman/SammanNavigation";
import { SAMMAN_SCREEN_ITEMS } from "@/lib/sammanNavigation";

const numberFormat = new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 2 });

const SammanDashboard = () => {
  const { currentOrganizationId } = useAuth();
  const { t } = useLanguage();
  const [todayCount, setTodayCount] = useState<number | null>(null);
  const [todayWeight, setTodayWeight] = useState<number | null>(null);

  useEffect(() => {
    if (!currentOrganizationId) return;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);

    let cancelled = false;
    (async () => {
      const { count } = await supabase
        .from("samman_shipments")
        .select("id", { count: "exact", head: true })
        .eq("organization_id", currentOrganizationId)
        .gte("entry_date", start.toISOString())
        .lte("entry_date", end.toISOString());

      const { data } = await supabase
        .from("samman_shipments")
        .select("net_weight")
        .eq("organization_id", currentOrganizationId)
        .gte("entry_date", start.toISOString())
        .lte("entry_date", end.toISOString());

      if (cancelled) return;
      setTodayCount(count ?? 0);
      setTodayWeight((data ?? []).reduce((sum, row) => sum + Number(row.net_weight ?? 0), 0));
    })();

    return () => {
      cancelled = true;
    };
  }, [currentOrganizationId]);

  const today = new Date().toLocaleDateString("ar-SA", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="samman-theme samman-page min-h-screen" dir="rtl">
      <SammanNavigation />
      <main className="container mx-auto max-w-5xl px-4 py-10">
        <header className="samman-overview-heading mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">{t("برنامج الصمان")}</p>
              <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{t("لوحة الصمان")}</h1>
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-bold backdrop-blur">
              <CalendarDays className="h-4 w-4" />
              <span>{today}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-lg bg-secondary px-4 py-3 backdrop-blur">
              <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                <ClipboardList className="h-4 w-4" /> {t("شحنات اليوم")}
              </p>
              <p className="mt-1 text-2xl font-extrabold">
                {todayCount === null ? "…" : numberFormat.format(todayCount)}
              </p>
            </div>
            <div className="rounded-lg bg-secondary px-4 py-3 backdrop-blur">
              <p className="flex items-center gap-2 text-xs font-bold text-muted-foreground">
                <Scale className="h-4 w-4" /> {t("وزن اليوم (كجم)")}
              </p>
              <p className="mt-1 text-2xl font-extrabold">
                {todayWeight === null ? "…" : numberFormat.format(todayWeight)}
              </p>
            </div>
          </div>
        </header>

        <section className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {[
            ...SAMMAN_SCREEN_ITEMS,
            { title: "الشركات", icon: Building2, path: "/samman/data?tab=company", tone: "default" },
            { title: "الموردين", icon: PackageOpen, path: "/samman/data?tab=supplier", tone: "default" },
            { title: "العملاء", icon: Contact, path: "/samman/data?tab=client", tone: "default" },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.path}
                to={card.path}
                data-tone={card.tone}
                className="samman-home-card samman-dimensional group flex flex-col items-center gap-3 border p-5 text-center"
              >
                <span
                  className="samman-home-icon flex h-20 w-20 items-center justify-center rounded-lg"
                >
                  <Icon className="h-10 w-10" />
                </span>
                <h2 className="text-base font-extrabold">{t(card.title)}</h2>
              </Link>
            );
          })}
        </section>

      </main>
    </div>
  );
};

export default SammanDashboard;
