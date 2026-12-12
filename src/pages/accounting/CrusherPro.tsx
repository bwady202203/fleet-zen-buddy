import AccountingPageHeader from "@/components/accounting/AccountingPageHeader";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { useCrusherProgram } from "@/lib/crusherProgram";
import { useAuth } from "@/contexts/AuthContext";
import { findSammanMaterialPrice } from "@/lib/sammanClientPrices";
import { calculateSammanInvoice } from "@/lib/sammanPricing";
import SammanInvoicePreview from "@/components/samman/SammanInvoice";
import { useSammanSerialSetting } from "@/hooks/useSammanSerialSetting";
import { canSaveSammanShipment, isSammanSerialAvailable, serialsAfterInvoice } from "@/lib/sammanRegistration";
import { clientDieselDestination, vehicleOptionLabel } from "@/lib/sammanDiesel";
import { readAllSammanRows } from "@/lib/sammanClientPrices";
import { listSammanLookup, saveSammanShipment, getSammanDriverBySerial } from "@/lib/sammanData";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Factory, FileText, Plus, Scale, Building2, CalendarClock, Hash, Truck, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import OptionPickerDialog from "@/components/OptionPickerDialog";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ESTABLISHMENTS = ["soft industrial remal company - 2050147243"];
const MAT_KEY = "crusher_pro_materials";
const num = (v: string) => (v.trim() === "" ? 0 : Number(v.replace(",", ".")) || 0);
const today = () => new Date().toISOString().slice(0, 10);
const nowTime = () => new Date().toTimeString().slice(0, 5);

const Section = ({ title, subtitle, icon: Icon, tone, children, note }: any) => (
  <section className="shipment-panel p-4 md:p-5 space-y-4">
    <div className="flex items-start gap-3">
      <span className={`shipment-chip shipment-chip-${tone}`}><Icon className="h-5 w-5" /></span>
      <div className="min-w-0">
        <h2 className="font-bold text-foreground leading-6">{title}</h2>
        {subtitle && <p className="shipment-subtitle">{subtitle}</p>}
      </div>
    </div>
    {note && (
      <p className="shipment-note">{note}</p>
    )}
    <div className="shipment-body">{children}</div>
  </section>
);

const F = ({ label, required, children }: any) => (
  <div className="space-y-1.5">
    <Label className="text-sm font-semibold text-foreground">
      {label}
      {required && <span className="text-destructive"> *</span>}
    </Label>
    {children}
  </div>
);

const sel = "shipment-field w-full h-10 px-3 text-sm";
const inp = "shipment-field h-10 text-sm";

const Trigger = ({ value, placeholder, onClick }: any) => (
  <button type="button" onClick={onClick} className={`${inp} w-full flex items-center justify-between gap-2 px-3 text-right`}>
    <span className={value ? "truncate text-foreground" : "truncate text-foreground/50"}>{value || placeholder}</span>
    <ChevronDown className="h-4 w-4 shrink-0 opacity-60" />
  </button>
);

