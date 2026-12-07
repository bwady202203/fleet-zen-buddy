import { useEffect, useState } from "react";
import { ClipboardPaste, Fuel, Pencil, Plus, Save, Search, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { readAllSammanRows } from "@/lib/sammanClientPrices";
import { DIESEL_CITIES, DIESEL_PASTE_COLUMNS, dieselAmountSchema, dieselSettingSchema, duplicateVehicleNames, parseDieselExcelPaste } from "@/lib/sammanDiesel";
import { toast } from "sonner";

type Draft = { key: string; id?: string; vehicle_name: string; vehicle_type: string; dammam_amount: string; jubail_amount: string; riyadh_amount: string };
const blank = (): Draft => ({ key: crypto.randomUUID(), vehicle_name: "", vehicle_type: "", dammam_amount: "", jubail_amount: "", riyadh_amount: "" });
export default function SammanDieselSettings() {
  const { currentOrganizationId } = useAuth();
  const [rows, setRows] = useState<Draft[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkField, setBulkField] = useState<string>("vehicle_type");
  const [bulkValue, setBulkValue] = useState("");
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  useEffect(() => {
    setRows([]); setError(""); setLoading(true);
    if (!currentOrganizationId) { setLoading(false); return; }
    let active = true;
    readAllSammanRows("samman_vehicle_diesel_settings", currentOrganizationId, "*")
      .then((data) => { if (active) setRows(data.map((r) => ({ key: r.id, id: r.id, vehicle_name: r.vehicle_name, vehicle_type: r.vehicle_type || "", ...Object.fromEntries(DIESEL_CITIES.map((city) => [city.column, r[city.column] === null ? "" : String(r[city.column])])) })) as Draft[]); })
      .catch((e) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [currentOrganizationId, refresh]);
  const update = (key: string, field: keyof Draft, value: string) => setRows((list) => list.map((r) => r.key === key ? { ...r, [field]: value } : r));
  const save = async (row: Draft) => {
    if (!currentOrganizationId || busy) return;
    const parsed = dieselSettingSchema.safeParse(row);
    if (!parsed.success) { toast.error(parsed.error.issues[0]?.message || "راجع القيم"); return; }
    setBusy(row.key);
    try {
      const payload = { ...parsed.data, vehicle_name: parsed.data.vehicle_name || row.vehicle_name.trim(), organization_id: currentOrganizationId };
      const query = row.id
        ? supabase.from("samman_vehicle_diesel_settings").update(payload).eq("id", row.id).eq("organization_id", currentOrganizationId)
        : supabase.from("samman_vehicle_diesel_settings").insert(payload);
      const { data, error } = await query.select("*").single();
      if (error) throw error;
      setRows((list) => list.map((r) => r.key === row.key ? { ...r, id: data.id, vehicle_name: data.vehicle_name, vehicle_type: data.vehicle_type || "" } : r));
      toast.success("تم حفظ بيانات السيارة");
    } catch (e: any) { toast.error(e.code === "23505" ? "هذه السيارة مسجلة بالفعل في جدول السيارات" : e.message); }
    finally { setBusy(null); }
  };
  const remove = async (row: Draft) => {
    if (!currentOrganizationId || busy) return;
    setBusy(row.key);
    try {
      if (row.id) {
        const { error } = await supabase.from("samman_vehicle_diesel_settings").delete().eq("id", row.id).eq("organization_id", currentOrganizationId);
        if (error) throw error;
      }
      setRows((list) => list.filter((r) => r.key !== row.key));
      toast.success("تم حذف السيارة");
    } catch (e: any) { toast.error(e.message); }
    finally { setBusy(null); }
  };
  const filtered = rows.filter((r) => !r.id || `${r.vehicle_name} ${r.vehicle_type}`.toLocaleLowerCase("ar").includes(search.trim().toLocaleLowerCase("ar")));
  const targets = filtered.filter((r) => selected.has(r.key));
  const allSelected = filtered.length > 0 && targets.length === filtered.length;
  const toggle = (key: string) => setSelected((old) => { const next = new Set(old); next.has(key) ? next.delete(key) : next.add(key); return next; });
  const saveMany = async () => {
    const list = targets.length ? targets : filtered;
    if (!currentOrganizationId || busy || !list.length) return;
    const payload: any[] = [];
    for (const row of list) {
      const parsed = dieselSettingSchema.safeParse(row);
      if (!parsed.success) { toast.error(`${row.vehicle_name.trim() || "سيارة بدون رقم"}: ${parsed.error.issues[0]?.message || "راجع القيم"}`); return; }
      payload.push({ ...parsed.data, id: row.id || crypto.randomUUID(), organization_id: currentOrganizationId });
    }
    const repeated = duplicateVehicleNames(payload.map((item) => item.vehicle_name));
    if (repeated.length) { toast.error(`رقم السيارة مكرر: ${repeated.join("، ")}`); return; }
    setBusy("bulk");
    try {
      const { error } = await supabase.from("samman_vehicle_diesel_settings").upsert(payload, { onConflict: "id" });
      if (error) throw error;
      const saved = new Map(list.map((row, index) => [row.key, payload[index]]));
      setRows((old) => old.map((r) => saved.has(r.key) ? { ...r, id: saved.get(r.key).id, vehicle_name: saved.get(r.key).vehicle_name, vehicle_type: saved.get(r.key).vehicle_type || "" } : r));
      toast.success(`تم حفظ ${payload.length} سيارة`);
    } catch (e: any) { toast.error(e.code === "23505" ? "إحدى السيارات مسجلة بالفعل في جدول السيارات" : e.message); }
    finally { setBusy(null); }
  };
  const removeMany = async () => {
    if (!currentOrganizationId || busy || !targets.length) return;
    setBusy("bulk");
    try {
      const ids = targets.filter((r) => r.id).map((r) => r.id as string);
      for (let i = 0; i < ids.length; i += 200) {
        const { error } = await supabase.from("samman_vehicle_diesel_settings").delete().in("id", ids.slice(i, i + 200)).eq("organization_id", currentOrganizationId);
        if (error) throw error;
      }
      const keys = new Set(targets.map((r) => r.key));
      setRows((old) => old.filter((r) => !keys.has(r.key)));
      setSelected(new Set());
      toast.success(`تم حذف ${keys.size} سيارة`);
    } catch (e: any) { toast.error(e.message); setRefresh((v) => v + 1); }
    finally { setBusy(null); }
  };
  const applyBulkEdit = () => {
    if (!targets.length) return;
    if (bulkField !== "vehicle_type" && !dieselAmountSchema.safeParse(bulkValue).success) { toast.error("أدخل قيمة ديزل غير سالبة وبحد أقصى منزلتين عشريتين"); return; }
    const keys = new Set(targets.map((r) => r.key));
    setRows((old) => old.map((r) => keys.has(r.key) ? { ...r, [bulkField]: bulkValue.trim() } : r));
    setBulkOpen(false); setBulkValue("");
    toast.success(`تم تعديل ${keys.size} سيارة — اضغط «حفظ جماعي» لتثبيت التعديل`);
  };
  const paste = (text: string, key?: string, column = 0) => {
    if (loading || busy || error || !currentOrganizationId) return;
    try {
      const cells = parseDieselExcelPaste(text, column);
      if (!cells.length) return;
      const start = key ? filtered.findIndex((row) => row.key === key) : -1;
      const targetKeys = start >= 0 ? filtered.slice(start).map((row) => row.key) : [];
      setRows((previous) => {
        const next = previous.map((row) => ({ ...row }));
        cells.forEach((values, offset) => {
          let row = next.find((item) => item.key === targetKeys[offset]);
          if (!row) { row = blank(); next.push(row); }
          values.forEach((value, index) => {
            const field = DIESEL_PASTE_COLUMNS[column + index];
            if (field && row) row[field] = value;
          });
        });
        return next;
      });
      toast.success(`تم لصق ${cells.length} صف — راجع القيم ثم احفظ السيارات`);
    } catch (e: any) { toast.error(e.message || "تعذر لصق البيانات"); }
  };
  const pasteCells = (event: React.ClipboardEvent<HTMLInputElement>, row: Draft, column: number) => {
    const text = event.clipboardData.getData("text/plain");
    if (!/[\t\r\n]/.test(text)) return;
    event.preventDefault();
    paste(text, row.key, column);
  };
  const pasteClipboard = async () => {
    try { paste(await navigator.clipboard.readText()); }
    catch { toast.error("تعذر قراءة الحافظة؛ الصق البيانات مباشرة داخل أول خلية مطلوبة في الجدول"); }
  };
  return <div className="samman-theme samman-page min-h-screen" dir="rtl"><SammanNavigation />
    <header className="border-b bg-card"><div className="container mx-auto flex items-center gap-3 px-4 py-3"><SammanReturnLink /><Fuel className="h-6 w-6 text-primary" /><h1 className="text-lg font-bold">جدول السيارات وإعدادات الديزل</h1></div></header>
    <main className="container mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="flex flex-wrap items-center gap-3"><div className="relative min-w-0 flex-1"><Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" /><Input type="search" aria-label="البحث عن سيارة" placeholder="رقم السيارة أو نوعها" className="pr-9" value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <Button variant="outline" disabled={loading || !!busy || !currentOrganizationId || !!error} onClick={pasteClipboard} className="gap-2"><ClipboardPaste className="h-4 w-4" />لصق Excel</Button>
        <Button disabled={loading || !!busy || !currentOrganizationId || !!error} onClick={() => { setSearch(""); setRows((list) => [...list, blank()]); }} className="gap-2"><Plus className="h-4 w-4" />إضافة سيارة</Button></div>
      {!loading && !error && <div className="flex flex-wrap items-center gap-3 rounded-md border border-border bg-secondary/40 p-3">
        <span className="text-sm font-bold">{targets.length ? `المحدد: ${targets.length}` : "حدّد سيارات للتعديل أو الحذف الجماعي"}</span>
        <Button disabled={!!busy || !filtered.length} onClick={saveMany} className="gap-2"><Save className="h-4 w-4" />{targets.length ? "حفظ جماعي للمحدد" : "حفظ جماعي للكل"}</Button>
        <Button variant="outline" disabled={!!busy || !targets.length} onClick={() => setBulkOpen((v) => !v)} className="gap-2"><Pencil className="h-4 w-4" />تعديل جماعي</Button>
        <Button variant="outline" disabled={!!busy || !targets.length} onClick={() => requestDelete(removeMany, { description: `سيتم حذف ${targets.length} سيارة من الجدول. قيم الديزل في الفواتير المحفوظة لا تتغير.` })} className="gap-2 text-destructive"><Trash2 className="h-4 w-4" />حذف جماعي</Button>
        {bulkOpen && targets.length > 0 && <div className="flex w-full flex-wrap items-center gap-3 border-t border-border pt-3">
          <select aria-label="الحقل المراد تعديله" className="h-10 rounded-md border border-input bg-background px-3 text-sm" value={bulkField} onChange={(e) => { setBulkField(e.target.value); setBulkValue(""); }}><option value="vehicle_type">نوع السيارة</option>{DIESEL_CITIES.map((city) => <option key={city.column} value={city.column}>ديزل {city.label}</option>)}</select>
          <Input aria-label="القيمة الجديدة" type="text" inputMode={bulkField === "vehicle_type" ? "text" : "decimal"} maxLength={150} className="w-48" placeholder="القيمة الجديدة" value={bulkValue} onChange={(e) => setBulkValue(e.target.value)} />
          <Button onClick={applyBulkEdit}>تطبيق على المحدد</Button></div>}
      </div>}
      {loading ? <p role="status">جارٍ تحميل إعدادات الديزل…</p> : error ? <div role="alert" className="space-y-3 text-destructive"><p>{error}</p><Button variant="outline" onClick={() => setRefresh((v) => v + 1)}>إعادة المحاولة</Button></div> :
        <div className="overflow-x-auto border border-border rounded-md"><table className="w-full min-w-[980px] text-sm"><thead className="bg-secondary text-secondary-foreground"><tr><th className="w-10 p-3"><input type="checkbox" aria-label="تحديد الكل" className="h-4 w-4" checked={allSelected} onChange={() => setSelected(allSelected ? new Set() : new Set(filtered.map((r) => r.key)))} /></th><th className="p-3 text-right">رقم السيارة</th><th className="p-3 text-right">نوع السيارة</th>{DIESEL_CITIES.map((city) => <th key={city.value} className="p-3 text-center">{city.label} (ر.س)</th>)}<th className="p-3">الإجراءات</th></tr></thead><tbody>
          {filtered.map((row) => <tr key={row.key} className="border-t border-border"><td className="p-2 text-center"><input type="checkbox" aria-label={`تحديد ${row.vehicle_name || "السيارة"}`} className="h-4 w-4" checked={selected.has(row.key)} onChange={() => toggle(row.key)} /></td><td className="p-2"><Input aria-label="رقم السيارة" className="min-w-[180px]" value={row.vehicle_name} disabled={!!busy} onChange={(e) => update(row.key, "vehicle_name", e.target.value)} onPaste={(e) => pasteCells(e, row, 0)} /></td>
            <td className="p-2"><Input aria-label={`نوع السيارة ${row.vehicle_name}`} type="text" className="min-w-[160px]" placeholder="مثال: تريلا" maxLength={150} value={row.vehicle_type} disabled={!!busy} onChange={(e) => update(row.key, "vehicle_type", e.target.value)} onPaste={(e) => pasteCells(e, row, 1)} /></td>
            {DIESEL_CITIES.map((city, index) => <td className="p-2" key={city.value}><Input aria-label={`ديزل ${city.label} ${row.vehicle_name}`} type="text" inputMode="decimal" className="min-w-[110px] text-center" placeholder="غير محدد" value={row[city.column]} disabled={!!busy} onChange={(e) => update(row.key, city.column, e.target.value)} onPaste={(e) => pasteCells(e, row, index + 2)} /></td>)}
            <td className="p-2"><div className="flex justify-center gap-2"><Button size="icon" title="حفظ السيارة" aria-label={`حفظ ${row.vehicle_name || "السيارة"}`} disabled={!!busy} onClick={() => save(row)}><Save className="h-4 w-4" /></Button><Button variant="outline" size="icon" title="حذف السيارة" aria-label={`حذف ${row.vehicle_name || "السيارة"}`} disabled={!!busy} onClick={() => row.id ? requestDelete(() => remove(row), { description: "حذف هذه السيارة من الجدول لا يغيّر قيمة الديزل في الفواتير المحفوظة." }) : setRows((list) => list.filter((r) => r.key !== row.key))}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></td></tr>)}
          {!filtered.length && <tr><td colSpan={7} className="p-8 text-center text-muted-foreground">{search ? "لا توجد سيارات مطابقة" : "لا توجد سيارات مسجلة"}</td></tr>}
        </tbody></table></div>}
    </main><DeleteDialog /></div>;
}