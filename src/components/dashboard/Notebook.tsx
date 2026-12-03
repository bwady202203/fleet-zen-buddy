import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, CalendarClock, Loader2, NotebookPen, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DeleteConfirmationDialog } from "@/components/DeleteConfirmationDialog";
import { reminderSchema } from "@/lib/personalReminders";

type Reminder = Tables<"personal_reminders">;
const emptyForm = { title: "", details: "", remindAt: "" };

function localDateTime(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function Notebook() {
  const { user, currentOrganizationId } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const queryKey = ["personal-reminders", currentOrganizationId, user?.id];
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Reminder | null>(null);
  const [deleting, setDeleting] = useState<Reminder | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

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
        remind_at: values.remindAt ? new Date(values.remindAt).toISOString() : null };
      const request = editing
        ? supabase.from("personal_reminders").update(payload).eq("id", editing.id)
          .eq("user_id", user.id).eq("organization_id", currentOrganizationId)
        : supabase.from("personal_reminders").insert({ ...payload, user_id: user.id, organization_id: currentOrganizationId });
      const { error } = await request.select("id").single();
      if (error) throw error;
    },
    onSuccess: async () => {
      setOpen(false);
      await queryClient.invalidateQueries({ queryKey });
      toast({ title: editing ? "تم تعديل التذكير" : "تم إضافة التذكير" });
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
      await queryClient.invalidateQueries({ queryKey });
      toast({ title: "تم حذف التذكير" });
    },
    onError: () => toast({ title: "تعذر حذف التذكير", variant: "destructive" }),
  });

  function openEditor(reminder: Reminder | null) {
    setEditing(reminder);
    setForm(reminder ? { title: reminder.title, details: reminder.details, remindAt: localDateTime(reminder.remind_at) } : emptyForm);
    setFormError("");
    setOpen(true);
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6" dir="rtl" aria-label="المفكرة">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <NotebookPen className="h-7 w-7 text-muted-foreground" />
          <h2 className="text-2xl font-bold">المفكرة</h2>
          <span className="text-sm text-muted-foreground">{reminders.data?.length ?? 0} تذكير</span>
        </div>
        <Button onClick={() => openEditor(null)} disabled={!user || !currentOrganizationId} className="gap-2">
          <Plus className="h-4 w-4" />إضافة تذكير
        </Button>
      </div>
      {reminders.isLoading || !currentOrganizationId ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="جاري التحميل" /></div>
      ) : reminders.isError ? (
        <div className="py-8 text-center"><p className="mb-3 text-destructive">تعذر تحميل التذكيرات</p><Button variant="outline" onClick={() => reminders.refetch()}>إعادة المحاولة</Button></div>
      ) : reminders.data?.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-14 text-muted-foreground"><NotebookPen className="h-12 w-12" /><p>لا توجد تذكيرات بعد</p></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reminders.data?.map(reminder => (
            <Card key={reminder.id} className="reminder-card min-w-0">
              <CardContent className="flex min-h-56 flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <div className="reminder-symbol shrink-0 rounded-md p-2"><Bell className="h-5 w-5" /></div>
                  <h3 className="min-w-0 flex-1 break-words pt-1 font-bold [overflow-wrap:anywhere]">{reminder.title}</h3>
                </div>
                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-muted-foreground [overflow-wrap:anywhere]">{reminder.details}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarClock className="h-4 w-4 shrink-0" />
                    {reminder.remind_at ? new Date(reminder.remind_at).toLocaleString("ar-SA", { calendar: "gregory", dateStyle: "medium", timeStyle: "short" }) : "بدون موعد"}
                  </span>
                  <div className="flex shrink-0 gap-1">
                    <Button variant="ghost" size="icon" title="تعديل التذكير" aria-label={`تعديل ${reminder.title}`} onClick={() => openEditor(reminder)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive" title="حذف التذكير" aria-label={`حذف ${reminder.title}`} disabled={remove.isPending} onClick={() => setDeleting(reminder)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={open} onOpenChange={value => { if (!save.isPending) setOpen(value); }}>
        <DialogContent dir="rtl" className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle className="text-right">{editing ? "تعديل التذكير" : "إضافة تذكير"}</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={event => {
            event.preventDefault();
            const parsed = reminderSchema.safeParse(form);
            if (!parsed.success) { setFormError(parsed.error.issues[0]?.message ?? "راجع البيانات"); return; }
            save.mutate();
          }}>
            <div className="space-y-2"><Label htmlFor="reminder-title">عنوان التذكير</Label><Input id="reminder-title" autoFocus maxLength={200} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="reminder-details">التفاصيل</Label><Textarea id="reminder-details" rows={5} maxLength={5000} value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} /></div>
            <div className="space-y-2"><Label htmlFor="reminder-date">موعد التذكير (اختياري)</Label><Input id="reminder-date" type="datetime-local" dir="ltr" className="min-w-0" value={form.remindAt} onChange={e => setForm({ ...form, remindAt: e.target.value })} /></div>
            {formError && <p role="alert" className="text-sm text-destructive">{formError}</p>}
            <div className="flex gap-2"><Button type="submit" disabled={save.isPending} className="gap-2">{save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}حفظ التذكير</Button><Button type="button" variant="outline" disabled={save.isPending} onClick={() => setOpen(false)}>إلغاء</Button></div>
          </form>
        </DialogContent>
      </Dialog>
      <DeleteConfirmationDialog open={Boolean(deleting)} onOpenChange={value => { if (!value) setDeleting(null); }} title="حذف التذكير" description={`هل تريد حذف «${deleting?.title ?? ""}»؟`} onConfirm={() => { if (deleting) remove.mutate(deleting.id); }} />
    </section>
  );
}