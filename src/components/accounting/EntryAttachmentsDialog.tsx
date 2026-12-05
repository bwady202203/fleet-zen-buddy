import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { ExternalLink, FileText, Loader2, Paperclip, Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import { toast } from "sonner";

const BUCKET = "journal-documents";
const MAX_SIZE = 20 * 1024 * 1024;
type Attachment = { id: string; file_path: string; file_name: string; mime_type: string | null; file_size: number | null; created_at: string; url?: string };

export default function EntryAttachmentsDialog({ entryId, entryLabel, onClose, onCountChange }: {
  entryId: string | null; entryLabel: string; onClose: () => void; onCountChange?: (entryId: string, count: number) => void;
}) {
  const { user, currentOrganizationId } = useAuth();
  const [items, setItems] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();

  const load = async () => {
    if (!entryId) return;
    setLoading(true);
    const { data, error } = await supabase.from("journal_entry_attachments").select("*").eq("journal_entry_id", entryId).order("created_at");
    if (error) { toast.error("تعذر تحميل المرفقات"); setLoading(false); return; }
    const paths = (data ?? []).map(a => a.file_path);
    const { data: signed } = paths.length ? await supabase.storage.from(BUCKET).createSignedUrls(paths, 3600) : { data: [] };
    const rows = (data ?? []).map((a, i) => ({ ...a, url: signed?.[i]?.signedUrl ?? undefined }));
    setItems(rows); onCountChange?.(entryId, rows.length); setLoading(false);
  };
  useEffect(() => { setItems([]); load(); }, [entryId]);

  const upload = async (files: File[]) => {
    if (!entryId || !user || !currentOrganizationId || !files.length) return;
    setUploading(true);
    let ok = 0;
    for (const file of files) {
      if (file.size > MAX_SIZE) { toast.error(`الملف ${file.name} أكبر من 20 ميجابايت`); continue; }
      const ext = (file.name.split(".").pop() || file.type.split("/")[1] || "bin").replace(/[^a-z0-9]/gi, "");
      const path = `${currentOrganizationId}/entries/${entryId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type || undefined });
      if (upErr) { toast.error(`تعذر رفع ${file.name}`); continue; }
      const name = file.name && file.name !== "image.png" ? file.name : `صورة ملصقة ${new Date().toLocaleString("en-GB")}.${ext}`;
      const { error } = await supabase.from("journal_entry_attachments").insert({ journal_entry_id: entryId, organization_id: currentOrganizationId, file_path: path, file_name: name, mime_type: file.type || null, file_size: file.size, created_by: user.id });
      if (error) { await supabase.storage.from(BUCKET).remove([path]); toast.error(`تعذر حفظ ${file.name}`); continue; }
      ok++;
    }
    if (ok) toast.success(`تم إرفاق ${ok} ملف`);
    setUploading(false); load();
  };

  const onPaste = (e: ClipboardEvent) => {
    const files = Array.from(e.clipboardData.files);
    if (files.length) { e.preventDefault(); upload(files); }
  };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDragging(false); upload(Array.from(e.dataTransfer.files)); };

  const remove = (a: Attachment) => requestDelete(async () => {
    const { error } = await supabase.from("journal_entry_attachments").delete().eq("id", a.id);
    if (error) { toast.error("تعذر حذف المرفق"); return; }
    await supabase.storage.from(BUCKET).remove([a.file_path]);
    toast.success("تم حذف المرفق"); load();
  }, { title: "حذف المرفق", description: `سيتم حذف «${a.file_name}» نهائيًا` });

  const isImage = (a: Attachment) => a.mime_type?.startsWith("image/");
  return <Dialog open={!!entryId} onOpenChange={open => { if (!open && !uploading) onClose(); }}>
    <DialogContent dir="rtl" className="max-w-3xl max-h-[90vh] overflow-y-auto" onPaste={onPaste}>
      <DialogHeader><DialogTitle className="flex items-center gap-2"><Paperclip className="h-5 w-5" />مرفقات القيد {entryLabel}</DialogTitle></DialogHeader>
      <div role="button" tabIndex={0} aria-label="منطقة لصق أو رفع المرفقات"
        onClick={() => input.current?.click()} onKeyDown={e => { if (e.key === "Enter") input.current?.click(); }}
        onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}
        className={`flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors ${dragging ? "border-primary bg-primary/10" : "border-muted-foreground/30 hover:bg-muted/50"}`}>
        {uploading ? <Loader2 className="h-8 w-8 animate-spin text-primary" /> : <Upload className="h-8 w-8 text-primary" />}
        <p className="font-semibold">الصق صورة أو مستند هنا (Ctrl + V)</p>
        <p className="text-sm text-muted-foreground">أو اسحب الملفات وأفلتها، أو اضغط للاختيار — حتى 20 ميجابايت للملف</p>
        <input ref={input} type="file" multiple hidden accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx,.txt" onChange={e => { upload(Array.from(e.target.files ?? [])); e.target.value = ""; }} />
      </div>
      {loading ? <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        : !items.length ? <p className="py-6 text-center text-muted-foreground">لا توجد مرفقات لهذا القيد</p>
        : <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">{items.map(a => <div key={a.id} className="rounded-lg border overflow-hidden bg-card" data-testid="entry-attachment">
          <a href={a.url} target="_blank" rel="noreferrer" className="block h-32 bg-muted">
            {isImage(a) && a.url ? <img src={a.url} alt={a.file_name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center"><FileText className="h-12 w-12 text-muted-foreground" /></div>}
          </a>
          <div className="p-2 space-y-1">
            <p className="text-xs font-semibold truncate" title={a.file_name}>{a.file_name}</p>
            <p className="text-[11px] text-muted-foreground">{new Date(a.created_at).toLocaleDateString("en-GB")}{a.file_size ? ` · ${(a.file_size / 1024).toFixed(0)} KB` : ""}</p>
            <div className="flex gap-1">
              <Button asChild size="sm" variant="outline" className="flex-1 h-7"><a href={a.url} target="_blank" rel="noreferrer"><ExternalLink className="ml-1 h-3 w-3" />عرض</a></Button>
              <Button size="sm" variant="ghost" className="h-7 text-destructive" aria-label={`حذف ${a.file_name}`} onClick={() => remove(a)}><Trash2 className="h-3 w-3" /></Button>
            </div>
          </div>
        </div>)}</div>}
      <DeleteDialog />
    </DialogContent>
  </Dialog>;
}