export default function CrusherPro() {
  const prog = useCrusherProgram();
  const { currentOrganizationId } = useAuth();
  const serialSetting = useSammanSerialSetting(currentOrganizationId, prog.key === "samman");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [drivers, setDrivers] = useState<string[]>([]);
  const [suppliers, setSuppliers] = useState<string[]>([]);
  const [dieselVehicles, setDieselVehicles] = useState<{ vehicle_name: string; vehicle_type: string | null }[]>([]);
  const [clients, setClients] = useState<string[]>([]);
  const [clientIds, setClientIds] = useState<Record<string, string>>({});
  const [clientDestinations, setClientDestinations] = useState<Record<string, string>>({});
  const [materialIds, setMaterialIds] = useState<Record<string, string>>({});
  const [price, setPrice] = useState<number | null>(null);
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [priceKey, setPriceKey] = useState("");
  const [serials, setSerials] = useState<string[]>([]);
  const [reusableSerials, setReusableSerials] = useState<string[]>([]);
  const [materials, setMaterials] = useState<string[]>(() => JSON.parse(localStorage.getItem(MAT_KEY) || '["بحص","رمل","كسارة"]'));
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [savedSerial, setSavedSerial] = useState<null | { serial: string; prev: string; inv: string }>(null);
  const [invoicePreview, setInvoicePreview] = useState<any>(null);
  const [savedInvoice, setSavedInvoice] = useState<any>(null);
  const [picker, setPicker] = useState<null | "material" | "client">(null);
  const empty = { establishment: ESTABLISHMENTS[0], entryDate: today(), entryTime: nowTime(), exitDate: "", exitTime: "", material: "", client: "", km: "0", driver: "", shipment: "", supplier: "", invNo: "", invValue: "", prevSerial: "", emptyW: "", fullW: "" };
  const [f, setF] = useState(empty);
  const set = (k: keyof typeof empty) => (e: any) => setF((p) => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    setDieselVehicles([]);
    if (prog.key !== "samman" || !currentOrganizationId) return;
    let active = true;
    readAllSammanRows("samman_vehicle_diesel_settings", currentOrganizationId, "vehicle_name,vehicle_type,id")
      .then((rows) => { if (active) setDieselVehicles(rows.map((row) => ({ vehicle_name: row.vehicle_name, vehicle_type: row.vehicle_type }))); })
      .catch((error) => { if (active) toast.error(error.message); });
    return () => { active = false; };
  }, [prog.key, currentOrganizationId, refresh]);

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return;
      const { data: defaultOrg } = await (supabase as any).rpc("get_user_organization", { _user_id: u.user.id });
      const org = prog.key === "samman" ? currentOrganizationId : defaultOrg;
      if (!org) return;
      setOrgId(org);
      if (prog.key === "samman") {
        const [d, s2, c, sr, m] = await Promise.all(["driver", "supplier", "client", "serial", "material"].map((k) => listSammanLookup(k, org)));
        const names = (a: any[]) => Array.from(new Set(a.map((x) => x.name).filter(Boolean))) as string[];
        setDrivers(names(d)); setSuppliers(names(s2)); setClients(names(c));
        setClientIds(Object.fromEntries(c.map((row) => [row.name, row.id])));
        setClientDestinations(Object.fromEntries(c.map((row) => [row.name, row.raw.diesel_city || ""])));
        setMaterialIds(Object.fromEntries(m.map((row) => [row.name, row.id])));
        setSerials(names(sr.filter((x) => x.raw.status === "available"))); setReusableSerials(names(sr.filter((x) => x.raw.status === "available" && x.raw.reusable))); if (m.length) setMaterials(names(m));
        return;
      }
      const [d, s, c] = await Promise.all([
        (supabase as any).from("drivers").select("name").eq("is_active", true).order("name"),
        (supabase as any).from("suppliers").select("name"),
        (supabase as any).from("companies").select("name"),
      ]);
      const { data: lk } = await (supabase as any).from("crusher_lookups").select("kind,name").eq("program", prog.key);
      const pick = (k: string) => (lk || []).filter((x: any) => x.kind === k).map((x: any) => x.name);
      const uniq = (a: string[]) => Array.from(new Set(a.filter(Boolean)));
      setDrivers(uniq([...pick("driver"), ...(d.data || []).map((x: any) => x.name)]));
      setSuppliers(uniq([...pick("supplier"), ...(s.data || []).map((x: any) => x.name)]));
      setClients(uniq([...pick("company"), ...(c.data || []).map((x: any) => x.name)]));
      setSerials(pick("serial"));
    })();
  }, [currentOrganizationId, prog.key, refresh]);

  const selectedPriceKey = `${orgId}:${f.client}:${f.material}`;
  useEffect(() => {
    setPrice(null); setPriceKey("");
    if (prog.key !== "samman" || !orgId || !clientIds[f.client] || !materialIds[f.material]) { setLoadingPrice(false); return; }
    let active = true;
    setLoadingPrice(true);
    findSammanMaterialPrice(orgId, clientIds[f.client], materialIds[f.material])
      .then((value) => { if (active) { setPrice(value); setPriceKey(selectedPriceKey); } })
      .catch((error) => { if (active) toast.error(error.message); })
      .finally(() => { if (active) setLoadingPrice(false); });
    return () => { active = false; };
  }, [orgId, f.client, f.material, clientIds, materialIds, prog.key]);

  useEffect(() => {
    if (prog.key !== "samman" || !serialSetting.ready || !serialSetting.serialEnabled || !/^\d{8}$/.test(f.prevSerial.trim())) return;
    let live = true;
    getSammanDriverBySerial(f.prevSerial).then((d) => {
      if (!live || !d) return;
      setDrivers((list) => (list.includes(d) ? list : [d, ...list]));
      setF((p) => ({ ...p, driver: d }));
    });
    return () => { live = false; };
  }, [f.prevSerial, serialSetting.ready, serialSetting.serialEnabled]);

  const net = useMemo(() => num(f.fullW) - num(f.emptyW), [f.fullW, f.emptyW]);
  const pricedInvoice = price !== null && priceKey === selectedPriceKey ? calculateSammanInvoice(price, num(f.emptyW), num(f.fullW)) : null;
  const serialOk = /^\d{8}$/.test(f.prevSerial.trim());
  const serialAvailable = isSammanSerialAvailable(f.prevSerial, serials);
  const unlocked = prog.key === "samman" ? serialSetting.ready && (!serialSetting.serialEnabled || serialAvailable) : serialOk && !!file;
  const ready = prog.key === "samman"
    ? serialSetting.ready && canSaveSammanShipment({ organizationId: orgId, clientId: clientIds[f.client], materialId: materialIds[f.material], invoice: pricedInvoice, loadingPrice: loadingPrice, serialAvailable, serialEnabled: serialSetting.serialEnabled })
    : !!f.invNo.trim() && unlocked;

  const addMaterial = () => {
    const m = prompt("اسم نوع المادة الجديد")?.trim();
    if (!m) return;
    const next = Array.from(new Set([...materials, m]));
    setMaterials(next); localStorage.setItem(MAT_KEY, JSON.stringify(next));
    setF((p) => ({ ...p, material: m }));
  };

  const save = async () => {
    if (!ready || !orgId || (prog.key !== "samman" && !file)) return;
    setSaving(true);
    try {
      let path: string | null = null;
      if (file) {
        path = `${orgId}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const up = await supabase.storage.from("crusher-invoices").upload(path, file, { contentType: "application/pdf" });
        if (up.error) throw up.error;
      }
      const payload = {
        organization_id: orgId, program: prog.key, establishment: f.establishment,
        entry_at: new Date(`${f.entryDate}T${f.entryTime || "00:00"}`).toISOString(),
        exit_at: f.exitDate ? new Date(`${f.exitDate}T${f.exitTime || "00:00"}`).toISOString() : null,
        material_type: f.material || null, client_name: f.client || null, kilometers: num(f.km),
        driver_name: f.driver || null, shipment_number: f.shipment || null, supplier_name: f.supplier || null,
        invoice_number: f.invNo.trim(), invoice_value: prog.key === "samman" ? (pricedInvoice?.amount ?? 0) : num(f.invValue), previous_serial: prog.key === "samman" && !serialSetting.serialEnabled ? null : f.prevSerial.trim(),
        invoice_pdf_path: path, empty_weight: num(f.emptyW), full_weight: num(f.fullW),
      };
      let data: any;
      if (prog.key === "samman") { const { data: u } = await supabase.auth.getUser(); data = await saveSammanShipment(orgId, u.user?.id ?? null, payload); }
      else { const r = await (supabase as any).from("crusher_shipments").insert(payload).select("serial_number").single(); if (r.error) throw r.error; data = r.data; }
      toast.success(data.serial_number ? `تم حفظ الشحنة — السريال الجديد: ${data.serial_number}` : "تم حفظ الشحنة دون سريال");
      if (prog.key === "samman") { setSavedInvoice(data); if (data.serial_number) setSerials(list => serialsAfterInvoice(list, f.prevSerial, reusableSerials, data.serial_number)); }
      setSavedSerial({ serial: data.serial_number, prev: f.prevSerial.trim(), inv: data.invoice_number || f.invNo.trim() });
      setF({ ...empty, entryDate: today(), entryTime: nowTime(), prevSerial: "" }); setFile(null); setRefresh((x) => x + 1);
    } catch (e: any) { toast.error(e.message || "تعذر الحفظ"); }
    setSaving(false);
  };

  return (
    <div className={prog.key === "samman" ? "samman-theme samman-page min-h-screen" : "shipment-page min-h-screen"} dir="rtl">
      {prog.key === "samman" && <SammanNavigation />}
      <header className="border-b bg-card/90 backdrop-blur">
        <div className="container mx-auto px-4 py-3">
          {prog.key === "samman" ? (<div className="flex items-center gap-3">
            <SammanReturnLink />
            <span className="shipment-chip shipment-chip-blue"><Factory className="h-5 w-5" /></span>
            <div className="min-w-0">
              <h1 className="text-lg font-bold leading-6">{prog.name}</h1>
              <p className="text-xs text-muted-foreground">الرئيسية — تسجيل شحنة</p>
            </div>
          </div>) : (<AccountingPageHeader title={<>{prog.name}</>} titleClassName="text-lg font-bold leading-6" description={<p className="text-xs text-muted-foreground">الرئيسية — تسجيل شحنة</p>} icon={<><span className="shipment-chip shipment-chip-blue"><Factory className="h-5 w-5" /></span></>} />)}
          <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="shipment-step"><b>1</b> معلومات المؤسسة والمواد</span>
            {prog.key !== "samman" && <span className="shipment-step"><b>2</b> بيانات الفاتورة</span>}
            <span className="shipment-step"><b>{prog.key === "samman" ? 2 : 3}</b> بيانات الوزن</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-5xl space-y-5">
        <Section title="معلومات المؤسسة | Company Information" subtitle="الجهة التي تُنسب إليها الشحنة" icon={Building2} tone="blue">
          <F label="اختر المؤسسة | Select Company">
            <select className={sel} value={f.establishment} onChange={set("establishment")}>{ESTABLISHMENTS.map((e) => <option key={e}>{e}</option>)}</select>
          </F>
        </Section>

        {prog.key === "samman" && serialSetting.serialEnabled && <Section title="رقم السريال" icon={Hash} tone="blue">
          <F label="رقم السريال المتاح" required><Input aria-label="رقم السريال المتاح" inputMode="numeric" maxLength={8} className={inp} value={f.prevSerial} onChange={set("prevSerial")} placeholder="8 أرقام" list="samman-available-serials" />
          <datalist id="samman-available-serials">{serials.map(code => <option key={code} value={code} />)}</datalist></F>
          <p className={serialAvailable ? "text-primary font-bold" : "text-muted-foreground"}>{serialAvailable ? (reusableSerials.includes(f.prevSerial.trim()) ? "سريال متعدد الاستخدام — تم فتح بيانات الفاتورة" : "السريال متاح — تم فتح بيانات الفاتورة") : f.prevSerial ? "السريال غير متاح أو غير صحيح" : "أدخل سريالًا متاحًا"}</p>
        </Section>}
        {prog.key !== "samman" && <Section title="سريال الفاتورة وملف PDF (إجباري)" subtitle="أدخلهما أولًا لتفعيل باقي الحقول" icon={FileText} tone="amber">
          <div className="grid md:grid-cols-2 gap-4">
            <F label="رقم سريال الفاتورة السابقة" required>
              <Input inputMode="numeric" maxLength={8} className={inp} value={f.prevSerial} onChange={set("prevSerial")} placeholder="8 أرقام" list="crusher-serials" />
              <datalist id="crusher-serials">{serials.map((x) => <option key={x} value={x} />)}</datalist>
              <span className={`shipment-pill ${serialOk ? "shipment-pill-ok" : ""}`}><Hash className="h-3.5 w-3.5" /> {serialOk ? "مكتمل" : "مطلوب (8 أرقام)"}</span>
            </F>
            <F label="ملف PDF الفاتورة" required>
              <label className={`${inp} flex items-center justify-between gap-2 px-3 cursor-pointer`}>
                <span className="shrink-0 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">تصفّح</span>
                <span className="truncate text-xs text-foreground/70">{file ? file.name : "اختر ملف PDF"}</span>
                <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => { const x = e.target.files?.[0] || null; if (x && x.type !== "application/pdf" && !x.name.toLowerCase().endsWith(".pdf")) { toast.error("الملف يجب أن يكون PDF"); return; } setFile(x); }} />
              </label>
              <span className={`shipment-pill ${file ? "shipment-pill-ok" : ""}`}><FileText className="h-3.5 w-3.5" /> {file ? "مرفوع" : "مطلوب"}</span>
            </F>
          </div>
          <p className="shipment-subtitle">{serials.length.toLocaleString("en-US")} سريال متاح للاختيار{unlocked ? "" : " — باقي الحقول مقفلة حتى يكتمل السريال والملف"}</p>
        </Section>}

        <fieldset disabled={!unlocked} className={`space-y-5 min-w-0 transition-opacity ${unlocked ? "" : "opacity-50 pointer-events-none"}`}>
        <Section title="حركة الشحنة | Shipment Movement" subtitle="أوقات الدخول والخروج والبيانات الميدانية" icon={CalendarClock} tone="blue">
          <div className="grid md:grid-cols-2 gap-4">
            <F label="تاريخ ووقت الدخول | Entry Date & Time">
              <div className="flex gap-2">
                <Input type="date" className={inp} value={f.entryDate} onChange={set("entryDate")} />
                <Input type="time" className={`${inp} w-32`} value={f.entryTime} onChange={set("entryTime")} />
              </div>
            </F>
            <F label="تاريخ ووقت الخروج | Exit Date & Time">
              <div className="flex gap-2">
                <Input type="date" className={inp} value={f.exitDate} onChange={set("exitDate")} />
                <Input type="time" className={`${inp} w-32`} value={f.exitTime} onChange={set("exitTime")} />
              </div>
            </F>
            <F label="نوع المواد | Material Type">
              <div className="flex gap-3">
                <Trigger value={f.material} placeholder="اختر نوع المادة | Select Material Type" onClick={() => setPicker("material")} />
                <Button type="button" size="icon" onClick={addMaterial} aria-label="إضافة نوع مادة" className="h-10 w-10 shrink-0 rounded-[10px]"><Plus className="h-4 w-4" /></Button>
              </div>
            </F>
            <F label="اسم العميل | Client Name">
              <Trigger value={f.client} placeholder="اختر العميل | Select Client" onClick={() => setPicker("client")} />
            </F>
            <F label="عدد الكيلومترات | Kilometers">
              <Input inputMode="decimal" className={inp} value={f.km} onChange={set("km")} />
            </F>
            <F label="اسم السائق | Driver Name">
              <select className={sel} value={f.driver} onChange={set("driver")}>
                <option value="">اختر السائق | Select Driver</option>
                {drivers.map((d) => <option key={d}>{d}</option>)}
              </select>
            </F>
            <F label="رقم الشاحنة | Shipment Number">
              <Input className={inp} value={f.shipment} onChange={set("shipment")} list={prog.key === "samman" ? "samman-diesel-vehicles" : undefined} />
              {prog.key === "samman" && <datalist id="samman-diesel-vehicles">{dieselVehicles.map((v) => <option key={v.vehicle_name} value={v.vehicle_name} label={vehicleOptionLabel(v)} />)}</datalist>}
            </F>
            {prog.key === "samman" && <F label="نوع السيارة"><Input aria-label="نوع السيارة" className={inp} readOnly value={dieselVehicles.find((v) => v.vehicle_name === f.shipment.trim())?.vehicle_type || "غير محدد"} /></F>}
            {prog.key === "samman" && <F label="موقع الوصول"><Input aria-label="موقع الوصول" className={inp} readOnly value={clientDieselDestination(f.client, clientDestinations)} /></F>}
            <F label="اسم المورد | Supplier Name">
              <select className={sel} value={f.supplier} onChange={set("supplier")}>
                <option value="">اختر المورد | Select Supplier</option>
                {suppliers.map((s) => <option key={s}>{s}</option>)}
              </select>
            </F>
          </div>
        </Section>

        {prog.key !== "samman" && <>
        <Section
          title="بيانات الفاتورة (إجباري) | Invoice Data (Required)"
          subtitle="بدونها لا يمكن حفظ الشحنة أو توليد السريال"
          icon={FileText}
          tone="amber"
          note="يجب إدخال رقم الفاتورة ورقم سريال صادر من فاتورة سابقة ورفع ملف PDF. سيتم توليد سريال جديد تلقائيًا للفاتورة الحالية."
        >
          <div className="grid md:grid-cols-2 gap-4">
            <F label="رقم الفاتورة" required>
              <Input aria-label="رقم الفاتورة" className={inp} value={f.invNo} onChange={set("invNo")} placeholder="رقم الفاتورة" />
              <span className={`shipment-pill ${f.invNo.trim() ? "shipment-pill-ok" : ""}`}><Hash className="h-3.5 w-3.5" /> {f.invNo.trim() ? "مكتمل" : "مطلوب"}</span>
            </F>
            <F label="قيمة الفاتورة (ر.س)">
              <Input aria-label="قيمة الفاتورة (ر.س)" inputMode="decimal" className={inp} value={f.invValue} onChange={set("invValue")} placeholder="0.00" />
              <span className="shipment-subtitle">القيمة الإجمالية للفاتورة</span>
            </F>
          </div>
        </Section>

        </>}

        <Section title="بيانات الوزن | Weight Data" subtitle="الوزن الصافي يُحتسب تلقائيًا" icon={Scale} tone="green">
          <div className="grid md:grid-cols-3 gap-4">
            <F label="وزن الشحنة فارغة (كجم)">
              <Input inputMode="decimal" className={inp} value={f.emptyW} onChange={set("emptyW")} placeholder="0.00" />
            </F>
            <F label="الوزن الكامل (كجم)">
              <Input inputMode="decimal" className={inp} value={f.fullW} onChange={set("fullW")} placeholder="0.00" />
            </F>
            <F label="الوزن الصافي (كجم)">
              <div className="shipment-net h-10 flex items-center justify-center font-bold text-foreground tabular-nums">
                {net.toLocaleString("en-US", { minimumFractionDigits: 2 })}
              </div>
            </F>
          </div>
        </Section>
        </fieldset>


        <div className="shipment-panel p-4">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground/75">
              <Truck className="h-4 w-4" />
              {ready ? "جميع البيانات الإجبارية مكتملة — يمكنك الحفظ" : prog.key === "samman" ? "اختر العميل والمادة وراجع الأوزان" : "أكمل رقم الفاتورة + سريال سابق (8 أرقام) + رفع PDF"}
            </div>
            <Button className="h-11 min-w-56 px-6 text-base" disabled={!ready || saving} onClick={save}>
              {saving ? "جارٍ الحفظ..." : ready ? "حفظ الشحنة" : "أكمل البيانات الإجبارية"}
            </Button>
          </div>
        </div>
      </main>

      <OptionPickerDialog
        open={picker === "material"}
        onOpenChange={(o) => !o && setPicker(null)}
        title="اختيار نوع المواد"
        subtitle="اختر المادة المطلوبة من البطاقات أو ابحث عنها"
        options={materials}
        value={f.material}
        searchPlaceholder="ابحث عن مادة..."
        emptyHint="لا توجد مادة بهذا الاسم"
        onSelect={(v) => { setF((p) => ({ ...p, material: v })); setPicker(null); }}
      />

      <OptionPickerDialog
        open={picker === "client"}
        onOpenChange={(o) => !o && setPicker(null)}
        title="اختيار العميل"
        subtitle="اختر العميل المطلوب من البطاقات أو ابحث عنه"
        options={clients}
        value={f.client}
        searchPlaceholder="ابحث عن عميل..."
        emptyHint="لا يوجد عميل بهذا الاسم"
        onSelect={(v) => { setF((p) => ({ ...p, client: v })); setPicker(null); }}
      />
      {invoicePreview && <SammanInvoicePreview row={invoicePreview} onClose={() => setInvoicePreview(null)} />}
      <Dialog open={!!savedSerial} onOpenChange={(o) => !o && setSavedSerial(null)}>
        <DialogContent dir="rtl" className="max-w-sm text-center">
          <DialogHeader><DialogTitle className="text-center">تم حفظ الفاتورة — السريال الجديد</DialogTitle></DialogHeader>
          {savedSerial && (<div className="flex flex-col items-center gap-3">
            <div className="text-4xl font-bold tracking-widest text-foreground">{savedSerial.serial || "بدون سريال"}</div>
            {prog.key === "samman" && <p className="font-bold">رقم الفاتورة: {savedSerial.inv}</p>}
            <div className="rounded-lg bg-card p-3 border"><QRCodeSVG value={`INV:${savedSerial.inv}|SN:${savedSerial.serial}|PREV:${savedSerial.prev}`} size={150} /></div>
            {prog.key !== "samman" && <p className="text-sm text-muted-foreground">أدخل هذا الرقم في حقل السريال عند إنشاء الفاتورة التالية (تمت تعبئته تلقائيًا).</p>}
            {prog.key === "samman" && savedInvoice && <Button className="w-full" onClick={() => { setInvoicePreview(savedInvoice); setSavedSerial(null); }}>معاينة وطباعة الفاتورة</Button>}
            <Button onClick={() => setSavedSerial(null)} className="w-full">متابعة</Button>
            {prog.key === "samman" && <Button asChild variant="outline" className="w-full">
              <Link to={`/samman/approval?invoice=${encodeURIComponent(savedSerial.inv)}`}>اعتماد هذه الشحنة</Link>
            </Button>}
          </div>)}
        </DialogContent>
      </Dialog>
    </div>
  );
}
