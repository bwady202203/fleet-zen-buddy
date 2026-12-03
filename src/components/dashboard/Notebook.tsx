import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarClock, Eye, Loader2, Mic, MicOff, NotebookPen, Pencil, Plus, Printer, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { reminderSchema, normalizeTableRows, sumTableRows, parseCellNumber, TABLE_MAX_ROWS, TABLE_ROW_COUNT, type NotebookTableRow } from "@/lib/personalReminders";
import { Table2 } from "lucide-react";
import { ReminderPreviewDocument, ReminderPreviewFrame, ReminderPreviewPrintPortal } from "./NotebookPreview";

type Reminder = Tables<"personal_reminders">;
type ReminderForm = { title: string; details: string; remindAt: string; kind: "note" | "table"; rows: NotebookTableRow[] };
const emptyForm: ReminderForm = { title: "", details: "", remindAt: "", kind: "note", rows: normalizeTableRows([]) };
const fmt = (n: number) => n.toLocaleString("ar-SA", { maximumFractionDigits: 2 });

function TableEditor({ rows, onChange, idPrefix }: { rows: NotebookTableRow[]; onChange: (rows: NotebookTableRow[]) => void; idPrefix: string }) {
  const set = (i: number, key: keyof NotebookTableRow, v: string) => onChange(rows.map((row, j) => (j === i ? { ...row, [key]: v.slice(0, 200) } : row)));
  return (
    <div className="nb-table-wrap">
      <table className="nb-table">
        <thead><tr><th className="w-10">#</th><th>البيان</th><th className="w-40">القيمة</th><th className="w-10" /></tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td className="nb-table-index">{i + 1}</td>
              <td><Input id={`${idPrefix}-label-${i}`} aria-label={`بيان الصف ${i + 1}`} placeholder="اكتب نصًا" value={row.label} onChange={e => set(i, "label", e.target.value)} /></td>
              <td><Input id={`${idPrefix}-value-${i}`} aria-label={`قيمة الصف ${i + 1}`} inputMode="decimal" placeholder="رقم أو نص" className={parseCellNumber(row.value) !== null ? "font-bold tabular-nums" : ""} value={row.value} onChange={e => set(i, "value", e.target.value)} /></td>
              <td>{rows.length > TABLE_ROW_COUNT && <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`حذف الصف ${i + 1}`} onClick={() => onChange(rows.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td colSpan={2}>الإجمالي</td><td data-testid="nb-table-total">{fmt(sumTableRows(rows))}</td><td /></tr></tfoot>
      </table>
      {rows.length < TABLE_MAX_ROWS && <Button type="button" variant="outline" size="sm" className="mt-2 gap-1" onClick={() => onChange([...rows, { label: "", value: "" }])}><Plus className="h-4 w-4" />إضافة سطر</Button>}
    </div>
  );
}

export function TableSummary({ rows }: { rows: NotebookTableRow[] }) {
  return (
    <div className="nb-table-wrap">
      <table className="nb-table nb-table-compact">
        <tbody>{rows.map((row, i) => <tr key={i}><td>{row.label || "—"}</td><td className="tabular-nums">{row.value || "—"}</td></tr>)}</tbody>
        <tfoot><tr><td>الإجمالي</td><td>{fmt(sumTableRows(rows))}</td></tr></tfoot>
      </table>
    </div>
  );
}

function localDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function ReminderEditor({
  idPrefix, form, onChange, error, pending, submitLabel,
  onSubmit, onCancel, onDelete,
}: {
  idPrefix: string;
  form: ReminderForm;
  onChange: (next: ReminderForm) => void;
  error: string;
  pending: boolean;
  submitLabel: string;
  onSubmit: () => void;
  onCancel: () => void;
  onDelete?: () => void;
}) {
  const [voiceTarget, setVoiceTarget] = useState<"title" | "details" | null>(null);
  const speech = useSpeechToText(text => {
    if (voiceTarget === "title") {
      onChange({ ...form, title: `${form.title ? `${form.title.trimEnd()} ` : ""}${text}`.slice(0, 200) });
    } else if (voiceTarget === "details") {
      onChange({ ...form, details: `${form.details ? `${form.details.trimEnd()} ` : ""}${text}`.slice(0, 5000) });
    }
  });

  function toggleVoice(target: "title" | "details") {
    if (speech.listening && voiceTarget === target) { speech.stop(); setVoiceTarget(null); return; }
    speech.stop();
    setVoiceTarget(target);
    speech.start();
  }

  function voiceLabel(target: "title" | "details") {
    return speech.listening && voiceTarget === target ? "إيقاف التسجيل" : "تحدث للكتابة";
  }

  return (
    <form
      className="flex min-h-56 flex-col gap-4 p-5"
      onClick={event => event.stopPropagation()}
      onKeyDown={event => event.stopPropagation()}
      onSubmit={event => {
        event.preventDefault();
        event.stopPropagation();
        onSubmit();
      }}
    >
      <div className="flex items-start gap-3">
        <div className="reminder-symbol shrink-0 rounded-md p-2">{form.kind === "table" ? <Table2 className="h-5 w-5" /> : <Bell className="h-5 w-5" />}</div>
        <Input
          id={`${idPrefix}-title`}
          autoFocus
          maxLength={200}
          placeholder="عنوان التذكير"
          className="h-auto min-w-0 flex-1 py-2 font-bold"
          value={form.title}
          onChange={event => onChange({ ...form, title: event.target.value })}
        />
        {speech.supported && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-10 w-10 shrink-0"
            title={voiceLabel("title")}
            aria-label={voiceLabel("title")}
            disabled={pending}
            onClick={() => toggleVoice("title")}
          >
            {speech.listening && voiceTarget === "title" ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </Button>
        )}
      </div>
      {form.kind === "table" ? <TableEditor idPrefix={idPrefix} rows={form.rows} onChange={rows => onChange({ ...form, rows })} /> : (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted-foreground">تفاصيل التذكير</span>
          {speech.supported && (
            <Button type="button" variant="outline" size="sm" className="h-7 gap-1.5 px-2 text-xs" disabled={pending} onClick={() => toggleVoice("details")}>
              {speech.listening && voiceTarget === "details"
                ? <><MicOff className="h-3.5 w-3.5" />إيقاف التسجيل</>
                : <><Mic className="h-3.5 w-3.5" />تحدث للكتابة</>}
            </Button>
          )}
        </div>
        <Textarea
          id={`${idPrefix}-details`}
          rows={6}
          maxLength={5000}
          placeholder="تفاصيل التذكير"
          className="min-w-0 leading-7"
          value={form.details}
          onChange={event => onChange({ ...form, details: event.target.value })}
        />
        {speech.listening && voiceTarget === "details" && (
          <p className="text-xs text-destructive animate-pulse">جارٍ الاستماع… تحدث الآن</p>
        )}
      </div>
      )}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-border pt-3">
        <div className="min-w-0 space-y-1">
          <Label htmlFor={`${idPrefix}-date`} className="text-xs text-muted-foreground">موعد التذكير (اختياري)</Label>
          <Input
            id={`${idPrefix}-date`}
            type="datetime-local"
            dir="ltr"
            className="min-w-0"
            value={form.remindAt}
            onChange={event => onChange({ ...form, remindAt: event.target.value })}
          />
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button type="submit" disabled={pending} className="gap-2">
            {pending && <Loader2 className="h-4 w-4 animate-spin" />}{submitLabel}
          </Button>
          <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>إغلاق</Button>
          {onDelete && (
            <Button type="button" variant="ghost" className="text-destructive" title="حذف التذكير" disabled={pending} onClick={onDelete}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </form>
  );
}

export default function Notebook() {
  const { user, currentOrganizationId } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey = ["personal-reminders", currentOrganizationId, user?.id];
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [deleting, setDeleting] = useState<Reminder | null>(null);
  const [form, setForm] = useState<ReminderForm>(emptyForm);
  const [formError, setFormError] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [printing, setPrinting] = useState<Reminder | null>(null);

  const reminders = useQuery({
    queryKey,
    enabled: Boolean(user && currentOrganizationId),
    queryFn: async () => {
      if (!user || !currentOrganizationId) return [];
      const result: Reminder[] = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await supabase.from("personal_reminders").select("*")
          .eq("organization_id", currentOrganizationId).eq("user_id", user.id)
          .order("created_at", { ascending: false }).order("id").range(offset, offset + 499);
        if (error) throw error;
        result.push(...data);
        if (data.length < 500) break;
      }
      return result;
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      if (!user || !currentOrganizationId) throw new Error("لم يتم تحديد الشركة");
      const values = reminderSchema.parse(form);
      const payload = { title: values.title, details: values.details,
        remind_at: values.remindAt ? new Date(values.remindAt).toISOString() : null,
        kind: form.kind, table_rows: form.kind === "table" ? normalizeTableRows(form.rows) : [] };
      const request = composing
        ? supabase.from("personal_reminders").insert({ ...payload, user_id: user.id, organization_id: currentOrganizationId })
        : supabase.from("personal_reminders").update(payload).eq("id", expandedId ?? "").eq("user_id", user.id).eq("organization_id", currentOrganizationId);
      const { error } = await request.select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => {
      const wasNew = composing;
      setComposing(false);
      setExpandedId(null);
      setPreviewId(null);
      setForm(emptyForm);
      setFormError("");
      await queryClient.invalidateQueries({ queryKey });
      toast({ title: wasNew ? "تم إضافة التذكير" : "تم تعديل التذكير" });
    },
    onError: () => setFormError("تعذر حفظ التذكير، حاول مرة أخرى"),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      if (!user || !currentOrganizationId) throw new Error("لم يتم تحديد الشركة");
      const { error } = await supabase.from("personal_reminders").delete().eq("id", id)
        .eq("user_id", user.id).eq("organization_id", currentOrganizationId).select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => {
      setExpandedId(null);
      setPreviewId(null);
      await queryClient.invalidateQueries({ queryKey });
      toast({ title: "تم حذف التذكير" });
    },
    onError: () => toast({ title: "تعذر حذف التذكير", variant: "destructive" }),
  });

  function openCard(reminder: Reminder) {
    setComposing(false);
    setPreviewId(null);
    setExpandedId(reminder.id);
    setForm({ title: reminder.title, details: reminder.details, remindAt: localDateTime(reminder.remind_at),
      kind: reminder.kind === "table" ? "table" : "note", rows: normalizeTableRows(reminder.table_rows) });
    setFormError("");
  }

  function closeCard() {
    setExpandedId(null);
    setForm(emptyForm);
    setFormError("");
  }

  function startCompose(kind: "note" | "table" = "note") {
    setExpandedId(null);
    setPreviewId(null);
    setComposing(true);
    setForm({ ...emptyForm, kind, rows: normalizeTableRows([]) });
    setFormError("");
  }

  function closeCompose() {
    setComposing(false);
    setForm(emptyForm);
    setFormError("");
  }

  function openPreview(reminder: Reminder) {
    setComposing(false);
    setExpandedId(null);
    setPreviewId(reminder.id);
  }

  useEffect(() => {
    if (!printing) return;
    const finish = () => setPrinting(null);
    window.addEventListener("afterprint", finish);
    const timer = window.setTimeout(() => { window.print(); setPrinting(null); }, 150);
    return () => { window.clearTimeout(timer); window.removeEventListener("afterprint", finish); };
  }, [printing]);

  function submitForm() {
    const parsed = reminderSchema.safeParse(form);
    if (!parsed.success) { setFormError(parsed.error.issues[0]?.message ?? "راجع البيانات"); return; }
    save.mutate();
  }

  const hasReminders = Boolean(reminders.data?.length);

  return (
    <section className="mx-auto max-w-5xl space-y-6" dir="rtl" aria-label="المفكرة">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <NotebookPen className="h-7 w-7 text-muted-foreground" />
          <h2 className="text-2xl font-bold">المفكرة</h2>
          <span className="text-sm text-muted-foreground">{reminders.data?.length ?? 0} تذكير</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {!composing && (
            <Button variant="outline" onClick={() => startCompose("table")} disabled={!user || !currentOrganizationId} className="gap-2">
              <Table2 className="h-4 w-4" />إضافة جدول
            </Button>
          )}
          <Button onClick={() => (composing ? closeCompose() : startCompose())} disabled={!user || !currentOrganizationId} className="gap-2">
            {composing ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}{composing ? "إلغاء الإضافة" : "إضافة تذكير"}
          </Button>
        </div>
      </div>
      {reminders.isLoading || !currentOrganizationId ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="جاري التحميل" /></div>
      ) : reminders.isError ? (
        <div className="py-8 text-center"><p className="mb-3 text-destructive">تعذر تحميل التذكيرات</p><Button variant="outline" onClick={() => reminders.refetch()}>إعادة المحاولة</Button></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {composing && (
            <Card className="reminder-card min-w-0 sm:col-span-2 lg:col-span-3">
              <CardContent className="p-0">
                <ReminderEditor
                  idPrefix="reminder-new"
                  form={form}
                  onChange={setForm}
                  error={formError}
                  pending={save.isPending}
                  submitLabel={form.kind === "table" ? "حفظ الجدول" : "حفظ التذكير"}
                  onSubmit={submitForm}
                  onCancel={closeCompose}
                />
              </CardContent>
            </Card>
          )}
          {!hasReminders && !composing && (
            <div className="col-span-full flex flex-col items-center gap-4 py-14 text-muted-foreground">
              <NotebookPen className="h-12 w-12" /><p>لا توجد تذكيرات بعد</p>
            </div>
          )}
          {reminders.data?.map(reminder => {
            const expanded = expandedId === reminder.id;
            const previewing = previewId === reminder.id;
            const open = expanded || previewing;
            return (
              <Card
                key={reminder.id}
                dir="rtl"
                className={`reminder-card min-w-0 transition-shadow ${open ? "sm:col-span-2 lg:col-span-3" : "cursor-pointer hover:shadow-md"}`}
                role={open ? undefined : "button"}
                tabIndex={open ? -1 : 0}
                aria-expanded={open}
                title={open ? undefined : "اضغط لعرض التذكير وتحريره"}
                onClick={open ? undefined : () => openCard(reminder)}
                onKeyDown={open ? undefined : event => {
                  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openCard(reminder); }
                }}
              >
                <CardContent className="p-0">
                  {previewing ? (
                    <div className="p-5">
                      <ReminderPreviewFrame>
                        <ReminderPreviewDocument reminder={reminder} />
                      </ReminderPreviewFrame>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-muted-foreground">معاينة قبل الطباعة — صفحة A4 واحدة</span>
                        <div className="flex shrink-0 gap-2">
                          <Button className="gap-2" onClick={() => setPrinting(reminder)}>
                            <Printer className="h-4 w-4" />طباعة
                          </Button>
                          <Button variant="outline" onClick={() => setPreviewId(null)}>إغلاق المعاينة</Button>
                        </div>
                      </div>
                    </div>
                  ) : expanded ? (
                    <ReminderEditor
                      idPrefix={`reminder-${reminder.id}`}
                      form={form}
                      onChange={setForm}
                      error={formError}
                      pending={save.isPending || remove.isPending}
                      submitLabel="حفظ التعديلات"
                      onSubmit={submitForm}
                      onCancel={closeCard}
                      onDelete={() => setDeleting(reminder)}
                    />
                  ) : (
                    <div className="flex min-h-56 flex-col gap-4 p-5">
                      <div className="reminder-title-band">
                        <span className="reminder-title-mark" aria-hidden="true">{reminder.kind === "table" ? <Table2 className="h-4 w-4" /> : <Bell className="h-4 w-4" />}</span>
                        <h3 className="reminder-title-text">{reminder.title}</h3>
                      </div>
                      {reminder.kind === "table" ? <TableSummary rows={normalizeTableRows(reminder.table_rows)} /> : <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground [overflow-wrap:anywhere]">{reminder.details}</p>}
                      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarClock className="h-4 w-4 shrink-0" />
                          {reminder.remind_at ? new Date(reminder.remind_at).toLocaleString("ar-SA", { calendar: "gregory", dateStyle: "medium", timeStyle: "short" }) : "بدون موعد"}
                        </span>
                        <div className="flex shrink-0 gap-1">
                          <Button variant="ghost" size="icon" title="معاينة التذكير" aria-label={`معاينة ${reminder.title}`}
                            onClick={event => { event.stopPropagation(); openPreview(reminder); }}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" title="عرض وتحرير التذكير" aria-label={`عرض وتحرير ${reminder.title}`}
                            onClick={event => { event.stopPropagation(); openCard(reminder); }}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="text-destructive" title="حذف التذكير" aria-label={`حذف ${reminder.title}`} disabled={remove.isPending}
                            onClick={event => { event.stopPropagation(); setDeleting(reminder); }}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
      {printing && <ReminderPreviewPrintPortal reminder={printing} />}
      <DeleteConfirmationDialog open={Boolean(deleting)} onOpenChange={value => { if (!value) setDeleting(null); }} title="حذف التذكير" description={`هل تريد حذف «${deleting?.title ?? ""}»؟`} onConfirm={() => { if (deleting) remove.mutate(deleting.id); }} />
    </section>
  );
}
