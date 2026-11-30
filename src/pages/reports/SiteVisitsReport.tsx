import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Printer, RefreshCw } from "lucide-react";
import LoadingCup from "@/components/LoadingCup";

type Visit = {
  id: string; created_at: string; path: string | null; ip: string | null; country: string | null;
  region: string | null; city: string | null; latitude: number | null; longitude: number | null;
  isp: string | null; user_agent: string | null; user_id: string | null;
};

const today = new Date().toISOString().slice(0, 10);

function device(ua: string | null) {
  if (!ua) return "-";
  if (/iPhone|iPad/i.test(ua)) return "آيفون/آيباد";
  if (/Android/i.test(ua)) return "أندرويد";
  if (/Windows/i.test(ua)) return "ويندوز";
  if (/Mac/i.test(ua)) return "ماك";
  return "أخرى";
}

export default function SiteVisitsReport() {
  const [params, setParams] = useSearchParams();
  const from = params.get("from") || new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10);
  const to = params.get("to") || today;
  const q = params.get("q") || "";
  const set = (k: string, v: string) => { const p = new URLSearchParams(params); p.set(k, v); setParams(p, { replace: true }); };

  const { data = [], isLoading, refetch, error } = useQuery({
    queryKey: ["site-visits", from, to],
    queryFn: async () => {
      const all: Visit[] = [];
      for (let start = 0; ; start += 1000) {
        const { data, error } = await supabase.from("site_visits").select("*")
          .gte("created_at", `${from}T00:00:00`).lte("created_at", `${to}T23:59:59.999`)
          .order("created_at", { ascending: false }).order("id").range(start, start + 999);
        if (error) throw error;
        all.push(...(data as Visit[]));
        if (!data || data.length < 1000) break;
      }
      return all;
    },
  });

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return data;
    return data.filter((v) => [v.country, v.city, v.region, v.ip, v.path].some((x) => x?.toLowerCase().includes(s)));
  }, [data, q]);

  const byCity = useMemo(() => {
    const m = new Map<string, number>();
    rows.forEach((v) => { const k = [v.city, v.country].filter(Boolean).join(" - ") || "غير معروف"; m.set(k, (m.get(k) || 0) + 1); });
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [rows]);

  return (
    <div dir="rtl" className="p-3 md:p-6 space-y-4 font-[Cairo]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl md:text-2xl font-bold flex items-center gap-2"><MapPin className="h-6 w-6 text-primary" />تقرير زيارات الموقع</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()}><RefreshCw className="h-4 w-4 ml-1" />تحديث</Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-4 w-4 ml-1" />طباعة</Button>
        </div>
      </div>

      <Card><CardContent className="p-3 grid grid-cols-1 sm:grid-cols-3 gap-2">
        <label className="text-sm">من<Input type="date" value={from} onChange={(e) => set("from", e.target.value)} /></label>
        <label className="text-sm">إلى<Input type="date" value={to} onChange={(e) => set("to", e.target.value)} /></label>
        <label className="text-sm">بحث (مدينة، دولة، IP)<Input value={q} onChange={(e) => set("q", e.target.value)} /></label>
      </CardContent></Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        <Card><CardContent className="p-3"><div className="text-xs text-muted-foreground">عدد الزيارات</div><div className="text-2xl font-bold">{rows.length}</div></CardContent></Card>
        <Card><CardContent className="p-3"><div className="text-xs text-muted-foreground">عناوين مختلفة</div><div className="text-2xl font-bold">{new Set(rows.map((r) => r.ip)).size}</div></CardContent></Card>
        <Card className="col-span-2"><CardContent className="p-3"><div className="text-xs text-muted-foreground mb-1">أكثر المواقع</div>
          <div className="flex flex-wrap gap-1 text-xs">{byCity.map(([k, n]) => <span key={k} className="rounded bg-muted px-2 py-0.5">{k}: {n}</span>)}</div>
        </CardContent></Card>
      </div>

      <Card>
        <CardHeader className="py-3"><CardTitle className="text-base">كل الزيارات</CardTitle></CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isLoading ? <LoadingCup /> : error ? <p className="p-4 text-destructive">لا تملك صلاحية عرض التقرير (للمدير فقط).</p> : (
            <table className="w-full text-sm">
              <thead className="bg-muted"><tr>
                {["التاريخ والوقت", "الدولة", "المدينة / المنطقة", "الخريطة", "IP", "مزود الخدمة", "الجهاز", "الصفحة", "مستخدم مسجل"].map((h) => <th key={h} className="p-2 text-right whitespace-nowrap">{h}</th>)}
              </tr></thead>
              <tbody>
                {rows.map((v) => (
                  <tr key={v.id} className="border-t">
                    <td className="p-2 whitespace-nowrap">{new Date(v.created_at).toLocaleString("ar-SA-u-ca-gregory")}</td>
                    <td className="p-2">{v.country || "-"}</td>
                    <td className="p-2">{[v.city, v.region].filter(Boolean).join(" / ") || "-"}</td>
                    <td className="p-2">{v.latitude != null && v.longitude != null ? <a className="text-primary underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps?q=${v.latitude},${v.longitude}`}>عرض</a> : "-"}</td>
                    <td className="p-2 font-mono text-xs">{v.ip || "-"}</td>
                    <td className="p-2 text-xs">{v.isp || "-"}</td>
                    <td className="p-2">{device(v.user_agent)}</td>
                    <td className="p-2 font-mono text-xs">{v.path || "-"}</td>
                    <td className="p-2">{v.user_id ? "نعم" : "زائر"}</td>
                  </tr>
                ))}
                {rows.length === 0 && <tr><td colSpan={9} className="p-4 text-center text-muted-foreground">لا توجد زيارات في هذه الفترة</td></tr>}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
