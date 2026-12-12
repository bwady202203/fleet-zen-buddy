import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Search, Save, ClipboardCheck, Printer } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { approveSammanShipment, findSammanInvoices } from "@/lib/sammanApprovals";
import { sammanApprovalSchema } from "@/lib/sammanApprovalValidation";
import { SAMMAN_KINDS } from "@/lib/sammanData";
import SammanInvoicePreview from "@/components/samman/SammanInvoice";
import { calculateSammanCommission, sammanNetTons, sammanApprovalRoute } from "@/lib/sammanCommission";
import { useTransportCommissionRules } from "@/components/loads/TransportCommissionRules";
import { toast } from "sonner";

const relations = [
  { key: "company_id", kind: "company", label: "المؤسسة" },
  { key: "client_id", kind: "client", label: "العميل" },
  { key: "driver_id", kind: "driver", label: "السائق" },
  { key: "supplier_id", kind: "supplier", label: "المورد" },
  { key: "material_type_id", kind: "material", label: "نوع المواد" },
];
const fields = [
  { key: "invoice_number", label: "رقم الفاتورة" }, { key: "shipment_number", label: "رقم الشاحنة / الشحنة" },
  { key: "entry_date", label: "تاريخ ووقت الدخول", type: "datetime-local" },
  { key: "exit_date", label: "تاريخ ووقت الخروج", type: "datetime-local" },
  { key: "kilometers", label: "الكيلومترات", numeric: true }, { key: "net_weight", label: "الوزن الصافي (كجم)", numeric: true },
];
const localDate = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

