import { useEffect, useState } from "react";
import { ClipboardPaste, Fuel, Plus, Save, Search, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { readAllSammanRows } from "@/lib/sammanClientPrices";
import { DIESEL_CITIES, DIESEL_PASTE_COLUMNS, dieselSettingSchema, parseDieselExcelPaste } from "@/lib/sammanDiesel";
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
      {loading ? <p role="status">جارٍ تحميل إعدادات الديزل…</p> : error ? <div role="alert" className="space-y-3 text-destructive"><p>{error}</p><Button variant="outline" onClick={() => setRefresh((v) => v + 1)}>إعادة المحاولة</Button></div> :
        <div className="overflow-x-auto border border-border rounded-md"><table className="w-full min-w-[820px] text-sm"><thead className="bg-secondary text-secondary-foreground"><tr><th className="p-3 text-right">رقم السيارة</th><th className="p-3 text-right">نوع السيارة</th>{DIESEL_CITIES.map((city) => <th key={city.value} className="p-3 text-center">{city.label} (ر.س)</th>)}<th className="p-3">الإجراءات</th></tr></thead><tbody>
          {filtered.map((row) => <tr key={row.key} className="border-t border-border"><td className="p-2"><Input aria-label="رقم السيارة" className="min-w-[180px]" value={row.vehicle_name} disabled={!!busy} onChange={(e) => update(row.key, "vehicle_name", e.target.value)} onPaste={(e) => pasteCells(e, row, 0)} /></td>
            <td className="p-2"><Input aria-label={`نوع السيارة ${row.vehicle_name}`} type="text" className="min-w-[160px]" placeholder="مثال: تريلا" maxLength={150} value={row.vehicle_type} disabled={!!busy} onChange={(e) => update(row.key, "vehicle_type", e.target.value)} onPaste={(e) => pasteCells(e, row, 1)} /></td>
            {DIESEL_CITIES.map((city, index) => <td className="p-2" key={city.value}><Input aria-label={`ديزل ${city.label} ${row.vehicle_name}`} type="text" inputMode="decimal" className="min-w-[110px] text-center" placeholder="غير محدد" value={row[city.column]} disabled={!!busy} onChange={(e) => update(row.key, city.column, e.target.value)} onPaste={(e) => pasteCells(e, row, index + 2)} /></td>)}
            <td className="p-2"><div className="flex justify-center gap-2"><Button size="icon" title="حفظ السيارة" aria-label={`حفظ ${row.vehicle_name || "السيارة"}`} disabled={!!busy} onClick={() => save(row)}><Save className="h-4 w-4" /></Button><Button variant="outline" size="icon" title="حذف السيارة" aria-label={`حذف ${row.vehicle_name || "السيارة"}`} disabled={!!busy} onClick={() => row.id ? requestDelete(() => remove(row), { description: "حذف هذه السيارة من الجدول لا يغيّر قيمة الديزل في الفواتير المحفوظة." }) : setRows((list) => list.filter((r) => r.key !== row.key))}><Trash2 className="h-4 w-4 text-destructive" /></Button></div></td></tr>)}
          {!filtered.length && <tr><td colSpan={6} className="p-8 text-center text-muted-foreground">{search ? "لا توجد سيارات مطابقة" : "لا توجد سيارات مسجلة"}</td></tr>}
        </tbody></table></div>}
    </main><DeleteDialog /></div>;
}