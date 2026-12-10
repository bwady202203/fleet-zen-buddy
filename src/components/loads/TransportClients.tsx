import { useEffect, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IdCard, Loader2, Pencil, Plus, Search, Tags, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { Tables } from "@/integrations/supabase/types";
import { CLIENT_LIMITS, cleanClientInput, cleanClientPrice, clientInputError, clientKey, clientPriceError, parseClientPrice, type ClientInput, type ClientPriceInput } from "@/lib/transportClients";

export type TransportClient = Tables<"transport_clients">;
type ClientPrice = Tables<"transport_client_prices">;
const clientsKey = (organizationId: string | null) => ["transport-clients", organizationId];
const pricesKey = (organizationId: string | null) => ["transport-client-prices", organizationId];

async function fetchAll<T>(table: "transport_clients" | "transport_client_prices", organizationId: string, order: string): Promise<T[]> {
  const rows: T[] = [];
  for (let start = 0; ; start += 500) {
    const result = await supabase.from(table).select("*").eq("organization_id", organizationId).order(order).order("id").range(start, start + 499);
    if (result.error) throw result.error;
    rows.push(...(result.data as T[]));
    if (result.data.length < 500) break;
  }
  return rows;
}

export function useTransportClients(organizationId: string | null, enabled: boolean) {
  return useQuery({ queryKey: clientsKey(organizationId), enabled: Boolean(organizationId && enabled), queryFn: () => fetchAll<TransportClient>("transport_clients", organizationId as string, "name") });
}

const emptyClient: ClientInput = { name: "", phone: "", email: "", tax_number: "", commercial_registration: "", address: "", driver_commission: "", delivery_commission: "", notes: "" };
const emptyPrice: ClientPriceInput = { item_name: "", unit: "", price: "" };
const money = (value: number) => Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });

