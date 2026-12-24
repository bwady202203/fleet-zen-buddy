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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Copy, Plus, Save, Trash2, Database, ClipboardPaste, Pencil, Lock } from "lucide-react";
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
  const [pasteText, setPasteText] = useState("");
  const [confirmation, setConfirmation] = useState<{ action: "edit" | "delete" | "clear"; row?: Row } | null>(null);
  const [password, setPassword] = useState("");
  const [confirmationError, setConfirmationError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState<{ id: string; password: string } | null>(null);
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
  useEffect(() => { setRows([]); setPasteText(""); setEditing(null); setConfirmation(null); setPassword(""); }, [currentOrganizationId, user?.id]);
  useEffect(() => { if (records.data) setRows(previous => [...records.data.map(row => previous.find(item => item.id === row.id && item._dirty) ?? row), ...previous.filter(row => row._new)]); }, [records.data]);

  const upd = (id: string, k: keyof Row, v: string) =>
    setRows((r) => r.map((x) => (x.id === id && (x._new || editing?.id === id) ? { ...x, [k]: v, _dirty: true } : x)));

  const openConfirmation = (action: "edit" | "delete" | "clear", row?: Row) => {
    setPassword(""); setConfirmationError(""); setConfirmation({ action, row });
  };
  const confirmAction = async () => {
    if (!confirmation || !password || !currentOrganizationId || confirming) return;
    setConfirming(true); setConfirmationError("");
    try {
      const { data, error } = await supabase.functions.invoke("data-card-action", { body: {
        action: confirmation.action === "delete" && !confirmation.row?._new ? "delete" : "verify",
        organizationId: currentOrganizationId, password, id: confirmation.row?.id,
      } });
      if (error || !data?.success) {
        let message = data?.error;
        if (!message && error && "context" in error) { try { message = (await error.context.json()).error; } catch { /* Generic failure below. */ } }
        setConfirmationError(message || "تعذر التحقق من كلمة مرور تسجيل الدخول"); return;
      }
      if (confirmation.action === "edit" && confirmation.row) setEditing({ id: confirmation.row.id, password });
      if (confirmation.action === "delete" && confirmation.row) {
        const id = confirmation.row.id;
        setRows(previous => previous.filter(row => row.id !== id));
        if (editing?.id === id) setEditing(null);
        void queryClient.invalidateQueries({ queryKey }); toast.success("تم الحذف");
      }
      if (confirmation.action === "clear") setPasteText("");
      setConfirmation(null); setPassword("");
    } finally { setConfirming(false); }
  };

  const save = async (row: Row) => {
    if (!currentOrganizationId) return;
    if (!row._new && editing?.id !== row.id) return;
    const payload = { category: row.category, title: row.title, number: row.number, secret: row.secret,
      phone: row.phone, notes: row.notes, sort_order: row.sort_order, organization_id: currentOrganizationId! };
    const res = row._new
      ? await supabase.from("data_cards").insert(payload).select().single()
      : await (async () => {
        const { organization_id, ...values } = payload;
        const result = await supabase.functions.invoke("data-card-action", { body: { action: "update", id: row.id, organizationId: organization_id, values, password: editing!.password } });
        return { data: result.data?.row, error: result.error || (!result.data?.success ? new Error("فشل التحقق") : null) };
      })();
    if (res.error) return toast.error("فشل الحفظ");
    setRows((r) => r.map((x) => (x.id === row.id ? (res.data as Row) : x)));
    setEditing(null);
    void queryClient.invalidateQueries({ queryKey });
    toast.success("تم الحفظ");
  };

  const remove = (row: Row) => requestDelete(() => openConfirmation("delete", row), { title: "حذف بيانات", description: `سيتم حذف «${row.title || "السجل"}» بعد التحقق من كلمة مرور تسجيل الدخول.` });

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
        <div className="flex flex-wrap items-center gap-3"><Button onClick={addPastedRows} disabled={!pasteText.trim() || !currentOrganizationId || userRole !== "admin" || loading}><Plus className="h-4 w-4 ml-2" />إضافة القيم للجدول</Button><Button variant="ghost" disabled={!pasteText} onClick={() => openConfirmation("clear")}>مسح المربع</Button><span className="text-xs text-muted-foreground">تُضاف كصفوف جديدة غير محفوظة؛ لا تستبدل بياناتك الحالية.</span></div>
      </section>
      <Input aria-label="بحث في داتا" placeholder="ابحث بالاسم أو الرقم أو القسم أو الجوال" value={search} onChange={e => setParams(previous => { previous.set("search", e.target.value); return previous; })} className="max-w-lg" />
      <p className="text-sm text-muted-foreground flex items-center gap-2"><Lock className="h-4 w-4" />السجلات المحفوظة للقراءة فقط؛ اضغط تعديل وأدخل كلمة مرور تسجيل الدخول. تُعاد مراجعتها عند الحفظ والحذف.</p>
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
                <TableCell><Input readOnly={!r._new && editing?.id !== r.id} aria-label="الاسم" value={r.title} className="w-32 font-semibold" onChange={e => upd(r.id, "title", e.target.value)} /></TableCell>
                <TableCell><div className="flex"><Input readOnly={!r._new && editing?.id !== r.id} aria-label="الرقم" value={r.number} dir="ltr" className="w-28" onChange={e => upd(r.id, "number", e.target.value)} /><Button aria-label="نسخ الرقم" size="icon" variant="ghost" onClick={() => copy(r.number)}><Copy className="h-4 w-4" /></Button></div></TableCell>
                <TableCell><div className="flex"><Input readOnly={!r._new && editing?.id !== r.id} aria-label="كلمة المرور" value={r.secret} dir="ltr" className="w-28" type="text" onChange={e => upd(r.id, "secret", e.target.value)} /><Button aria-label="نسخ كلمة المرور" size="icon" variant="ghost" onClick={() => copy(r.secret)}><Copy className="h-4 w-4" /></Button></div></TableCell>
                <TableCell><Input readOnly={!r._new && editing?.id !== r.id} aria-label="الجوال" value={r.phone} dir="ltr" className="w-28" onChange={e => upd(r.id, "phone", e.target.value)} /></TableCell>
                <TableCell><Input readOnly={!r._new && editing?.id !== r.id} aria-label="القسم" value={r.category} className="w-24" onChange={e => upd(r.id, "category", e.target.value)} /></TableCell>
                <TableCell><Textarea readOnly={!r._new && editing?.id !== r.id} aria-label="ملاحظات" value={r.notes} rows={1} className="w-32" onChange={e => upd(r.id, "notes", e.target.value)} /></TableCell>
                <TableCell><div className="flex gap-1">{!r._new && editing?.id !== r.id && <Button size="sm" variant="outline" onClick={() => openConfirmation("edit", r)}><Pencil className="h-4 w-4 ml-1" />تعديل</Button>}<Button size="sm" disabled={!r._dirty || (!r._new && editing?.id !== r.id)} onClick={() => save(r)}><Save className="h-4 w-4 ml-1" />حفظ</Button><Button aria-label={`حذف ${r.title || "السجل"}`} size="icon" variant="ghost" className="text-destructive" onClick={() => remove(r)}><Trash2 className="h-4 w-4" /></Button></div></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table></div>
        </section>
      ))}
      <DeleteDialog />
      <Dialog open={!!confirmation} onOpenChange={open => { if (!open && !confirming) { setConfirmation(null); setPassword(""); setConfirmationError(""); } }}>
        <DialogContent dir="rtl"><DialogHeader><DialogTitle>تأكيد بكلمة مرور تسجيل الدخول</DialogTitle><DialogDescription>أدخل كلمة مرور حسابك الحالي للسماح {confirmation?.action === "edit" ? "بتعديل السجل" : confirmation?.action === "clear" ? "بمسح مربع اللصق" : "بحذف السجل"}، وليست كلمة المرور المكتوبة داخل الجدول.</DialogDescription></DialogHeader>
          <form onSubmit={event => { event.preventDefault(); void confirmAction(); }} className="space-y-4"><Input aria-label="كلمة مرور تسجيل الدخول" type="password" autoComplete="off" value={password} onChange={event => setPassword(event.target.value)} disabled={confirming} />{confirmationError && <p role="alert" className="text-destructive">{confirmationError}</p>}<DialogFooter><Button type="button" variant="outline" disabled={confirming} onClick={() => { setConfirmation(null); setPassword(""); }}>إلغاء</Button><Button type="submit" disabled={!password || confirming}>{confirming ? "جاري التحقق..." : "تأكيد العملية"}</Button></DialogFooter></form>
        </DialogContent>
      </Dialog>
      <Button variant="secondary" onClick={() => { const c = prompt("اسم القسم الجديد"); if (c) add(c); }}>
        <Plus className="h-4 w-4 ml-1" />قسم جديد
      </Button>
    </div>
  );
}
