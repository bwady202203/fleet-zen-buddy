import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardPaste, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { cleanDriverInput, driverInputError, driverKey, DRIVER_LIMITS, parseDriverPaste, removeSelectedDrivers, type DriverInput } from "@/lib/transportDrivers";
import TransportDriversSheet from "./TransportDriversSheet";

export type TransportDriver = { id: string; driver_name: string; vehicle_number: string | null; vehicle_type: string | null; is_hidden: boolean };
const driversKey = (organizationId: string | null) => ["transport-samman-drivers", organizationId];

/** All drivers of the organization, including the ones removed from the transport list (is_hidden). */
export function useTransportDrivers(organizationId: string | null, enabled: boolean) {
  return useQuery({ queryKey: driversKey(organizationId), enabled: Boolean(organizationId && enabled), queryFn: async () => {
    if (!organizationId) throw new Error("لم يتم تحديد الشركة");
    const rows: TransportDriver[] = [];
    for (let start = 0; ; start += 500) {
      const result = await supabase.from("samman_drivers").select("id,driver_name,vehicle_number,vehicle_type,is_hidden").eq("organization_id", organizationId).order("driver_name").order("id").range(start, start + 499);
      if (result.error) throw result.error;
      rows.push(...result.data);
      if (result.data.length < 500) break;
    }
    return rows;
  } });
}

/** Saves new drivers; a name that was removed earlier is brought back instead of duplicated. */
export async function addTransportDrivers(organizationId: string, all: TransportDriver[], inputs: DriverInput[]) {
  const hidden = new Map(all.filter(row => row.is_hidden).map(row => [driverKey(row.driver_name), row.id]));
  const fresh = inputs.filter(input => !hidden.has(driverKey(input.name)));
  for (let start = 0; start < fresh.length; start += 500) {
    const result = await supabase.from("samman_drivers").insert(fresh.slice(start, start + 500).map(input => ({ organization_id: organizationId, driver_name: input.name, vehicle_number: input.vehicle_number || null, vehicle_type: input.vehicle_type || null })));
    if (result.error) throw result.error;
  }
  for (const input of inputs) {
    const id = hidden.get(driverKey(input.name));
    if (!id) continue;
    const result = await supabase.from("samman_drivers").update({ is_hidden: false, driver_name: input.name, vehicle_number: input.vehicle_number || undefined, vehicle_type: input.vehicle_type || undefined }).eq("id", id).eq("organization_id", organizationId);
    if (result.error) throw result.error;
  }
}

const emptyDriver: DriverInput = { name: "", vehicle_number: "", vehicle_type: "" };

