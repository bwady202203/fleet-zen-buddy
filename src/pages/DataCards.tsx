import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Copy, Eye, EyeOff, Plus, Save, Trash2, Database, ClipboardPaste } from "lucide-react";
import { parseDataCardsPaste } from "@/lib/dataCardsPaste";

type Row = {
  id: string; category: string; title: string; number: string; secret: string;
  phone: string; notes: string; sort_order: number; _dirty?: boolean; _new?: boolean;
};

export default function DataCards() {
  const { currentOrganizationId, user, userRole } = useAuth();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const [rows, setRows] = useState<Row[]>([]);
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [pasteText, setPasteText] = useState("");
  const queryClient = useQueryClient();
  const queryKey = ["data-cards", currentOrganizationId, user?.id];
  const records = useQuery({ queryKey, enabled: !!currentOrganizationId && userRole === "admin", refetchOnWindowFocus: false, queryFn: async () => {
    const result: Row[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await supabase.from("data_cards").select("*").eq("organization_id", currentOrganizationId!).order("sort_order").order("id").range(offset, offset + 499);
      if (error) throw error;
      if (!data.length) break;
      result.push(...data as Row[]); offset += data.length;
    }
    return result;
  }});
  const loading = records.isLoading;
  useEffect(() => { setRows([]); setShow({}); setPasteText(""); }, [currentOrganizationId, user?.id]);
  useEffect(() => { if (records.data) setRows(previous => [...records.data.map(row => previous.find(item => item.id === row.id && item._dirty) ?? row), ...previous.filter(row => row._new)]); }, [records.data]);

  const upd = (id: string, k: keyof Row, v: string) =>
    setRows((r) => r.map((x) => (x.id === id ? { ...x, [k]: v, _dirty: true } : x)));

  const save = async (row: Row) => {
    if (!currentOrganizationId) return;
    const payload = { category: row.category, title: row.title, number: row.number, secret: row.secret,
      phone: row.phone, notes: row.notes, sort_order: row.sort_order, organization_id: currentOrganizationId! };
    const res = row._new
      ? await supabase.from("data_cards").insert(payload).select().single()
      : await supabase.from("data_cards").update(payload).eq("id", row.id).eq("organization_id", currentOrganizationId).select().single();
    if (res.error) return toast.error("فشل الحفظ");
    setRows((r) => r.map((x) => (x.id === row.id ? (res.data as Row) : x)));
    void queryClient.invalidateQueries({ queryKey });
    toast.success("تم الحفظ");
  };

  const remove = (row: Row) => requestDelete(() => {
    void (async () => {
      if (!row._new) {
        const { error } = await supabase.from("data_cards").delete().eq("id", row.id).eq("organization_id", currentOrganizationId!);
        if (error) return toast.error("فشل الحذف");
      }
      setRows(r => r.filter(x => x.id !== row.id));
      void queryClient.invalidateQueries({ queryKey });
      toast.success("تم الحذف");
    })();
  }, { title: "حذف بيانات", description: `سيتم حذف «${row.title || "السجل"}».` });

  const add = (category: string) => setRows((r) => [...r, {
    id: crypto.randomUUID(), category, title: "", number: "", secret: "", phone: "", notes: "",
    sort_order: (r[r.length - 1]?.sort_order ?? 0) + 1, _new: true, _dirty: true,
  }]);

  const copy = (v: string) => { navigator.clipboard.writeText(v); toast.success("تم النسخ"); };
  const addPastedRows = () => {
    try {
      const values = parseDataCardsPaste(pasteText);
      if (!values.length) return toast.error("الصق القيم أولًا");
      setRows(previous => {
        const lastOrder = Math.max(0, ...previous.map(row => row.sort_order));
        return [...previous, ...values.map((value, index) => ({ ...value, id: crypto.randomUUID(), sort_order: lastOrder + index + 1, _new: true, _dirty: true }))];
      });
      setParams(previous => { previous.delete("search"); return previous; });
      setPasteText("");
      toast.success(`أُضيف ${values.length} صف للمراجعة؛ اضغط حفظ لكل صف لتسجيله`);
    } catch (error) { toast.error(error instanceof Error ? error.message : "تعذر قراءة القيم"); }
  };
  const categories = Array.from(new Set(rows.map((r) => r.category)));
  if (!categories.length) categories.push("عام");

  if (userRole && userRole !== "admin") return <div dir="rtl" className="p-6">داتا متاحة لمسؤول الشركة فقط.</div>;
  return (
    <div dir="rtl" className="p-4 md:p-6 space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-primary text-primary-foreground"><Database className="h-6 w-6" /></div>
        <h1 className="text-2xl font-bold">داتا</h1>
      </div>
      <section className="rounded-lg border border-primary/25 bg-card p-4 space-y-3">
        <h2 className="font-semibold flex items-center gap-2"><ClipboardPaste className="h-5 w-5 text-primary" />لصق قيم من إكسل</h2>
        <p id="data-paste-help" className="text-sm text-muted-foreground">تُوزّع القيم أفقيًا بهذا الترتيب: الاسم ← الرقم ← كلمة المرور ← الجوال ← القسم ← ملاحظات. إذا كانت القيم تحت بعضها، يُملأ صف واحد بكل ست قيم؛ وصفوف إكسل متعددة الأعمدة تبقى كما هي دون العناوين.</p>
        <Textarea aria-label="القيم الملصقة من إكسل" aria-describedby="data-paste-help" value={pasteText} onChange={event => setPasteText(event.target.value)} rows={3} placeholder="الصق هنا باستخدام Ctrl + V" className="font-mono text-sm bg-background" />
        <div className="flex flex-wrap items-center gap-3"><Button onClick={addPastedRows} disabled={!pasteText.trim() || !currentOrganizationId || userRole !== "admin" || loading}><Plus className="h-4 w-4 ml-2" />إضافة القيم للجدول</Button><Button variant="ghost" disabled={!pasteText} onClick={() => setPasteText("")}>مسح المربع</Button><span className="text-xs text-muted-foreground">تُضاف كصفوف جديدة غير محفوظة؛ لا تستبدل بياناتك الحالية.</span></div>
      </section>
      <Input aria-label="بحث في داتا" placeholder="ابحث بالاسم أو الرقم أو القسم أو الجوال" value={search} onChange={e => setParams(previous => { previous.set("search", e.target.value); return previous; })} className="max-w-lg" />
      {records.isError && <p role="alert">تعذر تحميل البيانات <Button variant="outline" onClick={() => void records.refetch()}>إعادة المحاولة</Button></p>}
      {loading && <p className="text-muted-foreground">جاري التحميل...</p>}
      {categories.map(cat => (
        <section key={cat} className="space-y-3">
          <div className="flex items-center justify-between"><h2 className="text-lg font-semibold">{cat}</h2><Button size="sm" variant="outline" disabled={!currentOrganizationId || userRole !== "admin" || loading} onClick={() => add(cat)}><Plus className="h-4 w-4 ml-1" />إضافة سجل</Button></div>
          <div className="rounded-sm border bg-card overflow-hidden"><Table aria-label={`جدول داتا ${cat}`} className="min-w-[1000px] border-collapse [&_td]:p-0 [&_td]:border [&_th]:border [&_th]:px-2 [&_input]:rounded-none [&_input]:border-0 [&_input]:shadow-none [&_input]:bg-transparent [&_textarea]:rounded-none [&_textarea]:border-0 [&_textarea]:min-h-10 [&_textarea]:bg-transparent [&_button]:shrink-0">
            <TableHeader><TableRow><TableHead className="w-10 text-center bg-muted">#</TableHead>{["الاسم", "الرقم", "كلمة المرور", "الجوال", "القسم", "ملاحظات", "الإجراءات"].map((label, index) => <TableHead key={label} className="text-right bg-muted/70"><span className="block text-xs text-muted-foreground font-mono">{String.fromCharCode(65 + index)}</span>{label}</TableHead>)}</TableRow></TableHeader>
            <TableBody>{rows.filter(r => r.category === cat && [r.title, r.number, r.category, r.phone, r.notes].some(v => (v ?? "").toLowerCase().includes(search.toLowerCase().trim()))).map((r, index) => (
              <TableRow key={r.id} className={r._dirty ? "bg-primary/5" : ""}>
                <TableCell className="text-center bg-muted/40 text-xs text-muted-foreground font-mono">{index + 1}</TableCell>
                <TableCell><Input aria-label="الاسم" value={r.title} className="w-32 font-semibold" onChange={e => upd(r.id, "title", e.target.value)} /></TableCell>
                <TableCell><div className="flex"><Input aria-label="الرقم" value={r.number} dir="ltr" className="w-28" onChange={e => upd(r.id, "number", e.target.value)} /><Button aria-label="نسخ الرقم" size="icon" variant="ghost" onClick={() => copy(r.number)}><Copy className="h-4 w-4" /></Button></div></TableCell>
                <TableCell><div className="flex"><Input aria-label="كلمة المرور" value={r.secret} dir="ltr" className="w-28" type={show[r.id] ? "text" : "password"} onChange={e => upd(r.id, "secret", e.target.value)} /><Button aria-label={show[r.id] ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"} size="icon" variant="ghost" onClick={() => setShow(v => ({ ...v, [r.id]: !v[r.id] }))}>{show[r.id] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button><Button aria-label="نسخ كلمة المرور" size="icon" variant="ghost" onClick={() => copy(r.secret)}><Copy className="h-4 w-4" /></Button></div></TableCell>
                <TableCell><Input aria-label="الجوال" value={r.phone} dir="ltr" className="w-28" onChange={e => upd(r.id, "phone", e.target.value)} /></TableCell>
                <TableCell><Input aria-label="القسم" value={r.category} className="w-24" onChange={e => upd(r.id, "category", e.target.value)} /></TableCell>
                <TableCell><Textarea aria-label="ملاحظات" value={r.notes} rows={1} className="w-32" onChange={e => upd(r.id, "notes", e.target.value)} /></TableCell>
                <TableCell><div className="flex gap-1"><Button size="sm" disabled={!r._dirty} onClick={() => save(r)}><Save className="h-4 w-4 ml-1" />حفظ</Button><Button aria-label={`حذف ${r.title || "السجل"}`} size="icon" variant="ghost" className="text-destructive" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table></div>
        </section>
      ))}
      <DeleteDialog />
      <Button variant="secondary" onClick={() => { const c = prompt("اسم القسم الجديد"); if (c) add(c); }}>
        <Plus className="h-4 w-4 ml-1" />قسم جديد
      </Button>
    </div>
  );
}