export default function TransportClientsTable({ organizationId, userId, canCreate }: { organizationId: string | null; userId?: string; canCreate: boolean }) {
  const clients = useTransportClients(organizationId, true);
  const prices = useQuery({ queryKey: pricesKey(organizationId), enabled: Boolean(organizationId), queryFn: () => fetchAll<ClientPrice>("transport_client_prices", organizationId as string, "item_name") });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<TransportClient | "new" | null>(null);
  const [form, setForm] = useState<ClientInput>({ ...emptyClient });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [clientTab, setClientTab] = useState<"info" | "prices">("info");
  const [priceForm, setPriceForm] = useState<ClientPriceInput>({ ...emptyPrice });
  const [priceEditingId, setPriceEditingId] = useState<string | null>(null);
  const [priceError, setPriceError] = useState("");
  useEffect(() => { setEditing(null); setOpenId(null); }, [organizationId]);

  const all = clients.data ?? [];
  const term = search.trim();
  const shown = term ? all.filter(row => [row.name, row.phone, row.tax_number, row.address, row.email, row.commercial_registration].some(value => (value ?? "").includes(term))) : all;
  const opened = all.find(row => row.id === openId) ?? null;
  const openedPrices = (prices.data ?? []).filter(row => row.client_id === openId);
  const priceCount = (id: string) => (prices.data ?? []).filter(row => row.client_id === id).length;
  const failed = (title: string, error: unknown) => toast({ title, description: (error as { code?: string }).code === "23505" ? "الاسم مسجل بالفعل" : "لم تُحفظ البيانات؛ تحقق من الصلاحية ثم أعد المحاولة.", variant: "destructive" });

  function openForm(row: TransportClient | "new") {
    setEditing(row); setFormError("");
    setForm(row === "new" ? { ...emptyClient } : { name: row.name, phone: row.phone ?? "", email: row.email ?? "", tax_number: row.tax_number ?? "", commercial_registration: row.commercial_registration ?? "", address: row.address ?? "", driver_commission: row.driver_commission ? String(row.driver_commission) : "", delivery_commission: row.delivery_commission ? String(row.delivery_commission) : "", notes: row.notes ?? "" });
  }
  async function saveClient(event: FormEvent) {
    event.preventDefault();
    if (!organizationId || !userId || !canCreate || !editing || saving) return;
    const input = cleanClientInput(form);
    const error = clientInputError(input, new Set(all.filter(row => editing === "new" || row.id !== editing.id).map(row => clientKey(row.name))));
    if (error) { setFormError(error); return; }
    const values = { name: input.name, phone: input.phone || null, email: input.email || null, tax_number: input.tax_number || null, commercial_registration: input.commercial_registration || null, address: input.address || null, driver_commission: parseClientPrice(input.driver_commission) ?? 0, delivery_commission: parseClientPrice(input.delivery_commission) ?? 0, notes: input.notes || null };
    setSaving(true);
    try {
      const result = editing === "new"
        ? await supabase.from("transport_clients").insert({ ...values, organization_id: organizationId, created_by: userId }).select("id").single()
        : await supabase.from("transport_clients").update({ ...values, updated_at: new Date().toISOString() }).eq("id", editing.id).eq("organization_id", organizationId).select("id").single();
      if (result.error) throw result.error;
      await queryClient.invalidateQueries({ queryKey: clientsKey(organizationId) });
      toast({ title: editing === "new" ? "تمت إضافة العميل" : "تم تعديل بيانات العميل" });
      const isNew = editing === "new";
      setEditing(null);
      if (isNew) openPrices(result.data.id);
    } catch (error) { failed("تعذر حفظ العميل", error); }
    finally { setSaving(false); }
  }
  async function removeClient(row: TransportClient) {
    if (!organizationId || !canCreate) return;
    const result = await supabase.from("transport_clients").delete().eq("id", row.id).eq("organization_id", organizationId).select("id");
    if (result.error || !result.data.length) { failed("تعذر حذف العميل", result.error ?? {}); return; }
    await Promise.all([queryClient.invalidateQueries({ queryKey: clientsKey(organizationId) }), queryClient.invalidateQueries({ queryKey: pricesKey(organizationId) })]);
    toast({ title: "تم حذف العميل" });
  }
  function openPrices(id: string, tab: "info" | "prices" = "prices") { setClientTab(tab); setOpenId(id); setPriceForm({ ...emptyPrice }); setPriceEditingId(null); setPriceError(""); }
  async function savePrice(event: FormEvent) {
    event.preventDefault();
    if (!organizationId || !userId || !canCreate || !opened || saving) return;
    const input = cleanClientPrice(priceForm);
    const error = clientPriceError(input, new Set(openedPrices.filter(row => row.id !== priceEditingId).map(row => clientKey(row.item_name))));
    if (error) { setPriceError(error); return; }
    const values = { item_name: input.item_name, unit: input.unit || null, price: parseClientPrice(input.price) as number };
    setSaving(true);
    try {
      const result = priceEditingId
        ? await supabase.from("transport_client_prices").update({ ...values, updated_at: new Date().toISOString() }).eq("id", priceEditingId).eq("organization_id", organizationId).select("id").single()
        : await supabase.from("transport_client_prices").insert({ ...values, client_id: opened.id, organization_id: organizationId, created_by: userId }).select("id").single();
      if (result.error) throw result.error;
      await queryClient.invalidateQueries({ queryKey: pricesKey(organizationId) });
      toast({ title: priceEditingId ? "تم تعديل السعر" : "تمت إضافة السعر" });
      setPriceForm({ ...emptyPrice }); setPriceEditingId(null); setPriceError("");
    } catch (error) { failed("تعذر حفظ السعر", error); }
    finally { setSaving(false); }
  }
  async function removePrice(row: ClientPrice) {
    if (!organizationId || !canCreate) return;
    const result = await supabase.from("transport_client_prices").delete().eq("id", row.id).eq("organization_id", organizationId).select("id");
    if (result.error || !result.data.length) { failed("تعذر حذف السعر", result.error ?? {}); return; }
    if (priceEditingId === row.id) { setPriceEditingId(null); setPriceForm({ ...emptyPrice }); }
    await queryClient.invalidateQueries({ queryKey: pricesKey(organizationId) });
    toast({ title: "تم حذف السعر" });
  }
  const field = (key: keyof ClientInput, label: string, ltr = false) => <div className="space-y-2"><Label htmlFor={`transport-client-${key}`} className="font-semibold">{label}</Label><Input id={`transport-client-${key}`} className="transport-white-field" dir={ltr ? "ltr" : "rtl"} type="text" inputMode={key === "phone" ? "tel" : key === "email" ? "email" : key.endsWith("_commission") ? "decimal" : undefined} maxLength={CLIENT_LIMITS[key]} value={form[key]} disabled={saving} onChange={event => { setForm(prev => ({ ...prev, [key]: event.target.value })); setFormError(""); }} /></div>;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"><h2 className="text-xl font-bold">العملاء</h2><Button className="gap-2" disabled={!canCreate} onClick={() => openForm("new")}><Plus className="h-4 w-4" />إضافة عميل</Button></div>
    <div className="relative"><Search className="absolute right-3 top-4 h-4 w-4 text-muted-foreground" /><Input aria-label="بحث في العملاء" placeholder="البحث بالاسم أو الجوال أو الرقم الضريبي" className="transport-white-field pr-9" value={search} onChange={event => setSearch(event.target.value)} /></div>
    <div className="overflow-x-auto rounded-md border"><Table className="min-w-[820px]"><TableHeader><TableRow className="bg-muted">{["اسم العميل", "الجوال", "الرقم الضريبي", "العنوان", "عدد الأسعار"].map(label => <TableHead key={label} className="text-right font-bold text-foreground">{label}</TableHead>)}<TableHead className="text-center font-bold text-foreground">الإجراءات</TableHead></TableRow></TableHeader><TableBody>
      {clients.isLoading ? <TableRow><TableCell colSpan={6} className="h-24 text-center">جاري تحميل العملاء…</TableCell></TableRow> : clients.isError ? <TableRow><TableCell colSpan={6} className="h-24 text-center"><Button variant="outline" onClick={() => clients.refetch()}>إعادة المحاولة</Button></TableCell></TableRow> : !shown.length ? <TableRow><TableCell colSpan={6} className="h-24 text-center text-muted-foreground">{term ? "لا يوجد عملاء مطابقون" : "لا يوجد عملاء مسجلون؛ أضف أول عميل"}</TableCell></TableRow> : shown.map(row => <TableRow key={row.id}>
        <TableCell className="text-right font-semibold"><button type="button" className="text-right text-primary underline-offset-4 hover:underline" onClick={() => openPrices(row.id, "info")}>{row.name}</button></TableCell>
        <TableCell className="text-right"><span dir="ltr">{row.phone || "—"}</span></TableCell>
        <TableCell className="text-right"><span dir="ltr">{row.tax_number || "—"}</span></TableCell>
        <TableCell className="text-right">{row.address || "—"}</TableCell>
        <TableCell className="text-right tabular-nums">{prices.isLoading ? "…" : priceCount(row.id)}</TableCell>
        <TableCell><div className="flex justify-center gap-1">
          <Button size="icon" variant="ghost" title="بيانات العميل وأسعاره" aria-label={`بيانات وأسعار ${row.name}`} onClick={() => openPrices(row.id)}><Tags className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" title="تعديل العميل" aria-label={`تعديل ${row.name}`} disabled={!canCreate} onClick={() => openForm(row)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="text-destructive" title="حذف العميل" aria-label={`حذف ${row.name}`} disabled={!canCreate} onClick={() => requestDelete(() => { void removeClient(row); }, { title: "حذف العميل", description: `سيتم حذف العميل «${row.name}» وأسعاره نهائيًا. الحمولات المسجلة سابقًا باسمه لا تتغير.` })}><Trash2 className="h-4 w-4" /></Button>
        </div></TableCell>
      </TableRow>)}
    </TableBody></Table></div>

    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !saving) setEditing(null); }}><DialogContent dir="rtl" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto" aria-describedby={undefined}>
      <DialogTitle className="pl-6 text-right">{editing === "new" ? "إضافة عميل" : "تعديل بيانات العميل"}</DialogTitle>
      <form onSubmit={saveClient} noValidate className="space-y-4">
        {field("name", "اسم العميل")}
        <div className="grid gap-4 sm:grid-cols-2">{field("phone", "رقم الجوال", true)}{field("email", "البريد الإلكتروني", true)}{field("tax_number", "الرقم الضريبي", true)}{field("commercial_registration", "رقم السجل التجاري", true)}</div>
        {field("address", "العنوان")}
        <div className="grid gap-4 sm:grid-cols-2">{field("driver_commission", "عمولة السائق (ريال)", true)}{field("delivery_commission", "عمولة التوصيل (ريال)", true)}</div>
        <div className="space-y-2"><Label htmlFor="transport-client-notes" className="font-semibold">ملاحظات</Label><Textarea id="transport-client-notes" className="transport-white-field h-auto min-h-20" maxLength={CLIENT_LIMITS.notes} value={form.notes} disabled={saving} onChange={event => setForm(prev => ({ ...prev, notes: event.target.value }))} /></div>
        {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
        <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(null)}>إلغاء</Button><Button className="gap-2" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}حفظ العميل</Button></div>
      </form>
    </DialogContent></Dialog>

    <Dialog open={Boolean(opened)} onOpenChange={open => { if (!open && !saving) setOpenId(null); }}><DialogContent dir="rtl" className="max-h-[90dvh] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto" aria-describedby={undefined}>
      <DialogTitle className="pl-6 text-right">بيانات العميل: {opened?.name}</DialogTitle>
      {opened && <Tabs dir="rtl" value={clientTab} onValueChange={value => setClientTab(value as "info" | "prices")} className="min-w-0">
        <TabsList aria-label="تبويبات العميل" className="transport-frame grid h-auto w-full grid-cols-2 gap-2 p-2">
          <TabsTrigger value="info" className="transport-top-tab min-h-12 gap-2 rounded-md border px-2"><IdCard className="h-5 w-5" />بيانات العميل</TabsTrigger>
          <TabsTrigger value="prices" className="transport-top-tab min-h-12 gap-2 rounded-md border px-2"><Tags className="h-5 w-5" />الخدمات والمنتجات ({openedPrices.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="info" className="mt-4 space-y-4">
        <dl className="grid gap-3 rounded-md border border-primary/20 p-4 sm:grid-cols-2">{([["الجوال", opened.phone, true], ["البريد الإلكتروني", opened.email, true], ["الرقم الضريبي", opened.tax_number, true], ["رقم السجل التجاري", opened.commercial_registration, true], ["العنوان", opened.address, false], ["عمولة السائق (ريال)", money(opened.driver_commission), true], ["عمولة التوصيل (ريال)", money(opened.delivery_commission), true], ["ملاحظات", opened.notes, false]] as const).map(([label, value, ltr]) => <div key={label} className="min-w-0"><dt className="text-sm text-muted-foreground">{label}</dt><dd className="break-words font-semibold" dir={ltr && value ? "ltr" : undefined} style={ltr ? { textAlign: "right" } : undefined}>{value || "—"}</dd></div>)}</dl>
        <div className="flex flex-wrap justify-end gap-2"><Button type="button" variant="outline" className="gap-2" disabled={!canCreate} onClick={() => { const row = opened; setOpenId(null); openForm(row); }}><Pencil className="h-4 w-4" />تعديل البيانات</Button><Button type="button" className="gap-2" onClick={() => setClientTab("prices")}><Tags className="h-4 w-4" />الخدمات والمنتجات والأسعار</Button></div>
        </TabsContent>
        <TabsContent value="prices" className="mt-4 space-y-5">
        <h3 className="border-b pb-2 text-lg font-bold">أسعار الخدمات والمنتجات</h3>
        {canCreate && <form onSubmit={savePrice} noValidate className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <div className="space-y-2"><Label htmlFor="transport-price-item" className="font-semibold">الخدمة أو المنتج</Label><Input id="transport-price-item" className="transport-white-field" maxLength={CLIENT_LIMITS.item_name} value={priceForm.item_name} disabled={saving} onChange={event => { setPriceForm(prev => ({ ...prev, item_name: event.target.value })); setPriceError(""); }} /></div>
          <div className="space-y-2"><Label htmlFor="transport-price-unit" className="font-semibold">الوحدة</Label><Input id="transport-price-unit" className="transport-white-field" placeholder="طن، رحلة…" maxLength={CLIENT_LIMITS.unit} value={priceForm.unit} disabled={saving} onChange={event => { setPriceForm(prev => ({ ...prev, unit: event.target.value })); setPriceError(""); }} /></div>
          <div className="space-y-2"><Label htmlFor="transport-price-value" className="font-semibold">السعر (ريال)</Label><Input id="transport-price-value" className="transport-white-field" type="text" inputMode="decimal" dir="ltr" value={priceForm.price} disabled={saving} onChange={event => { setPriceForm(prev => ({ ...prev, price: event.target.value })); setPriceError(""); }} /></div>
          <div className="flex gap-2"><Button className="h-[46px] gap-2" disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}{priceEditingId ? "حفظ التعديل" : "إضافة السعر"}</Button>{priceEditingId && <Button type="button" variant="outline" size="icon" className="h-[46px] w-[46px]" title="إلغاء التعديل" aria-label="إلغاء تعديل السعر" onClick={() => { setPriceEditingId(null); setPriceForm({ ...emptyPrice }); setPriceError(""); }}><X className="h-4 w-4" /></Button>}</div>
        </form>}
        {priceError && <p role="alert" className="text-sm text-destructive">{priceError}</p>}
        <div className="overflow-x-auto rounded-md border"><Table><TableHeader><TableRow className="bg-muted"><TableHead className="text-right font-bold text-foreground">الخدمة أو المنتج</TableHead><TableHead className="text-right font-bold text-foreground">الوحدة</TableHead><TableHead className="text-right font-bold text-foreground">السعر (ريال)</TableHead><TableHead className="text-center font-bold text-foreground">الإجراءات</TableHead></TableRow></TableHeader><TableBody>
          {prices.isLoading ? <TableRow><TableCell colSpan={4} className="h-20 text-center">جاري تحميل الأسعار…</TableCell></TableRow> : prices.isError ? <TableRow><TableCell colSpan={4} className="h-20 text-center"><Button variant="outline" onClick={() => prices.refetch()}>إعادة المحاولة</Button></TableCell></TableRow> : !openedPrices.length ? <TableRow><TableCell colSpan={4} className="h-20 text-center text-muted-foreground">لا توجد أسعار مسجلة لهذا العميل</TableCell></TableRow> : openedPrices.map(row => <TableRow key={row.id}>
            <TableCell className="text-right font-semibold">{row.item_name}</TableCell><TableCell className="text-right">{row.unit || "—"}</TableCell><TableCell className="text-right tabular-nums"><span dir="ltr">{money(row.price)}</span></TableCell>
            <TableCell><div className="flex justify-center gap-1"><Button size="icon" variant="ghost" title="تعديل السعر" aria-label={`تعديل سعر ${row.item_name}`} disabled={!canCreate || saving} onClick={() => { setPriceEditingId(row.id); setPriceForm({ item_name: row.item_name, unit: row.unit ?? "", price: String(row.price) }); setPriceError(""); }}><Pencil className="h-4 w-4" /></Button><Button size="icon" variant="ghost" className="text-destructive" title="حذف السعر" aria-label={`حذف سعر ${row.item_name}`} disabled={!canCreate || saving} onClick={() => requestDelete(() => { void removePrice(row); }, { title: "حذف السعر", description: `سيتم حذف سعر «${row.item_name}» للعميل «${opened.name}» نهائيًا.` })}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
          </TableRow>)}
        </TableBody></Table></div>
        </TabsContent>
      </Tabs>}
    </DialogContent></Dialog>
    <DeleteDialog />
  </div>;
}
