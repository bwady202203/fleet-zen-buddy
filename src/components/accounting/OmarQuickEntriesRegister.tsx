import { useEffect, useState } from "react";
import { Eye, Loader2, Paperclip, Pencil, RefreshCw, Save, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { fetchAllJournalPages, isJournalDateInRange } from "@/lib/journalEntryLoading";
import { OMAR_QUICK_REFERENCE, parseQuickEntryAmount } from "@/lib/omarQuickEntries";
import type { JournalVoucherEntry } from "./JournalEntryVoucher";
import { toast } from "sonner";
import EntryAttachmentsDialog from "./EntryAttachmentsDialog";

type Account = { id: string; code: string; name_ar: string };
type Entry = {
  id: string; entry_number: string; universal_serial: string | null; date: string; description: string | null;
  journal_entry_lines: {
    id: string; account_id: string; debit: number | null; credit: number | null; description: string | null;
    chart_of_accounts: { code: string; name_ar: string } | null;
  }[];
};
const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function OmarQuickEntriesRegister({ expenses, onPreview }: {
  expenses: Account[]; onPreview: (entry: JournalVoucherEntry) => void;
}) {
  const { user, currentOrganizationId } = useAuth();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Entry | null>(null);
  const [editDate, setEditDate] = useState("");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [expenseId, setExpenseId] = useState("");
  const [busy, setBusy] = useState(false);
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const [attachFor, setAttachFor] = useState<Entry | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  useEffect(() => {
    const ids = entries.map(e => e.id);
    if (!ids.length) return;
    (async () => {
      const next: Record<string, number> = {};
      for (let i = 0; i < ids.length; i += 150) {
        const { data } = await supabase.from("journal_entry_attachments").select("journal_entry_id").in("journal_entry_id", ids.slice(i, i + 150));
        (data ?? []).forEach(r => { next[r.journal_entry_id] = (next[r.journal_entry_id] ?? 0) + 1; });
      }
      setCounts(next);
    })();
  }, [entries]);

  useEffect(() => {
    let active = true;
    setEntries([]);
    if (!user || !currentOrganizationId) { setLoading(false); return; }
    setLoading(true); setError("");
    fetchAllJournalPages<Entry>((start, end) => supabase.from("journal_entries")
      .select("id, entry_number, universal_serial, date, description, journal_entry_lines(id, account_id, debit, credit, description, chart_of_accounts(code, name_ar))")
      .eq("reference", OMAR_QUICK_REFERENCE).eq("organization_id", currentOrganizationId)
      .order("date", { ascending: false }).order("created_at", { ascending: false }).order("id")
      .range(start, end), 200)
      .then(rows => { if (active) setEntries(rows); })
      .catch(() => { if (active) setError("تعذر تحميل القيود، حاول مرة أخرى"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.id, currentOrganizationId, revision]);

  const filtered = entries.filter(entry => isJournalDateInRange(entry.date, from, to) &&
    [entry.entry_number, entry.universal_serial, entry.description, ...entry.journal_entry_lines.map(l => l.chart_of_accounts?.name_ar)]
      .some(value => value?.includes(search.trim())));
  const pages = Math.max(1, Math.ceil(filtered.length / 20));
  const safePage = Math.min(page, pages);
  const shown = filtered.slice((safePage - 1) * 20, safePage * 20);

  const preview = (entry: Entry) => onPreview({
    entryNumber: entry.entry_number, universalSerial: entry.universal_serial, date: entry.date, description: entry.description,
    lines: entry.journal_entry_lines.map(l => ({ accountCode: l.chart_of_accounts?.code ?? "", accountName: l.chart_of_accounts?.name_ar ?? "",
      description: l.description ?? "", debit: l.debit ?? 0, credit: l.credit ?? 0 })),
    totalDebit: entry.journal_entry_lines.reduce((sum, l) => sum + (l.debit ?? 0), 0),
    totalCredit: entry.journal_entry_lines.reduce((sum, l) => sum + (l.credit ?? 0), 0),
  });

  const startEdit = (entry: Entry) => {
    setEditing(entry); setEditDate(entry.date); setDescription(entry.description ?? "");
    setAmount(String(entry.journal_entry_lines.reduce((sum, l) => sum + (l.debit ?? 0), 0)));
    const debit = entry.journal_entry_lines.find(l => (l.debit ?? 0) > 0 && l.chart_of_accounts?.code.startsWith("5"));
    setExpenseId(debit?.account_id ?? "");
  };
  const save = async () => {
    if (!editing || busy) return;
    const parsed = parseQuickEntryAmount(amount);
    if (parsed === null || !editDate) { toast.error("أدخل مبلغًا أكبر من صفر وتاريخًا صحيحًا"); return; }
    setBusy(true);
    try {
      const { error } = await supabase.rpc("update_omar_quick_entry", {
        p_entry_id: editing.id, p_date: editDate, p_description: description.trim(), p_amount: parsed,
        ...(expenseId ? { p_expense_id: expenseId } : {}),
      });
      if (error) throw error;
      setEditing(null); setRevision(n => n + 1); toast.success("تم حفظ تعديل القيد");
    } catch (e) { toast.error(e instanceof Error ? e.message : "تعذر حفظ تعديل القيد"); }
    finally { setBusy(false); }
  };
  const remove = (entry: Entry) => requestDelete(async () => {
    if (!currentOrganizationId) return;
    setBusy(true);
    try {
      const { data, error } = await supabase.from("journal_entries").delete().eq("id", entry.id)
        .eq("reference", OMAR_QUICK_REFERENCE).eq("organization_id", currentOrganizationId).select("id").single();
      if (error || !data) throw error ?? new Error("تعذر حذف القيد");
      setRevision(n => n + 1); toast.success("تم حذف القيد");
    } catch { toast.error("تعذر حذف القيد"); }
    finally { setBusy(false); }
  }, { title: `حذف القيد ${entry.universal_serial || entry.entry_number}`, description: "سيتم حذف هذا القيد وحده وسطور حساباته المرتبطة به، ولا يمكن التراجع عن الحذف." });

  return <section className="space-y-4" dir="rtl">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">القيود المسجلة <span className="text-muted-foreground">({filtered.length})</span></h2>
      <Button variant="outline" size="icon" title="تحديث السجل" aria-label="تحديث السجل" disabled={loading || busy} onClick={() => setRevision(n => n + 1)}><RefreshCw className="h-4 w-4" /></Button>
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <div><Label htmlFor="omar-register-search">بحث</Label><Input id="omar-register-search" placeholder="رقم القيد أو البيان أو الحساب" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
      <div><Label htmlFor="omar-register-from">من تاريخ</Label><Input id="omar-register-from" type="date" value={from} onChange={e => { setFrom(e.target.value); setPage(1); }} /></div>
      <div><Label htmlFor="omar-register-to">إلى تاريخ</Label><Input id="omar-register-to" type="date" value={to} onChange={e => { setTo(e.target.value); setPage(1); }} /></div>
    </div>
    {loading ? <div className="flex justify-center py-12"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>
      : error ? <p role="alert" className="py-8 text-center text-destructive">{error}</p>
      : <>
        <div className="overflow-x-auto border rounded-md">
          <table className="w-full text-right text-sm">
            <thead className="bg-muted"><tr>{["القيد", "التاريخ", "البيان والحسابات", "المبلغ", "الإجراءات"].map(label => <th key={label} className="p-3 font-semibold">{label}</th>)}</tr></thead>
            <tbody>{shown.map(entry => <tr key={entry.id} className="border-t align-top" data-testid="omar-register-entry">
              <td className="p-3"><div className="font-mono font-bold whitespace-nowrap">{entry.universal_serial || entry.entry_number}</div><div className="text-xs text-muted-foreground font-mono">{entry.entry_number}</div></td>
              <td className="p-3 whitespace-nowrap">{entry.date}</td>
              <td className="p-3 min-w-48"><p className="font-semibold whitespace-pre-wrap break-words">{entry.description || "—"}</p><div className="mt-2 space-y-1 text-xs text-muted-foreground">{entry.journal_entry_lines.map(l => <div key={l.id}>{(l.debit ?? 0) > 0 ? "مدين" : "دائن"}: {l.chart_of_accounts?.code} — {l.chart_of_accounts?.name_ar}</div>)}</div></td>
              <td className="p-3 font-semibold tabular-nums whitespace-nowrap">{money(entry.journal_entry_lines.reduce((sum, l) => sum + (l.debit ?? 0), 0))}</td>
              <td className="p-3"><div className="flex gap-1">
                <Button variant="ghost" size="icon" title="معاينة القيد" aria-label="معاينة القيد" onClick={() => preview(entry)}><Eye className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" title="المرفقات" aria-label="مرفقات القيد" className="relative" onClick={() => setAttachFor(entry)}><Paperclip className="h-4 w-4" />{counts[entry.id] ? <span className="absolute -top-1 -left-1 min-w-4 h-4 rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground">{counts[entry.id]}</span> : null}</Button>
                <Button variant="ghost" size="icon" title="تعديل القيد" aria-label="تعديل القيد" disabled={busy} onClick={() => startEdit(entry)}><Pencil className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" title="حذف القيد" aria-label="حذف القيد" className="text-destructive" disabled={busy} onClick={() => remove(entry)}><Trash2 className="h-4 w-4" /></Button>
              </div></td>
            </tr>)}</tbody>
          </table>
          {!shown.length && <p className="py-12 text-center text-muted-foreground">لا توجد قيود</p>}
        </div>
        <div className="flex items-center justify-center gap-3"><Button variant="outline" disabled={safePage === 1} onClick={() => setPage(safePage - 1)}>السابق</Button><span className="text-sm">{safePage} / {pages}</span><Button variant="outline" disabled={safePage === pages} onClick={() => setPage(safePage + 1)}>التالي</Button></div>
      </>}
    <Dialog open={!!editing} onOpenChange={open => { if (!open && !busy) setEditing(null); }}>
      <DialogContent dir="rtl" className="max-w-lg">
        <DialogHeader><DialogTitle>تعديل القيد {editing?.universal_serial || editing?.entry_number}</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label htmlFor="omar-edit-date">التاريخ</Label><Input id="omar-edit-date" type="date" value={editDate} disabled={busy} onChange={e => setEditDate(e.target.value)} /></div>
          <div><Label htmlFor="omar-edit-amount">المبلغ</Label><Input id="omar-edit-amount" type="text" inputMode="decimal" value={amount} disabled={busy} onChange={e => setAmount(e.target.value)} /></div>
          {expenseId && <div><Label>حساب المصروف</Label><Select value={expenseId} onValueChange={setExpenseId} disabled={busy}><SelectTrigger aria-label="حساب المصروف"><SelectValue /></SelectTrigger><SelectContent>{expenses.map(a => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name_ar}</SelectItem>)}</SelectContent></Select></div>}
          <div><Label htmlFor="omar-edit-description">البيان</Label><Textarea id="omar-edit-description" value={description} disabled={busy} onChange={e => setDescription(e.target.value)} rows={3} /></div>
          <div className="flex gap-2"><Button disabled={busy} onClick={save}>{busy ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}حفظ التعديل</Button><Button variant="outline" disabled={busy} onClick={() => setEditing(null)}>إلغاء</Button></div>
        </div>
      </DialogContent>
    </Dialog>
    <DeleteDialog />
    <EntryAttachmentsDialog entryId={attachFor?.id ?? null} entryLabel={attachFor?.universal_serial || attachFor?.entry_number || ""} onClose={() => setAttachFor(null)} onCountChange={(id, n) => setCounts(c => ({ ...c, [id]: n }))} />
  </section>;
}