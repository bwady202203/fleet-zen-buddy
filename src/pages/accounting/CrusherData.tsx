import AccountingPageHeader from "@/components/accounting/AccountingPageHeader";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import SammanMaterialsTable from "@/components/samman/SammanMaterialsTable";
import TransportCommissionRules from "@/components/loads/TransportCommissionRules";
import { useSammanSerialSetting } from "@/hooks/useSammanSerialSetting";
import { useAuth } from "@/contexts/AuthContext";
import { SAMMAN_ADDON_TABS, isSammanAddonTab } from "@/lib/sammanNavigation";
import { useCrusherProgram } from "@/lib/crusherProgram";
import { listSammanLookup, addSammanLookup, deleteSammanLookup, generateSammanSerial } from "@/lib/sammanData";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, Building2, Contact, Hash, Plus, Trash2, Truck, Users, FileText, ChevronRight, ChevronLeft, Search, X, Coins, Copy, Sparkles, Repeat, Package, Percent, Power } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const KINDS = [
  { k: "driver", t: "السائقين", icon: Users, name: "اسم السائق", extra: "رقم الجوال / الإقامة" },
  { k: "serial", t: "السريال نمبر", icon: Hash, name: "رقم السريال (8 أرقام)", extra: "ملاحظة" },
  { k: "company", t: "الشركات", icon: Building2, name: "اسم الشركة (العميل)", extra: "الرقم الضريبي" },
  { k: "supplier", t: "الموردين", icon: Truck, name: "اسم المورد", extra: "رقم الجوال" },
] as const;

/** Clients live in their own table and are shown on a second tab row (Samman program only). */
const CLIENT_KIND = { k: "client", t: "العملاء", icon: Contact, name: "اسم العميل", extra: "الهاتف" } as const;

/** Materials have their own managed table and are shown only inside the Samman additions tabs. */
const MATERIAL_KIND = { k: "material", t: "المواد", icon: Package, name: "اسم المادة", extra: "" } as const;

/** Samman commission rules reuse the transport rules screen on their own table and are shown only inside the Samman additions tabs. */
const COMMISSION_KIND = { k: "commission", t: "شروط العمولات", icon: Percent, name: "", extra: "" } as const;

