import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowRight, Building2, Pencil, Plus, Save, X } from "lucide-react";
import { usePermissions } from "@/contexts/PermissionsContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { useIndependentAccounting } from "@/hooks/useIndependentAccounting";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { ACCOUNTING_WORKSPACES, WORKSPACE_SCREENS, ACCOUNT_TYPES, emptyWorkspaceLine, validateWorkspaceJournal, workspaceAmountCents, workspaceLedger, type WorkspaceLineDraft } from "@/lib/independentAccounting";
import { workspaceScreenIcons } from "@/components/dashboard/IndependentAccountingShortcuts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";

const money = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const blankAccount = { code: "", name: "", account_type: "asset", parent_id: "none" };
const errorMessage = (error: unknown) => (error as { message?: string })?.message || "تعذر حفظ البيانات";

export default function IndependentAccounting() {
  const { workspaceKey, screen = "accounts" } = useParams();
  const workspace = ACCOUNTING_WORKSPACES.find(w => w.key === workspaceKey);
  if (!workspace || !WORKSPACE_SCREENS.some(s => s.key === screen)) return <div className="p-10 text-center">القسم غير موجود</div>;
  return <WorkspaceScreen key={`${workspace.key}/${screen}`} workspaceKey={workspace.key} name={workspace.name} screen={screen} />;
}