export default function TransportDriversTable({ organizationId, canCreate }: { organizationId: string | null; canCreate: boolean }) {
  const drivers = useTransportDrivers(organizationId, true);
  const client = useQueryClient();
  const { toast } = useToast();
  const [driversToDelete, setDriversToDelete] = useState<TransportDriver[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [sheetEditing, setSheetEditing] = useState(false);
  useEffect(() => { setSelectedIds(new Set()); setDriversToDelete([]); setSheetEditing(false); }, [organizationId]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<TransportDriver | "new" | null>(null);
  const [form, setForm] = useState<DriverInput>({ ...emptyDriver });
  const [formError, setFormError] = useState("");
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const all = drivers.data ?? [];
  const visible = useMemo(() => all.filter(row => !row.is_hidden), [all]);
  const term = search.trim();
  const shown = term ? visible.filter(row => [row.driver_name, row.vehicle_number, row.vehicle_type].some(value => (value ?? "").includes(term))) : visible;
  const selected = visible.filter(row => selectedIds.has(row.id));
  const selectedShownCount = shown.filter(row => selectedIds.has(row.id)).length;
  const toggleSelection = (ids: string[], checked: boolean) => setSelectedIds(previous => {
    const next = new Set(previous);
    for (const id of ids) { if (checked) next.add(id); else next.delete(id); }
    return next;
  });
  const pasted = useMemo(() => parseDriverPaste(pasteText, visible.map(row => row.driver_name)), [pasteText, visible]);
  const refresh = () => client.invalidateQueries({ queryKey: driversKey(organizationId) });

  async function saveSheetRow(id: string | null, input: DriverInput): Promise<string> {
    if (!organizationId || !canCreate) throw new Error("not authorized");
    const hidden = !id ? all.find(row => row.is_hidden && driverKey(row.driver_name) === driverKey(input.name)) : undefined;
    const targetId = id ?? hidden?.id;
    const values = { driver_name: input.name, vehicle_number: input.vehicle_number || null, vehicle_type: input.vehicle_type || null };
    const result = targetId
      ? await supabase.from("samman_drivers").update({ ...values, ...(hidden ? { is_hidden: false } : {}) }).eq("id", targetId).eq("organization_id", organizationId).select("id").single()
      : await supabase.from("samman_drivers").insert({ ...values, organization_id: organizationId }).select("id").single();
    if (result.error) throw result.error;
    return result.data.id;
  }

  function openForm(row: TransportDriver | "new") {
    setEditing(row); setFormError("");
    setForm(row === "new" ? { ...emptyDriver } : { name: row.driver_name, vehicle_number: row.vehicle_number ?? "", vehicle_type: row.vehicle_type ?? "" });
  }

  async function saveForm(event: FormEvent) {
    event.preventDefault();
    if (!organizationId || !canCreate || !editing || saving) return;
    const input = cleanDriverInput(form);
    const others = visible.filter(row => editing === "new" || row.id !== editing.id).map(row => driverKey(row.driver_name));
    const error = driverInputError(input, new Set(others));
    if (error) { setFormError(error); return; }
    setSaving(true);
    try {
      if (editing === "new") await addTransportDrivers(organizationId, all, [input]);
      else {
        const result = await supabase.from("samman_drivers").update({ driver_name: input.name, vehicle_number: input.vehicle_number || null, vehicle_type: input.vehicle_type || null }).eq("id", editing.id).eq("organization_id", organizationId).select("id").single();
        if (result.error) throw result.error;
      }
      await refresh();
      toast({ title: editing === "new" ? "تمت إضافة السائق" : "تم تعديل بيانات السائق", description: input.name });
      setEditing(null);
    } catch { setFormError("تعذر الحفظ؛ يرجى المحاولة مرة أخرى"); }
    finally { setSaving(false); }
  }

  async function savePaste() {
    if (!organizationId || !canCreate || saving || !pasted.rows.length) return;
    setSaving(true);
    try {
      await addTransportDrivers(organizationId, all, pasted.rows);
      await refresh();
      toast({ title: `تمت إضافة ${pasted.rows.length} سائق`, description: pasted.skipped.length ? `تم تجاوز ${pasted.skipped.length} سطر` : undefined });
      setPasteOpen(false); setPasteText("");
    } catch { await refresh(); toast({ title: "تعذر حفظ السائقين", description: "يرجى مراجعة القائمة ثم المحاولة مرة أخرى", variant: "destructive" }); }
    finally { setSaving(false); }
  }

  async function removeDriver(id: string) {
    if (!organizationId || !canCreate) throw new Error("not authorized");
      // Samman shipments reference drivers with ON DELETE SET NULL, so deleting a used driver would silently unlink them.
      const used = await supabase.from("samman_shipments").select("id", { count: "exact", head: true }).eq("driver_id", id).eq("organization_id", organizationId);
      if (used.error) throw used.error;
      if (used.count) {
        const hiddenResult = await supabase.from("samman_drivers").update({ is_hidden: true }).eq("id", id).eq("organization_id", organizationId).select("id").single();
        if (hiddenResult.error) throw hiddenResult.error;
      } else {
        const deleted = await supabase.from("samman_drivers").delete().eq("id", id).eq("organization_id", organizationId).select("id");
        if (deleted.error) throw deleted.error;
        if (!deleted.data?.length) throw new Error("not deleted");
      }
  }

  async function confirmRemoval() {
    if (!organizationId || !canCreate || deletingId || !driversToDelete.length) return;
    setDeletingId(driversToDelete[0]?.id ?? null);
    try {
      const result = await removeSelectedDrivers(driversToDelete.map(row => row.id), removeDriver);
      toggleSelection(result.removed, false);
      setDriversToDelete(previous => previous.filter(row => result.failed.includes(row.id)));
      await refresh();
      toast({ title: result.failed.length ? "لم يكتمل حذف جميع السائقين" : "تم حذف السائقين المحددين", description: `تم حذف ${result.removed.length} سائق${result.failed.length ? `، وتعذر حذف ${result.failed.length}. يمكنك إعادة المحاولة.` : ""}`, variant: result.failed.length ? "destructive" : "default" });
    } finally { setDeletingId(null); }
  }

  const field = (key: keyof DriverInput, label: string, dir: "rtl" | "ltr" = "rtl") => <div className="space-y-2">
    <Label htmlFor={`transport-driver-${key}`} className="font-semibold">{label}</Label>
    <Input id={`transport-driver-${key}`} className="transport-white-field" dir={dir} maxLength={DRIVER_LIMITS[key]} value={form[key]} disabled={saving} onChange={event => { setForm(prev => ({ ...prev, [key]: event.target.value })); setFormError(""); }} />
  </div>;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
      <h2 className="text-xl font-bold">السائقين <span className="text-sm font-normal text-muted-foreground">({visible.length})</span></h2>
      <div className="flex flex-wrap gap-2">
        <Button size="icon" variant="outline" title="تحرير كل الحقول" aria-label="تحرير كل حقول جدول السائقين" disabled={!canCreate || drivers.isLoading || drivers.isError || Boolean(deletingId) || sheetEditing} onClick={() => setSheetEditing(true)}><Pencil className="h-4 w-4" /></Button>
        <Button variant="destructive" className="gap-2" disabled={!canCreate || !selected.length || Boolean(deletingId) || sheetEditing} onClick={() => setDriversToDelete(selected)}><Trash2 className="h-4 w-4" />حذف المحدد ({selected.length})</Button>
        <Button variant="outline" className="gap-2" disabled={!canCreate || drivers.isLoading || sheetEditing} onClick={() => setPasteOpen(true)}><ClipboardPaste className="h-4 w-4" />لصق من إكسل</Button>
        <Button className="gap-2" disabled={!canCreate || drivers.isLoading || sheetEditing} onClick={() => openForm("new")}><Plus className="h-4 w-4" />إضافة سائق</Button>
      </div>
    </div>
    {sheetEditing ? <TransportDriversSheet key={organizationId} drivers={visible} onSaveRow={saveSheetRow} onRefresh={refresh} onClose={() => { setSheetEditing(false); setSearch(""); }} /> : <>
    <div className="relative"><Search className="absolute right-3 top-4 h-4 w-4 text-muted-foreground" /><Input aria-label="بحث في السائقين" placeholder="البحث بالاسم أو رقم السيارة أو نوع المركبة" className="transport-white-field pr-9" value={search} onChange={event => setSearch(event.target.value)} /></div>
    {selected.length > 0 && <div className="flex items-center gap-3"><span className="text-sm">المحدد: {selected.length}</span><Button variant="ghost" size="sm" disabled={Boolean(deletingId)} onClick={() => setSelectedIds(new Set())}>إلغاء التحديد</Button></div>}
    {drivers.isLoading ? <p>جاري التحميل…</p> : drivers.isError ? <Button variant="outline" onClick={() => drivers.refetch()}>إعادة المحاولة</Button> : !shown.length ? <p className="py-10 text-center text-muted-foreground">لا يوجد سائقون مطابقون</p> :
      <div className="overflow-x-auto rounded-md border"><Table className="min-w-[640px]"><TableHeader><TableRow className="bg-muted">
        <TableHead className="w-12 text-center"><Checkbox aria-label="تحديد كل السائقين المعروضين" disabled={!canCreate || Boolean(deletingId)} checked={shown.length > 0 && selectedShownCount === shown.length ? true : selectedShownCount > 0 ? "indeterminate" : false} onCheckedChange={checked => toggleSelection(shown.map(row => row.id), checked === true)} /></TableHead>
        <TableHead className="w-14 text-center font-bold text-foreground">م</TableHead>
        <TableHead className="text-right font-bold text-foreground">اسم السائق</TableHead>
        <TableHead className="text-right font-bold text-foreground">رقم السيارة</TableHead>
        <TableHead className="text-right font-bold text-foreground">نوع المركبة</TableHead>
        <TableHead className="w-28 text-center font-bold text-foreground">الإجراءات</TableHead>
      </TableRow></TableHeader><TableBody>{shown.map((row, index) => <TableRow key={row.id}>
        <TableCell className="text-center"><Checkbox aria-label={`تحديد ${row.driver_name}`} disabled={!canCreate || Boolean(deletingId)} checked={selectedIds.has(row.id)} onCheckedChange={checked => toggleSelection([row.id], checked === true)} /></TableCell>
        <TableCell className="text-center tabular-nums text-muted-foreground">{index + 1}</TableCell>
        <TableCell className="break-words text-right font-semibold">{row.driver_name}</TableCell>
        <TableCell className="text-right tabular-nums">{row.vehicle_number || "—"}</TableCell>
        <TableCell className="text-right">{row.vehicle_type || "—"}</TableCell>
        <TableCell><div className="flex justify-center gap-1">
          <Button size="icon" variant="ghost" title="تعديل" aria-label={`تعديل ${row.driver_name}`} disabled={!canCreate} onClick={() => openForm(row)}><Pencil className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="text-destructive hover:text-destructive" title="حذف" aria-label={`حذف ${row.driver_name}`} disabled={!canCreate || Boolean(deletingId)} onClick={() => setDriversToDelete([row])}>{deletingId === row.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}</Button>
        </div></TableCell>
      </TableRow>)}</TableBody></Table></div>}
    </>}

    <Dialog open={Boolean(editing)} onOpenChange={open => { if (!open && !saving) setEditing(null); }}><DialogContent dir="rtl" className="w-[calc(100%-2rem)] max-w-lg" aria-describedby={undefined}>
      <DialogTitle className="pl-6 text-right">{editing === "new" ? "إضافة سائق" : "تعديل بيانات السائق"}</DialogTitle>
      <form onSubmit={saveForm} noValidate className="space-y-4">
        {field("name", "اسم السائق")}
        {field("vehicle_number", "رقم السيارة")}
        {field("vehicle_type", "نوع المركبة")}
        {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
        <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(null)}>إلغاء</Button><Button type="submit" className="gap-2" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}حفظ</Button></div>
      </form>
    </DialogContent></Dialog>

    <Dialog open={pasteOpen} onOpenChange={open => { if (!saving) setPasteOpen(open); }}><DialogContent dir="rtl" className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto" aria-describedby={undefined}>
      <DialogTitle className="pl-6 text-right">لصق السائقين من إكسل</DialogTitle>
      <p className="text-sm text-muted-foreground">انسخ الأعمدة من إكسل بهذا الترتيب ثم الصقها هنا: اسم السائق، رقم السيارة، نوع المركبة. كل سائق في سطر.</p>
      <Label htmlFor="transport-driver-paste" className="font-semibold">البيانات المنسوخة</Label>
      <Textarea id="transport-driver-paste" dir="rtl" rows={6} className="bg-[hsl(var(--statement-paper))] text-[hsl(var(--statement-ink))]" value={pasteText} disabled={saving} onChange={event => setPasteText(event.target.value)} />
      {pasteText.trim() && <div className="space-y-3">
        <p className="font-semibold">سيُضاف {pasted.rows.length} سائق{pasted.skipped.length ? `، وسيُتجاوز ${pasted.skipped.length} سطر` : ""}</p>
        {pasted.rows.length > 0 && <div className="max-h-56 overflow-auto rounded-md border"><Table><TableHeader><TableRow className="bg-muted"><TableHead className="text-right">اسم السائق</TableHead><TableHead className="text-right">رقم السيارة</TableHead><TableHead className="text-right">نوع المركبة</TableHead></TableRow></TableHeader><TableBody>{pasted.rows.map(row => <TableRow key={row.name}><TableCell className="text-right">{row.name}</TableCell><TableCell className="text-right">{row.vehicle_number || "—"}</TableCell><TableCell className="text-right">{row.vehicle_type || "—"}</TableCell></TableRow>)}</TableBody></Table></div>}
        {pasted.skipped.length > 0 && <ul className="max-h-32 space-y-1 overflow-auto text-sm text-destructive">{pasted.skipped.map((item, index) => <li key={index}>{item.name}: {item.reason}</li>)}</ul>}
      </div>}
      <div className="flex justify-end gap-2 border-t pt-4"><Button type="button" variant="outline" disabled={saving} onClick={() => setPasteOpen(false)}>إلغاء</Button><Button className="gap-2" disabled={saving || !pasted.rows.length} onClick={savePaste}>{saving && <Loader2 className="h-4 w-4 animate-spin" />}حفظ السائقين</Button></div>
    </DialogContent></Dialog>
    <Dialog open={driversToDelete.length > 0} onOpenChange={open => { if (!open && !deletingId) setDriversToDelete([]); }}><DialogContent dir="rtl" className="w-[calc(100%-2rem)] max-w-lg">
      <DialogTitle className="pl-6 text-right">{driversToDelete.length === 1 ? "حذف السائق" : `حذف ${driversToDelete.length} سائق`}</DialogTitle>
      <DialogDescription className="text-right">سيُحذف السائقون المحددون من قائمة السائقين. الحمولات المسجلة سابقًا بأسمائهم لا تتغير.</DialogDescription>
      <ul className="max-h-48 space-y-1 overflow-y-auto text-right text-sm">{driversToDelete.map(row => <li key={row.id}>{row.driver_name}</li>)}</ul>
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button variant="outline" disabled={Boolean(deletingId)} onClick={() => setDriversToDelete([])}>إلغاء</Button>
        <Button variant="destructive" className="gap-2" disabled={!canCreate || Boolean(deletingId)} onClick={() => void confirmRemoval()}>{deletingId ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}حذف</Button>
      </div>
    </DialogContent></Dialog>
  </div>;
}