export default function CrusherData({ embeddedClients = false }: { embeddedClients?: boolean }) {
  const prog = useCrusherProgram();
  const [sp, setSp] = useSearchParams();
  const isSamman = embeddedClients || prog.key === "samman";
  const kind = embeddedClients ? "client" : sp.get("tab") || "driver";
  const allKinds = isSamman ? [...KINDS, CLIENT_KIND, ...(embeddedClients ? [] : [COMMISSION_KIND, MATERIAL_KIND])] : KINDS;
  const cfg = allKinds.find((x) => x.k === kind) || KINDS[0];
  const isAddon = isSamman && !embeddedClients && isSammanAddonTab(cfg.k);
  const isMaterials = cfg.k === "material";
  const isCommission = cfg.k === "commission";
  const isManaged = isMaterials || isCommission;
  const { user, currentOrganizationId } = useAuth();
  const serialSetting = useSammanSerialSetting(currentOrganizationId, isSamman && cfg.k === "serial");
  const tabsHint = prog.key === "samman" ? "السائقين • السريال • الشركات • الموردين • العملاء" : "السائقين • السريال • الشركات • الموردين";
  const [orgId, setOrgId] = useState<string | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [name, setName] = useState(""); const [extra, setExtra] = useState("");
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState<string[]>([]);
  const [generating, setGenerating] = useState(false);
  const copyText = async (text: string, message: string) => {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const area = document.createElement("textarea");
      area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      const ok = document.execCommand("copy"); area.remove();
      if (!ok) { toast.error("تعذر النسخ"); return; }
    }
    toast.success(message);
  };
  const generateReusable = async () => {
    if (!orgId || generating || !isSamman) return;
    setGenerating(true);
    try {
      const code = await generateSammanSerial();
      const { error } = await (supabase as any).from("samman_serial_numbers").insert({ organization_id: orgId, serial_code: code, reusable: true });
      if (error) throw error;
      setBatch([code]); toast.success("تم إنشاء سريال متعدد الاستخدام"); load();
    } catch (e: any) { toast.error(e.message); }
    finally { setGenerating(false); }
  };
  const generateBatch = async () => {
    if (!orgId || generating) return;
    setGenerating(true);
    try {
      const codes = new Set<string>();
      const taken = new Set(rows.map((r) => r.name));
      for (let i = 0; codes.size < 10 && i < 100; i++) {
        const code = isSamman ? await generateSammanSerial() : String(10000000 + Math.floor(Math.random() * 90000000));
        if (!taken.has(code)) codes.add(code);
      }
      if (codes.size < 10) throw new Error("تعذر توليد 10 أرقام سريال جديدة");
      const list = [...codes];
      const { error } = isSamman
        ? await (supabase as any).from("samman_serial_numbers").insert(list.map((code) => ({ organization_id: orgId, serial_code: code })))
        : await (supabase as any).from("crusher_lookups").insert(list.map((code) => ({ organization_id: orgId, program: prog.key, kind: "serial", name: code })));
      if (error) throw error;
      setBatch(list); toast.success("تم إنشاء 10 أرقام سريال متاحة"); load();
    } catch (e: any) { toast.error(e.message); }
    finally { setGenerating(false); }
  };

  useEffect(() => { (async () => {
    const { data: u } = await supabase.auth.getUser(); if (!u.user) return;
    const { data } = await (supabase as any).rpc("get_user_organization", { _user_id: u.user.id }); setOrgId(data);
  })(); }, []);
  const load = async () => {
    if (cfg.k === "material" || cfg.k === "commission") { setRows([]); return; }
    if (isSamman) { try { setRows(await listSammanLookup(cfg.k)); } catch (e: any) { toast.error(e.message); } return; }
    const { data } = await (supabase as any).from("crusher_lookups").select("*").eq("kind", cfg.k).eq("program", prog.key).order("created_at", { ascending: false });
    setRows(data || []);
  };
  useEffect(() => { load(); setName(""); setExtra(""); setPage(0); setSearch(""); setBatch([]); }, [cfg.k, prog.key]);

  const add = async () => {
    const n = name.trim(); if (!n || !orgId) return;
    if (cfg.k === "serial" && !/^\d{8}$/.test(n)) { toast.error("السريال يجب أن يكون 8 أرقام"); return; }
    if (rows.some((r) => r.name === n)) { toast.error("موجود مسبقًا"); return; }
    const { error } = isSamman ? await addSammanLookup(cfg.k, orgId, n, extra.trim() || null) : await (supabase as any).from("crusher_lookups").insert({ organization_id: orgId, program: prog.key, kind: cfg.k, name: n, extra: extra.trim() || null });
    if (error) toast.error(error.message); else { toast.success("تمت الإضافة"); setName(""); setExtra(""); load(); }
  };
  const del = async (id: string) => {
    if (!confirm("حذف هذا السجل؟")) return;
    const { error } = isSamman ? await deleteSammanLookup(cfg.k, id) : await (supabase as any).from("crusher_lookups").delete().eq("id", id);
    if (error) toast.error(error.message); else load();
  };

  const normalizeSearch = (value: unknown) => String(value ?? "").trim().replace(/\s+/g, " ").toLocaleLowerCase("ar");
  const query = normalizeSearch(search);
  const filteredRows = rows.filter((r) => [r.name, r.extra].some((value) => normalizeSearch(value).includes(query)));
  const pageCount = Math.max(1, Math.ceil(filteredRows.length / 9));
  const visiblePage = Math.min(page, pageCount - 1);
  const Icon = cfg.icon;
  return (
    <div className={isSamman ? `samman-theme ${embeddedClients ? "" : "samman-page min-h-screen"}` : "min-h-screen bg-background"} dir="rtl">
      {!embeddedClients && prog.key === "samman" && <SammanNavigation />}
      {!embeddedClients && <header className="border-b bg-card">
        {prog.key === "samman" ? (<div className="container mx-auto px-4 py-3 flex items-center gap-3">
          <SammanReturnLink />
          <Icon className="h-7 w-7 shrink-0 text-primary" />
          <div><h1 className="text-lg font-bold">{isAddon ? "الإضافات" : "بيانات برنامج الصمان"} — {cfg.t}</h1><p className="text-xs text-muted-foreground">برنامج الصمان / {isAddon ? "الإضافات / " : ""}{cfg.t}</p></div>
        </div>) : (<div className="container mx-auto px-4 py-3"><AccountingPageHeader title={<>بيانات {prog.name}</>} titleClassName="text-lg font-bold" description={<p className="text-xs text-muted-foreground">{tabsHint}</p>} /></div>)}
      </header>}
      <main className="container mx-auto px-4 py-6 max-w-4xl space-y-4">
        {isSamman && cfg.k === "serial" && <div className="flex items-center gap-3 border-b pb-4">
          <Button size="icon" variant={serialSetting.serialEnabled ? "default" : "outline"}
            aria-pressed={serialSetting.serialEnabled} aria-label={serialSetting.serialEnabled ? "إيقاف شروط السريال" : "تشغيل شروط السريال"}
            title={serialSetting.serialEnabled ? "إيقاف شروط السريال" : "تشغيل شروط السريال"}
            disabled={!serialSetting.ready || serialSetting.saving}
            onClick={async () => { try { const next = !serialSetting.serialEnabled; await serialSetting.setEnabled(next); toast.success(next ? "تم تشغيل شروط السريال" : "تم إيقاف شروط السريال"); } catch { toast.error("تعذر تغيير إعداد السريال"); } }}>
            <Power className="h-5 w-5" />
          </Button>
          <span role="status" className="font-semibold">{serialSetting.error ? "تعذر تحميل إعداد السريال" : !serialSetting.ready ? "جارٍ تحميل إعداد السريال…" : serialSetting.serialEnabled ? "شروط السريال مفعّلة" : "شروط السريال متوقفة"}</span>
        </div>}
        {isAddon && <div role="tablist" aria-label="تبويبات الإضافات" className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {SAMMAN_ADDON_TABS.map((tab) => { const x = allKinds.find((k) => k.k === tab)!; return (
            <Button key={tab} role="tab" aria-selected={tab === cfg.k} variant={tab === cfg.k ? "default" : "outline"} className="h-12 gap-2 font-bold" onClick={() => setSp({ tab })}><x.icon className="h-5 w-5" />{x.t}</Button>); })}
        </div>}
        {cfg.k === "client" && (
          <Button asChild variant="outline" className="h-auto w-full justify-start gap-3 p-4 text-right">
            <Link to="/loads/company-material-prices">
              <Coins className="h-6 w-6 shrink-0 text-primary" />
              <span>
                <span className="block font-bold">أسعار المواد للعملاء</span>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">إدارة سعر تكلفة الطن وسعر بيع الطن لكل عميل</span>
              </span>
            </Link>
          </Button>
        )}
        {isMaterials && <SammanMaterialsTable organizationId={orgId} />}
        {isCommission && <section className="rounded-xl border bg-card p-4 sm:p-6"><TransportCommissionRules table="samman_commission_rules" organizationId={orgId} userId={user?.id} canCreate /></section>}
        {!embeddedClients && !isSamman && <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            {KINDS.map((x) => (
              <Button key={x.k} variant={x.k === cfg.k ? "default" : "outline"} onClick={() => setSp({ tab: x.k })}><x.icon className="h-4 w-4 ml-1" />{x.t}</Button>))}
          </div>
        </div>}
        {!isManaged && <><section className={isSamman ? "samman-directory-form space-y-3" : "rounded-xl border bg-card p-4 space-y-3"}>
          <h2 className="font-bold text-primary">إضافة {cfg.t}</h2>
          <div className="grid md:grid-cols-[1fr_1fr_auto] gap-2">
            <Input placeholder={cfg.name} value={name} inputMode={cfg.k === "serial" ? "numeric" : undefined} maxLength={cfg.k === "serial" ? 8 : undefined} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
            <Input placeholder={cfg.extra} value={extra} onChange={(e) => setExtra(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} />
            <Button onClick={add}><Plus className="h-4 w-4 ml-1" />إضافة</Button>
          </div>
          {cfg.k === "serial" && <Button variant="outline" disabled={generating || !orgId} onClick={generateBatch} className="gap-2"><Sparkles className="h-4 w-4" />{generating ? "جارٍ الإنشاء…" : "إنشاء 10 أرقام سريال دفعة واحدة"}</Button>}
          {cfg.k === "serial" && isSamman && <Button variant="outline" disabled={generating || !orgId} onClick={generateReusable} className="gap-2 mr-2"><Repeat className="h-4 w-4" />إنشاء سريال متعدد الاستخدام</Button>}
          {cfg.k === "serial" && batch.length > 0 && <div className="space-y-3 rounded-lg border border-primary/40 bg-secondary/40 p-4" role="group" aria-label="أرقام السريال الجديدة">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">أرقام السريال الجديدة ({batch.length})</h3>
              <Button size="sm" onClick={() => copyText(batch.join("\n"), `تم نسخ ${batch.length} أرقام سريال`)} className="gap-2"><Copy className="h-4 w-4" />نسخ الكل</Button></div>
            <div className="grid grid-cols-2 gap-2 font-mono text-base font-bold sm:grid-cols-5" dir="ltr">{batch.map((code) => <span key={code} className="rounded-md border border-border bg-background px-2 py-1.5 text-center">{code}</span>)}</div>
          </div>}
        </section>
        <div className="relative">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="text" role="searchbox" aria-label={`بحث في ${cfg.t}`} placeholder={`بحث في ${cfg.t}…`} value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }} className="pr-10 pl-12" />
          {search && <Button variant="ghost" size="icon" className="absolute left-1 top-1/2 h-8 w-8 -translate-y-1/2" aria-label="مسح البحث" title="مسح البحث" onClick={() => { setSearch(""); setPage(0); }}><X className="h-4 w-4" /></Button>}
        </div>
        {isSamman ? <>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredRows.slice(visiblePage * 9, (visiblePage + 1) * 9).map((r, i) => (
              <article className="samman-record" key={r.id}>
                <span className="samman-record-icon"><Icon className="h-8 w-8" aria-hidden="true" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="samman-record-name text-sm">{r.name}</h2>
                    <span className="samman-record-index">{visiblePage * 9 + i + 1}</span>
                  </div>
                  <p className="mt-1 break-words text-sm text-muted-foreground">{r.extra || "—"}</p>
                  <div className="samman-record-actions">
                    {cfg.k === "client" && <Button asChild variant="outline" size="sm"><Link to={`/samman/clients/${r.id}`}><FileText className="ml-1 h-4 w-4" />تفاصيل العميل</Link></Button>}
                    {cfg.k === "serial" && <Button variant="outline" size="sm" title={`نسخ ${r.name}`} aria-label={`نسخ ${r.name}`} onClick={() => copyText(r.name, `تم نسخ السريال ${r.name}`)}><Copy className="ml-1 h-4 w-4" />نسخ</Button>}
                    <Button variant="ghost" size="icon" title={`حذف ${r.name}`} aria-label={`حذف ${r.name}`} onClick={() => del(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {!filteredRows.length && <p className="py-8 text-center text-muted-foreground">{query ? "لا توجد نتائج مطابقة للبحث" : "لا توجد بيانات"}</p>}
          <footer className="samman-footer border-t pt-4">
            <span className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm font-bold text-primary"><FileText className="h-4 w-4" />{query ? `نتائج البحث: ${filteredRows.length} من ${rows.length}` : `إجمالي السجلات: ${rows.length}`}</span>
            {pageCount > 1 && <div className="flex items-center gap-2" aria-label="صفحات البيانات">
              <Button variant="outline" size="icon" disabled={visiblePage === 0} aria-label="الصفحة السابقة" onClick={() => setPage(visiblePage - 1)}><ChevronRight className="h-5 w-5" /></Button>
              <span className="samman-record-index">{visiblePage + 1} / {pageCount}</span>
              <Button variant="outline" size="icon" disabled={visiblePage + 1 >= pageCount} aria-label="الصفحة التالية" onClick={() => setPage(visiblePage + 1)}><ChevronLeft className="h-5 w-5" /></Button>
            </div>}
          </footer>
        </> : <div className="rounded-xl border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-primary/10"><tr><th className="p-2 w-12">#</th><th className="p-2 text-right">{cfg.name}</th><th className="p-2 text-right">{cfg.extra}</th><th className="p-2 w-16"></th></tr></thead>
            <tbody>
              {filteredRows.length === 0 && <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">{query ? "لا توجد نتائج مطابقة للبحث" : "لا توجد بيانات"}</td></tr>}
              {filteredRows.map((r, i) => (
                <tr key={r.id} className="border-t"><td className="p-2 text-center">{i + 1}</td><td className="p-2 font-semibold">{isSamman && cfg.k === "client" ? <Link className="text-primary underline underline-offset-4" to={`/samman/clients/${r.id}`}>{r.name}</Link> : r.name}</td><td className="p-2">{r.extra || "-"}</td>
                  <td className="p-2 text-center">{cfg.k === "serial" && <button className="ml-2" aria-label={`نسخ ${r.name}`} title="نسخ" onClick={() => copyText(r.name, `تم نسخ السريال ${r.name}`)}><Copy className="h-4 w-4 text-primary" /></button>}<button aria-label="حذف" onClick={() => del(r.id)}><Trash2 className="h-4 w-4 text-destructive" /></button></td></tr>))}
            </tbody>
          </table>
        </div>}</>}
      </main>
    </div>
  );
}