export default function SammanApproval() {
  const { currentOrganizationId } = useAuth();
  const rules = useTransportCommissionRules(currentOrganizationId, true, "samman_commission_rules");
  const [params] = useSearchParams();
  const [invoice, setInvoice] = useState(params.get("invoice") || "");
  const [matches, setMatches] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [options, setOptions] = useState<Record<string, any[]>>({});
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const [preview, setPreview] = useState(false);

  const approved = selected?.approval_status === "approved";
  const route = approved ? { from: selected.commission_from || "", to: selected.commission_to || "" }
    : sammanApprovalRoute(options.client_id?.find((client) => client.id === draft.client_id));
  const liveCommission = calculateSammanCommission(draft.net_weight || "", rules.data ?? [], route.from, route.to);

  useEffect(() => {
    setSelected(null); setMatches([]); setSearched(false);
    if (!currentOrganizationId) return;
    let active = true;
    Promise.all(relations.map(async (relation) => {
      const cfg = SAMMAN_KINDS[relation.kind];
      const rows: any[] = [];
      for (let offset = 0; ; offset += 1000) {
        const { data, error } = await (supabase as any).from(cfg.table).select(`id,${cfg.name}${relation.kind === "client" ? ",diesel_city" : ""}`)
          .eq("organization_id", currentOrganizationId).order(cfg.name).order("id").range(offset, offset + 999);
        if (error) throw error;
        rows.push(...(data || []));
        if (!data || data.length < 1000) break;
      }
      return [relation.key, rows.map((r) => ({ id: r.id, name: r[cfg.name], diesel_city: r.diesel_city }))] as const;
    })).then((entries) => { if (active) setOptions(Object.fromEntries(entries)); })
      .catch((error) => { if (active) toast.error(error.message); });
    return () => { active = false; };
  }, [currentOrganizationId]);

  const selectShipment = (row: any) => {
    setSelected(row);
    const next: Record<string, string> = {};
    [...fields, ...relations].forEach(({ key }) => { next[key] = key.endsWith("_date") ? localDate(row[key]) : String(row[key] ?? ""); });
    next.net_weight = String(Number(row.full_weight || 0) - Number(row.empty_weight || 0));
    setDraft(next);
  };
  const search = async () => {
    if (!currentOrganizationId || !invoice.trim()) { toast.error("أدخل رقم الفاتورة أو المستند"); return; }
    setBusy(true); setSelected(null); setMatches([]);
    try {
      const rows = await findSammanInvoices(currentOrganizationId, invoice);
      setMatches(rows); setSearched(true);
      if (rows.length === 1) selectShipment(rows[0]);
    } catch (error: any) { toast.error(error.message); }
    finally { setBusy(false); }
  };
  const approve = async () => {
    if (!selected || !currentOrganizationId || selected.organization_id !== currentOrganizationId) return;
    const parsed = sammanApprovalSchema.safeParse(draft);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message || "راجع بيانات الشحنة"); return; }
    setBusy(true);
    try {
      const { net_weight, ...changes } = parsed.data;
      const emptyKg = Number(selected.empty_weight || 0);
      const saved = await approveSammanShipment(selected.id, {
        ...changes,
        // Only the net weight is edited: the stored empty weight stays and the full weight follows it.
        empty_weight: emptyKg, full_weight: emptyKg + net_weight,
        commission_amount: liveCommission ?? "", commission_from: route.from, commission_to: route.to,
        entry_date: new Date(parsed.data.entry_date).toISOString(),
        exit_date: parsed.data.exit_date ? new Date(parsed.data.exit_date).toISOString() : "",
      });
      selectShipment(saved); setMatches((rows) => rows.map((r) => r.id === saved.id ? saved : r));
      toast.success("تم حفظ التعديلات واعتماد الشحنة");
    } catch (error: any) { toast.error(error.message); }
    finally { setBusy(false); }
  };
  const previewRow = selected && (approved ? selected : (() => {
    const emptyKg = Number(selected.empty_weight || 0);
    const net = Number((draft.net_weight || "0").replace(",", "."));
    const relationNames = Object.fromEntries(relations.map((r) => [
      r.key === "company_id" ? "establishment" : r.key === "material_type_id" ? "material_type" : r.key.replace("_id", "_name"),
      options[r.key]?.find((item) => item.id === draft[r.key])?.name || "",
    ]));
    return { ...selected, ...relationNames, shipment_number: draft.shipment_number,
      entry_at: draft.entry_date, exit_at: draft.exit_date, kilometers: draft.kilometers,
      full_weight: emptyKg + (Number.isFinite(net) ? net : 0), commission_amount: liveCommission,
      commission_from: route.from, commission_to: route.to };
  })());

  return <div className="samman-theme samman-page min-h-screen" dir="rtl">
    <SammanNavigation />
    <header className="border-b bg-card"><div className="container mx-auto flex items-center gap-3 px-4 py-3">
      <SammanReturnLink /><ClipboardCheck className="h-6 w-6 text-primary" /><h1 className="text-lg font-bold">اعتماد شحنة</h1>
    </div></header>
    <main className="container mx-auto max-w-5xl space-y-6 px-4 py-6">
      <ol className="flex flex-wrap gap-3 border-b pb-4 text-sm font-semibold" aria-label="مسار الشحنة">
        <li className="text-muted-foreground">١ — تسجيل الشحنة</li><li className="text-primary">٢ — مراجعة واعتماد</li>
        <li><Link className="text-primary underline" to="/samman/approved-shipments">٣ — الشحنات المعتمدة</Link></li>
      </ol>
      <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => { event.preventDefault(); search(); }}>
        <div className="min-w-0 flex-1 space-y-2"><Label htmlFor="invoice-lookup">رقم الفاتورة أو المستند</Label>
          <Input id="invoice-lookup" value={invoice} onChange={(e) => setInvoice(e.target.value)} placeholder="مثال: INV-00000013 أو 8208" /></div>
        <Button disabled={busy || !currentOrganizationId} type="submit" className="gap-2"><Search className="h-4 w-4" />{busy ? "جارٍ المعالجة…" : "استدعاء الشحنة"}</Button>
      </form>
      {searched && !matches.length && <p role="status" className="border-y py-6 text-center text-muted-foreground">لا توجد شحنة برقم الفاتورة أو المستند المدخل</p>}
      {matches.length > 1 && <section className="space-y-2"><h2 className="font-bold">الشحنات المطابقة ({matches.length})</h2>
        <div className="flex flex-wrap gap-2">{matches.map((row) => <Button key={row.id} variant={row.id === selected?.id ? "default" : "outline"} onClick={() => selectShipment(row)}>
          مستند {row.document_number} — {row.client_name || "بدون عميل"} — {row.approval_status === "approved" ? "معتمدة" : "بانتظار الاعتماد"}
        </Button>)}</div></section>}
      {selected && <section className="space-y-5 border-t pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">مستند الشحنة #{selected.document_number}</h2>
          <span className={approved ? "flex items-center gap-2 font-bold text-primary" : "font-semibold text-muted-foreground"}>{approved && <CheckCircle2 className="h-5 w-5" />}{approved ? "معتمدة" : "بانتظار الاعتماد"}</span>
        </div>
        <fieldset disabled={busy || approved} className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {relations.map((r) => <div className="space-y-2" key={r.key}><Label htmlFor={r.key}>{r.label}</Label>
            <select id={r.key} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={draft[r.key] || ""} onChange={(e) => setDraft((d) => ({ ...d, [r.key]: e.target.value }))}>
              <option value="">—</option>{(options[r.key] || []).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select></div>)}
          {fields.map((f) => <div className="space-y-2" key={f.key}><Label htmlFor={f.key}>{f.label}</Label>
            <Input id={f.key} type={f.type || "text"} inputMode={f.numeric ? "decimal" : undefined} readOnly={selected.auto_invoice_number && f.key === "invoice_number"} value={draft[f.key] || ""} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} /></div>)}
        </fieldset>
        <div className="border-y py-4"><span className="text-sm text-muted-foreground">السريال: {selected.serial_number || "—"}</span></div>
        {(() => {
          const tons = sammanNetTons(draft.net_weight || "");
          const commission = approved ? (selected.commission_amount ?? null) : liveCommission;
          return <section aria-label="عمولة السائق" className="space-y-4 rounded-md border p-4">
            <h3 className="font-bold">عمولة السائق حسب شروط العمولات</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              {([["from", "من موقع"], ["to", "إلى موقع"]] as const).map(([key, label]) => <div className="min-w-0 space-y-2" key={key}>
                <Label htmlFor={`commission-${key}`}>{label}</Label>
                <Input id={`commission-${key}`} readOnly value={route[key]} placeholder={key === "to" ? "موقع العميل غير مسجل" : "غير مسجل"} />
              </div>)}
            </div>
            <p role="status" className="font-semibold">
              الوزن الصافي: {tons === null ? "—" : `${tons.toLocaleString("en-US", { maximumFractionDigits: 3 })} طن`} — عمولة السائق:{" "}
              <span data-testid="samman-commission" className="font-bold text-primary">{!approved && rules.isLoading ? "جارٍ التحميل…" : !approved && rules.isError ? "تعذر تحميل الشروط" : commission === null ? "لا يوجد شرط مطابق" : `${Number(commission).toLocaleString("en-US")} ريال`}</span>
            </p>
          </section>;
        })()}
        {approved ? <div className="flex flex-wrap items-center gap-4"><p role="status" className="font-semibold">تم اعتماد الشحنة — {new Date(selected.approved_at).toLocaleString("ar-SA")}</p>
          <Button asChild variant="outline"><Link to={`/samman/approved-shipments?invoice=${encodeURIComponent(selected.invoice_number)}`}>عرض في تقرير الشحنات المعتمدة</Link></Button></div>
          : <Button onClick={approve} disabled={busy} className="gap-2"><Save className="h-4 w-4" />{busy ? "جارٍ الاعتماد…" : "حفظ التعديلات واعتماد الشحنة"}</Button>}
        <Button variant="outline" className="gap-2" onClick={() => setPreview(true)}><Printer className="h-4 w-4" />معاينة وطباعة</Button>
        {preview && previewRow && <SammanInvoicePreview row={previewRow} variant="approval" onClose={() => setPreview(false)} />}
      </section>}
    </main>
  </div>;
}