function WorkspaceScreen({ workspaceKey, name, screen }: { workspaceKey: string; name: string; screen: string }) {
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const { currentOrganizationId } = useAuth();
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const from = params.get("from") || "", to = params.get("to") || "";
  const selectedAccount = params.get("account") || "none";
  const setFilter = (key: string, value: string) => setParams(previous => { const next = new URLSearchParams(previous); value && value !== "none" ? next.set(key, value) : next.delete(key); return next; });
  const allowed = !permissionsLoading && hasPermission("accounting", "view");
  const data = useIndependentAccounting(workspaceKey, screen, from, to, allowed);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const accounts = data.accounts.data || [], journals = data.journals.data || [], lines = data.lines.data || [];
  const workspaceId = data.workspace.data?.id;
  const leafAccounts = accounts.filter(a => !accounts.some(child => child.parent_id === a.id));
  const [accountDraft, setAccountDraft] = useState(blankAccount);
  const [editingAccount, setEditingAccount] = useState<string | null>(null);
  const [journalOpen, setJournalOpen] = useState(false);
  const [editingJournal, setEditingJournal] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toLocaleDateString("en-CA"));
  const [description, setDescription] = useState("");
  const [draftLines, setDraftLines] = useState<WorkspaceLineDraft[]>([emptyWorkspaceLine(), emptyWorkspaceLine()]);
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["independent-accounting"] });
  const accountSave = useMutation({
    mutationFn: async () => {
      if (!workspaceId) throw new Error("لم يتم تحديد القسم");
      const code = accountDraft.code.trim(), accountName = accountDraft.name.trim();
      if (!code || code.length > 30 || !accountName || accountName.length > 150) throw new Error("أدخل رقم الحساب واسمه ضمن الحدود المسموحة");
      const result = editingAccount
        ? await supabase.from("workspace_accounts").update({ code, name: accountName }).eq("id", editingAccount).eq("workspace_id", workspaceId).select("id").single()
        : await supabase.from("workspace_accounts").insert({ workspace_id: workspaceId, code, name: accountName, account_type: accountDraft.account_type, parent_id: accountDraft.parent_id === "none" ? null : accountDraft.parent_id }).select("id").single();
      if (result.error) throw result.error;
    },
    onSuccess: async () => { setAccountDraft(blankAccount); setEditingAccount(null); await invalidate(); toast({ title: "تم حفظ الحساب" }); },
    onError: e => toast({ title: "لم يتم الحفظ", description: errorMessage(e), variant: "destructive" }),
  });
  const journalSave = useMutation({
    mutationFn: async () => {
      if (!workspaceId) throw new Error("لم يتم تحديد القسم");
      if (!date || !description.trim()) throw new Error("أدخل تاريخ القيد وبيانه");
      const validation = validateWorkspaceJournal(draftLines, leafAccounts.map(a => a.id));
      if (validation) throw new Error(validation);
      const { error } = await supabase.rpc("save_workspace_journal", {
        p_workspace: workspaceId, p_date: date, p_description: description.trim(), p_journal: editingJournal,
        p_lines: draftLines.map(line => ({ ...line, debit: workspaceAmountCents(line.debit)! / 100, credit: workspaceAmountCents(line.credit)! / 100 })),
      });
      if (error) throw error;
    },
    onSuccess: async () => { setJournalOpen(false); setEditingJournal(null); setDescription(""); setDraftLines([emptyWorkspaceLine(), emptyWorkspaceLine()]); await invalidate(); toast({ title: "تم حفظ القيد المتوازن" }); },
    onError: e => toast({ title: "لم يتم الحفظ", description: errorMessage(e), variant: "destructive" }),
  });
  const title = WORKSPACE_SCREENS.find(s => s.key === screen)!.title;
  const queries = [data.workspace, data.accounts, ...(screen === "journals" || screen === "ledger" ? [data.journals, data.lines] : []), ...(screen === "trial-balance" ? [data.balance] : [])];
  const failed = queries.some(q => q.isError), fetching = queries.some(q => q.isLoading);
  const accountLabel = (id: string) => { const account = accounts.find(a => a.id === id); return account ? `${account.code} — ${account.name}` : ""; };
  const movements = lines.filter(l => l.account_id === selectedAccount).flatMap(l => {
    const journal = journals.find(j => j.id === l.journal_id);
    return journal ? [{ id: l.id, date: journal.date, entry_number: journal.entry_number, description: l.description || journal.description, debit: Number(l.debit), credit: Number(l.credit) }] : [];
  });
  const ledger = workspaceLedger(movements, from, to);
  const rows = data.balance.data || [];
  const dateInvalid = !!from && !!to && from > to;
  const totalDebit = rows.reduce((sum, r) => sum + Number(r.debit), 0), totalCredit = rows.reduce((sum, r) => sum + Number(r.credit), 0);
  const renderAmount = (value: number) => <span dir="ltr">{money(value)}</span>;
  const reportFilters = <div className="flex flex-wrap items-end gap-4">
    <div><Label htmlFor="workspace-from">من تاريخ</Label><Input id="workspace-from" type="date" value={from} onChange={e => setFilter("from", e.target.value)} /></div>
    <div><Label htmlFor="workspace-to">إلى تاريخ</Label><Input id="workspace-to" type="date" value={to} onChange={e => setFilter("to", e.target.value)} /></div>
    <Button variant="outline" onClick={() => setParams(previous => { const next = new URLSearchParams(previous); next.delete("from"); next.delete("to"); return next; })}>كل التواريخ</Button>
  </div>;
  if (permissionsLoading || !currentOrganizationId) return <div className="p-10 text-center">جاري تحديد الشركة والصلاحيات...</div>;
  if (!allowed) return <div className="p-10 text-center">لا تملك صلاحية عرض هذا القسم</div>;
  return <main className="container mx-auto max-w-7xl space-y-6 px-4 py-8" dir="rtl">
    <header className="flex flex-wrap items-center gap-3">
      <Button asChild size="icon" variant="outline"><Link to={`/?tab=${workspaceKey}`} aria-label={`العودة إلى ${name}`}><ArrowRight /></Link></Button>
      <Building2 className="h-9 w-9 text-primary" /><div><p className="text-sm text-muted-foreground">{t(name)} — محاسبة مستقلة</p><h1 className="text-2xl font-bold">{t(title)}</h1></div>
    </header>
    <nav aria-label="شاشات القسم المحاسبي" className="grid grid-cols-2 gap-3 md:grid-cols-4">
      {WORKSPACE_SCREENS.map(s => { const Icon = workspaceScreenIcons[s.key]; return <Button asChild key={s.key} variant={screen === s.key ? "default" : "outline"} className="h-auto min-h-16 gap-2 whitespace-normal"><Link to={`/independent-accounting/${workspaceKey}/${s.key}`} aria-current={screen === s.key ? "page" : undefined}><Icon className="h-5 w-5 shrink-0" />{t(s.title)}</Link></Button>; })}
    </nav>
    {failed ? <Card><CardContent className="space-y-4 p-8 text-center"><p>تعذر تحميل بيانات القسم</p><Button onClick={() => queries.forEach(q => void q.refetch())}>إعادة المحاولة</Button></CardContent></Card>
      : fetching ? <p className="p-10 text-center">جاري تحميل بيانات القسم...</p>
      : !workspaceId ? <p className="p-10 text-center">هذا القسم غير متاح لهذه الشركة</p>
      : <>
        {screen === "accounts" && <>
          {hasPermission("accounting", editingAccount ? "edit" : "create") && <Card><CardContent className="p-6">
            <form className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" onSubmit={e => { e.preventDefault(); accountSave.mutate(); }}>
              <div><Label htmlFor="workspace-account-code">رقم الحساب</Label><Input id="workspace-account-code" value={accountDraft.code} maxLength={30} onChange={e => setAccountDraft({ ...accountDraft, code: e.target.value })} required /></div>
              <div><Label htmlFor="workspace-account-name">اسم الحساب</Label><Input id="workspace-account-name" value={accountDraft.name} maxLength={150} onChange={e => setAccountDraft({ ...accountDraft, name: e.target.value })} required /></div>
              <div><Label>نوع الحساب</Label><Select value={accountDraft.account_type} disabled={!!editingAccount} onValueChange={value => setAccountDraft({ ...accountDraft, account_type: value, parent_id: "none" })}><SelectTrigger aria-label="نوع الحساب"><SelectValue /></SelectTrigger><SelectContent>{ACCOUNT_TYPES.map(type => <SelectItem key={type.key} value={type.key}>{type.name}</SelectItem>)}</SelectContent></Select></div>
              <div><Label>الحساب الأب</Label><Select value={accountDraft.parent_id} disabled={!!editingAccount} onValueChange={value => setAccountDraft({ ...accountDraft, parent_id: value })}><SelectTrigger aria-label="الحساب الأب"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">حساب رئيسي</SelectItem>{accounts.filter(a => a.account_type === accountDraft.account_type).map(a => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}</SelectContent></Select></div>
              <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><Button disabled={accountSave.isPending}><Save className="ml-2 h-4 w-4" />{editingAccount ? "حفظ تعديل الحساب" : "إضافة حساب"}</Button>{editingAccount && <Button type="button" variant="outline" onClick={() => { setEditingAccount(null); setAccountDraft(blankAccount); }}>إلغاء التعديل</Button>}</div>
            </form>
          </CardContent></Card>}
          <Card><CardContent className="overflow-x-auto p-4"><Table><TableHeader><TableRow>{["رقم الحساب", "اسم الحساب", "نوع الحساب", "الحساب الأب", "إجراءات"].map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}</TableRow></TableHeader><TableBody>
            {accounts.map(a => <TableRow key={a.id}><TableCell dir="ltr">{a.code}</TableCell><TableCell className="font-semibold">{a.parent_id && <span className="ml-2 text-muted-foreground">↳</span>}{a.name}</TableCell><TableCell>{ACCOUNT_TYPES.find(type => type.key === a.account_type)?.name}</TableCell><TableCell>{a.parent_id ? accountLabel(a.parent_id) : "حساب رئيسي"}</TableCell><TableCell>{hasPermission("accounting", "edit") && <Button variant="ghost" size="icon" aria-label={`تعديل ${a.name}`} onClick={() => { setEditingAccount(a.id); setAccountDraft({ code: a.code, name: a.name, account_type: a.account_type, parent_id: a.parent_id || "none" }); }}><Pencil className="h-4 w-4" /></Button>}</TableCell></TableRow>)}
          </TableBody></Table>{!accounts.length && <p className="p-8 text-center text-muted-foreground">لا توجد حسابات في هذا القسم. أضف أول حساب لبدء العمل.</p>}</CardContent></Card>
        </>}
        {screen === "journals" && <>
          <div className="flex flex-wrap items-end justify-between gap-4">{reportFilters}{hasPermission("accounting", "create") && <Button disabled={!leafAccounts.length || journalSave.isPending} onClick={() => { setEditingJournal(null); setJournalOpen(true); setDescription(""); setDate(new Date().toLocaleDateString("en-CA")); setDraftLines([emptyWorkspaceLine(), emptyWorkspaceLine()]); }}><Plus className="ml-2 h-4 w-4" />قيد جديد</Button>}</div>
          {!accounts.length && <p className="text-muted-foreground">أضف الحسابات في شجرة الحسابات قبل تسجيل قيد.</p>}
          {journalOpen && <Card><CardContent className="space-y-5 p-6"><h2 className="text-lg font-bold">{editingJournal ? "تعديل القيد" : "تسجيل قيد جديد"}</h2><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="workspace-journal-date">تاريخ القيد</Label><Input id="workspace-journal-date" type="date" value={date} onChange={e => setDate(e.target.value)} /></div><div><Label htmlFor="workspace-journal-description">بيان القيد</Label><Input id="workspace-journal-description" maxLength={500} value={description} onChange={e => setDescription(e.target.value)} /></div></div>
            {draftLines.map((line, index) => <div key={index} className="grid gap-3 rounded-lg border p-3 md:grid-cols-[2fr_1fr_1fr_2fr_auto]">
              <Select value={line.account_id || "none"} onValueChange={value => setDraftLines(previous => previous.map((l, i) => i === index ? { ...l, account_id: value === "none" ? "" : value } : l))}><SelectTrigger aria-label={`حساب السطر ${index + 1}`}><SelectValue placeholder="اختر الحساب" /></SelectTrigger><SelectContent><SelectItem value="none">اختر الحساب</SelectItem>{leafAccounts.map(a => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}</SelectContent></Select>
              {(["debit", "credit", "description"] as const).map(field => <Input key={field} aria-label={`${field === "debit" ? "مدين" : field === "credit" ? "دائن" : "بيان"} السطر ${index + 1}`} type="text" inputMode={field === "description" ? "text" : "decimal"} placeholder={field === "debit" ? "مدين" : field === "credit" ? "دائن" : "بيان السطر"} maxLength={field === "description" ? 500 : 18} value={line[field]} onChange={e => setDraftLines(previous => previous.map((l, i) => i === index ? { ...l, [field]: e.target.value } : l))} />)}
              <Button variant="ghost" size="icon" disabled={draftLines.length <= 2} aria-label={`إزالة السطر ${index + 1}`} onClick={() => setDraftLines(previous => previous.filter((_, i) => i !== index))}><X className="h-4 w-4" /></Button>
            </div>)}
            <div className="flex flex-wrap gap-3"><Button variant="outline" disabled={draftLines.length >= 100 || journalSave.isPending} onClick={() => setDraftLines(previous => [...previous, emptyWorkspaceLine()])}>إضافة سطر</Button><Button disabled={journalSave.isPending} onClick={() => journalSave.mutate()}><Save className="ml-2 h-4 w-4" />حفظ القيد</Button><Button variant="outline" disabled={journalSave.isPending} onClick={() => setJournalOpen(false)}>إلغاء</Button></div>
          </CardContent></Card>}
          {dateInvalid ? <p role="alert">تاريخ البداية يجب ألا يتجاوز تاريخ النهاية</p> : <Card><CardContent className="overflow-x-auto p-4"><Table><TableHeader><TableRow>{["رقم القيد", "التاريخ", "البيان", "المدين", "الدائن", "إجراءات"].map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{journals.filter(j => (!from || j.date >= from) && (!to || j.date <= to)).map(j => { const journalLines = lines.filter(l => l.journal_id === j.id); return <TableRow key={j.id}><TableCell dir="ltr">{j.entry_number}</TableCell><TableCell dir="ltr">{j.date}</TableCell><TableCell>{j.description}</TableCell><TableCell>{renderAmount(journalLines.reduce((s, l) => s + Number(l.debit), 0))}</TableCell><TableCell>{renderAmount(journalLines.reduce((s, l) => s + Number(l.credit), 0))}</TableCell><TableCell>{hasPermission("accounting", "edit") && <Button variant="ghost" size="icon" aria-label={`تعديل القيد ${j.entry_number}`} onClick={() => { setEditingJournal(j.id); setDate(j.date); setDescription(j.description); setDraftLines(journalLines.map(l => ({ account_id: l.account_id, debit: String(l.debit), credit: String(l.credit), description: l.description }))); setJournalOpen(true); }}><Pencil className="h-4 w-4" /></Button>}</TableCell></TableRow>; })}</TableBody></Table>{!journals.filter(j => (!from || j.date >= from) && (!to || j.date <= to)).length && <p className="p-8 text-center text-muted-foreground">لا توجد قيود في الفترة المحددة لهذا القسم.</p>}</CardContent></Card>}
        </>}
        {screen === "ledger" && <>
          <Card><CardContent className="space-y-4 p-6"><div className="max-w-md"><Label>الحساب</Label><Select value={selectedAccount} onValueChange={value => setFilter("account", value)}><SelectTrigger aria-label="حساب دفتر الأستاذ"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">اختر الحساب</SelectItem>{accounts.map(a => <SelectItem key={a.id} value={a.id}>{a.code} — {a.name}</SelectItem>)}</SelectContent></Select></div>{reportFilters}</CardContent></Card>
          {dateInvalid ? <p role="alert">تاريخ البداية يجب ألا يتجاوز تاريخ النهاية</p> : selectedAccount === "none" ? <p className="p-8 text-center text-muted-foreground">اختر حسابًا لعرض حركاته من قيود هذا القسم فقط.</p> : <Card><CardContent className="overflow-x-auto p-4"><p className="mb-4 font-semibold">الرصيد الافتتاحي: {renderAmount(ledger.opening)}</p><Table><TableHeader><TableRow>{["التاريخ", "رقم القيد", "البيان", "مدين", "دائن", "الرصيد"].map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{ledger.rows.map(row => <TableRow key={row.id}><TableCell>{row.date}</TableCell><TableCell dir="ltr">{row.entry_number}</TableCell><TableCell>{row.description}</TableCell><TableCell>{renderAmount(row.debit)}</TableCell><TableCell>{renderAmount(row.credit)}</TableCell><TableCell>{renderAmount(row.balance)}</TableCell></TableRow>)}</TableBody></Table>{!ledger.rows.length && <p className="p-8 text-center text-muted-foreground">لا توجد حركات لهذا الحساب في الفترة المحددة.</p>}<p className="mt-4 font-semibold">الرصيد الختامي: {renderAmount(ledger.closing)}</p></CardContent></Card>}
        </>}
        {screen === "trial-balance" && <>
          {reportFilters}
          {dateInvalid ? <p role="alert">تاريخ البداية يجب ألا يتجاوز تاريخ النهاية</p> : <Card><CardContent className="overflow-x-auto p-4"><Table><TableHeader><TableRow>{["رقم الحساب", "اسم الحساب", "افتتاحي", "حركة مدين", "حركة دائن", "رصيد مدين", "رصيد دائن"].map(label => <TableHead key={label} className="text-right">{label}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map(row => <TableRow key={row.account_id}><TableCell dir="ltr">{row.code}</TableCell><TableCell>{row.name}</TableCell><TableCell>{renderAmount(Number(row.opening))}</TableCell><TableCell>{renderAmount(Number(row.debit))}</TableCell><TableCell>{renderAmount(Number(row.credit))}</TableCell><TableCell>{renderAmount(Math.max(Number(row.closing), 0))}</TableCell><TableCell>{renderAmount(Math.max(-Number(row.closing), 0))}</TableCell></TableRow>)}{rows.length > 0 && <TableRow className="font-bold"><TableCell colSpan={3}>الإجمالي</TableCell><TableCell>{renderAmount(totalDebit)}</TableCell><TableCell>{renderAmount(totalCredit)}</TableCell><TableCell>{renderAmount(rows.reduce((s, r) => s + Math.max(Number(r.closing), 0), 0))}</TableCell><TableCell>{renderAmount(rows.reduce((s, r) => s + Math.max(-Number(r.closing), 0), 0))}</TableCell></TableRow>}</TableBody></Table>{!rows.length && <p className="p-8 text-center text-muted-foreground">لا توجد حسابات أو أرصدة في هذا القسم.</p>}</CardContent></Card>}
        </>}
      </>}
  </main>;
}