import { useCallback, useEffect, useRef, useState } from "react";
import { FileImage, Upload, ClipboardPaste, Download, Share2, Save, Trash2, Maximize2, Search, X, Loader2, Plus, Folder, FolderPlus, Pencil, Star, Table2, LayoutGrid } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import SortableDocumentCard from "@/components/documents/SortableDocumentCard";
import { DndContext, PointerSensor, KeyboardSensor, useSensor, useSensors, closestCenter } from "@dnd-kit/core";
import { SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from "@dnd-kit/sortable";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useDeleteConfirmation } from "@/components/DeleteConfirmationDialog";
import DataDocumentPreview from "@/components/documents/DataDocumentPreview";
import { DATA_DOCUMENTS_BUCKET, documentMimeType, documentTitle, downloadDocument, orderDocuments, moveDocument } from "@/lib/dataDocuments";
import type { Tables } from "@/integrations/supabase/types";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { filterDocuments, validFolderName } from "@/lib/dataDocuments";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Row = Tables<"data_documents"> & { url: string };
type Pending = { id: string; file: File | null; title: string; url: string; mimeType: string };
export default function DataDocuments() {
  const { currentOrganizationId, userRole, user } = useAuth();
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [order, setOrder] = useState<string[]>([]);
  const orderKey = currentOrganizationId && user ? `data-documents-order:${currentOrganizationId}:${user.id}` : null;
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  useEffect(() => {
    try { const value = JSON.parse(localStorage.getItem(orderKey ?? "") ?? "[]"); setOrder(Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : []); }
    catch { setOrder([]); }
  }, [orderKey]);
  const persistOrder = (ids: string[]) => {
    setOrder(ids);
    try { if (orderKey) localStorage.setItem(orderKey, JSON.stringify(ids)); }
    catch { toast.error("تعذر الاحتفاظ بالترتيب على هذا الجهاز"); }
  };
  const [pending, setPending] = useState<Pending[]>([]);
  const pendingRef = useRef(pending); pendingRef.current = pending;
  const [titles, setTitles] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [params, setParams] = useSearchParams();
  const query = params.get("search") ?? "";
  const folder = params.get("folder") ?? "all";
  const type = params.get("type") ?? "all";
  const sort = params.get("sort") ?? "manual";
  const tableView = params.get("view") !== "cards";
  const importantOnly = params.get("important") === "true";
  const setFilter = (key: string, value: string) => setParams(previous => { previous.set(key, value); return previous; });
  const queryClient = useQueryClient();
  const folderKey = ["data-document-folders", currentOrganizationId, user?.id];
  const foldersQuery = useQuery({ queryKey: folderKey, enabled: !!currentOrganizationId && userRole === "admin", queryFn: async () => {
    const result: Tables<"data_document_folders">[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await supabase.from("data_document_folders").select("*").eq("organization_id", currentOrganizationId!).order("name").order("id").range(offset, offset + 499);
      if (error) throw error;
      if (!data.length) break;
      result.push(...data); offset += data.length;
    }
    return result;
  }});
  const folders = foldersQuery.data ?? [];
  const [folderDialog, setFolderDialog] = useState<{ id?: string; name: string } | null>(null);
  const folderMutation = useMutation({ mutationFn: async (value: { id?: string; name: string }) => {
    if (!currentOrganizationId || !validFolderName(value.name)) throw new Error("name");
    const payload = { name: value.name.trim(), organization_id: currentOrganizationId };
    const result = value.id ? await supabase.from("data_document_folders").update(payload).eq("id", value.id).eq("organization_id", currentOrganizationId).select().single() : await supabase.from("data_document_folders").insert(payload).select().single();
    if (result.error) throw result.error;
    return result.data;
  }, onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: folderKey }); setFolderDialog(null); toast.success("تم حفظ المجلد"); }, onError: () => toast.error("تعذر حفظ المجلد؛ أدخل اسمًا من 1 إلى 100 حرف دون تكرار") });
  const deleteFolder = useMutation({ mutationFn: async (id: string) => {
    const { data, error } = await supabase.from("data_document_folders").delete().eq("id", id).eq("organization_id", currentOrganizationId!).select("id").single();
    if (error || !data) throw error;
  }, onSuccess: async () => { setFilter("folder", "all"); await queryClient.invalidateQueries({ queryKey: folderKey }); toast.success("تم حذف المجلد الفارغ"); }, onError: () => toast.error("تعذر حذف المجلد؛ انقل مستنداته أولًا") });
  const moveToFolder = useMutation({ mutationFn: async ({ id, target }: { id: string; target: string }) => {
    const { data, error } = await supabase.from("data_documents").update({ folder_id: target === "none" ? null : target }).eq("id", id).eq("organization_id", currentOrganizationId!).select().single();
    if (error) throw error;
    return data;
  }, onSuccess: data => { void queryClient.invalidateQueries({ queryKey: ["data-documents", currentOrganizationId, user?.id] }); setRows(previous => previous.map(row => row.id === data.id ? { ...row, folder_id: data.folder_id } : row)); toast.success("تم نقل المستند"); }, onError: () => toast.error("تعذر نقل المستند") });
  const markImportant = useMutation({ mutationFn: async (row: Row) => {
    const { data, error } = await supabase.from("data_documents").update({ is_important: !row.is_important }).eq("id", row.id).eq("organization_id", currentOrganizationId!).select().single();
    if (error) throw error;
    return data;
  }, onSuccess: data => {
    setRows(previous => previous.map(row => row.id === data.id ? { ...row, is_important: data.is_important } : row));
    void queryClient.invalidateQueries({ queryKey: ["data-documents", currentOrganizationId, user?.id] });
    toast.success(data.is_important ? "تم تمييز المستند كمهم" : "تم إلغاء تمييز المستند");
  }, onError: () => toast.error("تعذر تحديث علامة المهم") });
  const [expanded, setExpanded] = useState<{ title: string; url: string; mime_type: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const { requestDelete, DeleteDialog } = useDeleteConfirmation();
  const documentsQuery = useQuery({ queryKey: ["data-documents", currentOrganizationId, user?.id], enabled: !!currentOrganizationId && userRole === "admin", refetchInterval: 50 * 60 * 1000, queryFn: async () => {
    const documents: Tables<"data_documents">[] = [];
    for (let offset = 0; ; ) {
      const { data, error } = await supabase.from("data_documents").select("*").eq("organization_id", currentOrganizationId!)
        .order("created_at", { ascending: false }).order("id").range(offset, offset + 499);
      if (error) throw error;
      if (!data.length) break;
      documents.push(...data); offset += data.length;
    }
    const signed = documents.length ? await supabase.storage.from(DATA_DOCUMENTS_BUCKET).createSignedUrls(documents.map(row => row.file_path), 3600) : null;
    if (signed?.error) throw signed.error;
    return documents.map((row, index) => ({ ...row, url: signed?.data?.[index]?.signedUrl ?? "" }));
  }});
  const loading = documentsQuery.isLoading;
  const loadError = documentsQuery.isError;
  const load = () => documentsQuery.refetch();
  useEffect(() => { setRows(documentsQuery.data ?? []); }, [documentsQuery.data, currentOrganizationId, user?.id]);
  useEffect(() => {
    setTitles({}); setExpanded(null); setFolderDialog(null);
    pendingRef.current.forEach(item => URL.revokeObjectURL(item.url)); setPending([]);
  }, [currentOrganizationId, user?.id]);
  useEffect(() => () => pendingRef.current.forEach(item => URL.revokeObjectURL(item.url)), []);
  const addFiles = useCallback((files: File[], targetId?: string | null) => {
    const accepted: Pending[] = [];
    for (const file of files) {
      const mimeType = documentMimeType(file);
      if (!mimeType) { toast.error("الملفات المقبولة: صور أو PDF"); continue; }
      accepted.push({ id: crypto.randomUUID(), file, title: documentTitle(file.name), mimeType, url: URL.createObjectURL(file) });
    }
    setPending(previous => {
      const target = previous.find(item => item.id === targetId && !item.file);
      if (!target || !accepted.length) return [...previous, ...accepted];
      const [first, ...rest] = accepted;
      return [...previous.map(item => item.id === target.id ? { ...first, id: target.id, title: target.title.trim() || first.title } : item), ...rest];
    });
  }, []);
  useEffect(() => {
    if (userRole !== "admin" || saving) return;
    const paste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []);
      if (files.length) { event.preventDefault(); addFiles(files, selected); }
    };
    window.addEventListener("paste", paste);
    return () => window.removeEventListener("paste", paste);
  }, [addFiles, userRole, saving, selected]);
  const pasteClipboard = async (targetId: string | null = selected) => {
    try {
      const items = await navigator.clipboard.read();
      const files: File[] = [];
      for (const item of items) {
        const type = item.types.find(type => type.startsWith("image/") || type === "application/pdf");
        if (type) files.push(new File([await item.getType(type)], `مستند-${Date.now()}.${type === "application/pdf" ? "pdf" : type.split("/")[1]}`, { type }));
      }
      if (!files.length) return toast.error("لا توجد صورة أو PDF في الحافظة");
      addFiles(files, targetId);
    } catch { toast.error("تعذر قراءة الحافظة؛ استخدم اللصق من لوحة المفاتيح أو اختر ملفًا"); }
  };
  const saveFiles = async () => {
    if (!currentOrganizationId || saving) return;
    if (!pending.some(item => item.file)) return toast.error("الصق صورة أو PDF في المربع أولًا");
    if (pending.some(item => item.file && !item.title.trim())) return toast.error("أدخل اسمًا لكل مستند");
    persistOrder([...pending.filter(item => item.file).map(item => item.id), ...orderDocuments(rows, order).map(item => item.id)]);
    setSaving(true);
    try {
      for (const item of pending) {
        if (!item.file) continue;
        const path = `${currentOrganizationId}/${item.id}/${item.id}.${item.mimeType === "application/pdf" ? "pdf" : item.mimeType.split("/")[1]}`;
        const uploaded = await supabase.storage.from(DATA_DOCUMENTS_BUCKET).upload(path, item.file, { contentType: item.mimeType });
        if (uploaded.error) throw uploaded.error;
        const saved = await supabase.from("data_documents").insert({ id: item.id, organization_id: currentOrganizationId, title: item.title.trim(), file_name: item.file.name, file_path: path, mime_type: item.mimeType, file_size: item.file.size, folder_id: folder !== "all" && folder !== "none" ? folder : null }).select().single();
        if (saved.error) { await supabase.storage.from(DATA_DOCUMENTS_BUCKET).remove([path]); throw saved.error; }
        URL.revokeObjectURL(item.url);
        setPending(previous => previous.filter(row => row.id !== item.id));
      }
      toast.success("تم حفظ المستندات"); await load();
    } catch { toast.error("تعذر حفظ بعض المستندات؛ الملفات المتبقية لم تُحفظ"); await load(); }
    finally { setSaving(false); }
  };
  const rename = async (row: Row) => {
    const title = titles[row.id]?.trim();
    if (!title) return toast.error("أدخل اسم المستند");
    setBusy(row.id);
    const { error } = await supabase.from("data_documents").update({ title }).eq("id", row.id).eq("organization_id", currentOrganizationId ?? "");
    setBusy(null);
    if (error) return toast.error("تعذر حفظ الاسم");
    setRows(previous => previous.map(item => item.id === row.id ? { ...item, title } : item));
    setTitles(previous => { const next = { ...previous }; delete next[row.id]; return next; });
    toast.success("تم حفظ الاسم");
  };
  const transfer = async (row: Row, share: boolean) => {
    setBusy(row.id);
    try {
      const { data, error } = await supabase.storage.from(DATA_DOCUMENTS_BUCKET).download(row.file_path);
      if (error) throw error;
      const name = `${row.title}.${row.file_path.split(".").pop()}`;
      const file = new File([data], name, { type: row.mime_type });
      if (share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: row.title });
      else if (share) {
        const signed = await supabase.storage.from(DATA_DOCUMENTS_BUCKET).createSignedUrl(row.file_path, 3600);
        if (signed.error) throw signed.error;
        await navigator.clipboard.writeText(signed.data.signedUrl);
        toast.success("تم نسخ رابط صالح لساعة؛ يمكن لمن لديه الرابط فتح المستند");
      } else downloadDocument(data, name);
    } catch (error) { if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(share ? "تعذرت المشاركة" : "تعذر التحميل"); }
    finally { setBusy(null); }
  };
  const remove = (row: Row) => requestDelete(() => {
    void (async () => {
      setBusy(row.id);
      const removed = await supabase.storage.from(DATA_DOCUMENTS_BUCKET).remove([row.file_path]);
      if (removed.error) { setBusy(null); toast.error("تعذر حذف الملف"); return; }
      const { error } = await supabase.from("data_documents").delete().eq("id", row.id).eq("organization_id", currentOrganizationId ?? "");
      setBusy(null);
      if (error) { toast.error("حُذف الملف وتعذر حذف البطاقة؛ أعد المحاولة"); return; }
      setRows(previous => previous.filter(item => item.id !== row.id)); toast.success("تم حذف المستند");
    })();
  }, { title: "حذف المستند", description: `سيتم حذف «${row.title}» نهائيًا.` });
  const orderedRows = orderDocuments(rows, order);
  const visibleRows = filterDocuments(orderedRows, { folder, search: query, type, sort, importantOnly });
  const importanceButton = (row: Row) => <Button size="icon" variant={row.is_important ? "secondary" : "ghost"} aria-label={`${row.is_important ? "إلغاء تمييز" : "تمييز"} ${row.title} كمهم`} aria-pressed={row.is_important} disabled={markImportant.isPending} onClick={() => markImportant.mutate(row)}><Star className={`h-4 w-4 ${row.is_important ? "fill-primary text-primary" : "text-muted-foreground"}`} /></Button>;
  const folderSelect = (row: Row) => <Select value={row.folder_id ?? "none"} disabled={moveToFolder.isPending || foldersQuery.isError || foldersQuery.isLoading} onValueChange={target => moveToFolder.mutate({ id: row.id, target })}><SelectTrigger aria-label={`مجلد ${row.title}`}><SelectValue placeholder="نقل إلى مجلد" /></SelectTrigger><SelectContent dir="rtl"><SelectItem value="none">بدون مجلد</SelectItem>{folders.map(item => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select>;
  const documentActions = (row: Row) => <div className="flex gap-1">
    <Button size="icon" variant="ghost" aria-label={`معاينة ${row.title}`} onClick={() => setExpanded(row)}><Maximize2 className="h-4 w-4" /></Button>
    <Button size="icon" variant="ghost" aria-label={`مشاركة ${row.title}`} disabled={busy === row.id} onClick={() => void transfer(row, true)}><Share2 className="h-4 w-4" /></Button>
    <Button size="icon" variant="ghost" aria-label={`تحميل ${row.title}`} disabled={busy === row.id} onClick={() => void transfer(row, false)}><Download className="h-4 w-4" /></Button>
    <Button size="icon" variant="ghost" aria-label={`حذف ${row.title}`} className="text-destructive" disabled={busy === row.id} onClick={() => remove(row)}><Trash2 className="h-4 w-4" /></Button>
  </div>;
  const activeFolder = folders.find(item => item.id === folder);
  const moveSaved = (id: string, direction: number) => {
    const ids = orderedRows.map(row => row.id), index = ids.indexOf(id), target = ids[index + direction];
    if (target) persistOrder(moveDocument(ids, id, target));
  };
  const movePending = (id: string, target: string) => setPending(previous => orderDocuments(previous, moveDocument(previous.map(item => item.id), id, target)));
  if (userRole && userRole !== "admin") return <div dir="rtl" className="p-6 text-muted-foreground">المستندات متاحة لمسؤول الشركة فقط.</div>;
  return <div dir="rtl" className="p-4 md:p-6 space-y-6" onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); if (!saving) addFiles(Array.from(event.dataTransfer.files), selected); }}>
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3"><div className="p-2 rounded-md bg-primary text-primary-foreground"><FileImage className="h-6 w-6" /></div><h1 className="text-2xl font-bold">داتا مستندات</h1></div>
      <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={saving} onClick={() => {
        const id = crypto.randomUUID(); setPending(previous => [...previous, { id, file: null, title: "", url: "", mimeType: "" }]); setSelected(id);
      }}><Plus className="h-4 w-4 ml-2" />إضافة مربع</Button><Button variant="outline" disabled={saving} onClick={() => void pasteClipboard()}><ClipboardPaste className="h-4 w-4 ml-2" />لصق</Button><Button disabled={saving} onClick={() => input.current?.click()}><Upload className="h-4 w-4 ml-2" />إضافة مستندات</Button>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,application/pdf" multiple className="hidden" onChange={event => { addFiles(Array.from(event.target.files ?? [])); event.target.value = ""; }} />
      </div>
    </header>
    <section className="rounded-xl border bg-card p-4 space-y-4">
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold flex items-center gap-2"><Folder className="h-5 w-5 text-primary" />المجلدات</h2><Button variant="outline" disabled={!currentOrganizationId || userRole !== "admin" || foldersQuery.isLoading} onClick={() => setFolderDialog({ name: "" })}><FolderPlus className="h-4 w-4 ml-2" />مجلد جديد</Button></div>
      {foldersQuery.isError ? <div role="alert">تعذر تحميل المجلدات <Button variant="outline" onClick={() => void foldersQuery.refetch()}>إعادة تحميل المجلدات</Button></div> : <div className="flex flex-wrap gap-2">
        <Button variant={folder === "all" ? "default" : "outline"} onClick={() => setFilter("folder", "all")}>كل المستندات</Button>
        <Button variant={folder === "none" ? "default" : "outline"} onClick={() => setFilter("folder", "none")}>بدون مجلد</Button>
        {folders.map(item => <Button key={item.id} variant={folder === item.id ? "default" : "outline"} onClick={() => setFilter("folder", item.id)}><Folder className="h-4 w-4 ml-2" />{item.name}</Button>)}
      </div>}
      {activeFolder && <div className="flex flex-wrap items-center gap-2"><span className="text-sm text-muted-foreground">المستندات الجديدة تُحفظ في «{activeFolder.name}»</span><Button size="sm" variant="ghost" onClick={() => setFolderDialog({ id: activeFolder.id, name: activeFolder.name })}><Pencil className="h-4 w-4 ml-1" />تعديل اسم المجلد</Button><Button size="sm" variant="ghost" className="text-destructive" disabled={deleteFolder.isPending} onClick={() => requestDelete(() => deleteFolder.mutate(activeFolder.id), { title: "حذف المجلد", description: "يمكن حذف المجلد الفارغ فقط؛ انقل مستنداته أولًا." })}><Trash2 className="h-4 w-4 ml-1" />حذف المجلد</Button></div>}
    </section>
    {pending.length > 0 && <section className="space-y-3 border-b border-border pb-6">
      <div className="flex items-center justify-between gap-3"><h2 className="font-semibold">مستندات جديدة ({pending.length})</h2><Button disabled={saving} onClick={() => void saveFiles()}>{saving ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <Save className="h-4 w-4 ml-2" />}حفظ المستندات</Button></div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => { if (over) movePending(String(active.id), String(over.id)); }}><SortableContext items={pending.map(item => item.id)} strategy={rectSortingStrategy}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{pending.map((item, index) => <SortableDocumentCard key={item.id} id={item.id} title={item.title || `مربع ${index + 1}`} disabled={saving} first={index === 0} last={index === pending.length - 1} selected={selected === item.id} onSelect={() => setSelected(item.id)} onMove={direction => { const target = pending[index + direction]; if (target) movePending(item.id, target.id); }}>
        {item.file ? <DataDocumentPreview url={item.url} mimeType={item.mimeType} title={item.title} /> : <div className="h-72 flex items-center justify-center bg-muted/30"><Button variant="outline" disabled={saving} onClick={() => void pasteClipboard(item.id)}><ClipboardPaste className="h-5 w-5 ml-2" />لصق صورة أو PDF</Button></div>}
        <div className="p-3 flex gap-2"><Input aria-label="اسم المستند الجديد" disabled={saving} value={item.title} onChange={event => setPending(previous => previous.map(row => row.id === item.id ? { ...row, title: event.target.value } : row))} /><Button title="إزالة من الملفات الجديدة" aria-label="إزالة من الملفات الجديدة" size="icon" variant="ghost" disabled={saving} onClick={() => { URL.revokeObjectURL(item.url); setPending(previous => previous.filter(row => row.id !== item.id)); }}><X className="h-4 w-4" /></Button></div>
      </SortableDocumentCard>)}</div>
      </SortableContext></DndContext>
    </section>}
    <div className="flex items-center gap-3"><Search className="h-5 w-5 text-muted-foreground shrink-0" /><Input aria-label="البحث باسم المستند" placeholder="البحث باسم المستند" className="max-w-md" value={query} onChange={event => setFilter("search", event.target.value)} /><span className="text-sm text-muted-foreground whitespace-nowrap">{visibleRows.length} من {rows.length} مستند</span></div>
    <div className="flex flex-wrap gap-3">
      <Select value={type} onValueChange={value => setFilter("type", value)}><SelectTrigger aria-label="نوع المستند" className="w-40"><SelectValue /></SelectTrigger><SelectContent dir="rtl"><SelectItem value="all">كل الأنواع</SelectItem><SelectItem value="pdf">PDF</SelectItem><SelectItem value="image">صور</SelectItem></SelectContent></Select>
      <Select value={sort} onValueChange={value => setFilter("sort", value)}><SelectTrigger aria-label="ترتيب المستندات" className="w-44"><SelectValue /></SelectTrigger><SelectContent dir="rtl"><SelectItem value="manual">ترتيب يدوي</SelectItem><SelectItem value="newest">الأحدث أولًا</SelectItem><SelectItem value="oldest">الأقدم أولًا</SelectItem><SelectItem value="name">الاسم</SelectItem><SelectItem value="size">الأكبر حجمًا</SelectItem></SelectContent></Select>
      <Button variant={importantOnly ? "default" : "outline"} aria-pressed={importantOnly} onClick={() => setFilter("important", String(!importantOnly))}><Star className="h-4 w-4 ml-2" />المهمة فقط</Button>
      <div className="flex gap-1"><Button variant={tableView ? "default" : "outline"} aria-pressed={tableView} onClick={() => setFilter("view", "table")}><Table2 className="h-4 w-4 ml-2" />عرض جدول</Button><Button variant={!tableView ? "default" : "outline"} aria-pressed={!tableView} onClick={() => setFilter("view", "cards")}><LayoutGrid className="h-4 w-4 ml-2" />عرض بطاقات</Button></div>
    </div>
    {loading ? <div className="py-12 flex justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : loadError ? <div className="py-12 text-center space-y-3"><p>تعذر تحميل المستندات</p><Button variant="outline" onClick={() => void load()}>إعادة المحاولة</Button></div> : <>
      {!rows.length && <div className="py-16 text-center text-muted-foreground"><FileImage className="h-12 w-12 mx-auto mb-4" /><p>لا توجد مستندات محفوظة</p></div>}
      {rows.length > 0 && !visibleRows.length && <p className="text-muted-foreground py-8 text-center">لا توجد نتائج</p>}
      {tableView ? visibleRows.length > 0 && <div className="rounded-xl border bg-card overflow-hidden"><Table aria-label="جدول المستندات"><TableHeader><TableRow><TableHead className="text-right">مهم</TableHead><TableHead className="text-right">اسم المستند</TableHead><TableHead className="text-right">المجلد</TableHead><TableHead className="text-right">النوع</TableHead><TableHead className="text-right">الحجم</TableHead><TableHead className="text-right">تاريخ الإضافة</TableHead><TableHead className="text-right">الإجراءات</TableHead></TableRow></TableHeader><TableBody>{visibleRows.map(row => <TableRow key={row.id} className={row.is_important ? "bg-primary/5" : ""}>
        <TableCell>{importanceButton(row)}</TableCell><TableCell><div className="flex items-center gap-1 min-w-[200px]"><Input aria-label={`اسم ${row.title}`} value={titles[row.id] ?? row.title} onChange={event => setTitles(previous => ({ ...previous, [row.id]: event.target.value }))} /><Button size="icon" variant="ghost" aria-label={`حفظ اسم ${row.title}`} disabled={busy === row.id || titles[row.id] === undefined || titles[row.id] === row.title} onClick={() => void rename(row)}><Save className="h-4 w-4" /></Button></div></TableCell>
        <TableCell className="min-w-[160px]">{folderSelect(row)}</TableCell><TableCell>{row.mime_type === "application/pdf" ? "PDF" : "صورة"}</TableCell><TableCell className="whitespace-nowrap">{(row.file_size / 1024).toLocaleString("ar-SA", { maximumFractionDigits: 0 })} ك.ب</TableCell><TableCell className="whitespace-nowrap">{new Date(row.created_at).toLocaleDateString("ar-SA", { calendar: "gregory" })}</TableCell><TableCell>{documentActions(row)}</TableCell>
      </TableRow>)}</TableBody></Table></div> : <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={({ active, over }) => { if (over && sort === "manual" && !query && type === "all" && !importantOnly) persistOrder(moveDocument(orderedRows.map(row => row.id), String(active.id), String(over.id))); }}><SortableContext items={visibleRows.map(row => row.id)} strategy={rectSortingStrategy}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleRows.map(row => <SortableDocumentCard key={row.id} id={row.id} title={row.title} disabled={saving || loading || sort !== "manual" || !!query || type !== "all" || importantOnly} first={orderedRows[0]?.id === row.id} last={orderedRows[orderedRows.length - 1]?.id === row.id} onMove={direction => moveSaved(row.id, direction)}>
        <DataDocumentPreview url={row.url} mimeType={row.mime_type} title={row.title} />
        <div className="p-3 space-y-3"><div className="flex items-center gap-2"><Input aria-label={`اسم ${row.title}`} value={titles[row.id] ?? row.title} onChange={event => setTitles(previous => ({ ...previous, [row.id]: event.target.value }))} className="font-semibold min-w-0" /><Button size="icon" variant="ghost" title="حفظ الاسم" aria-label={`حفظ اسم ${row.title}`} disabled={busy === row.id || titles[row.id] === undefined || titles[row.id] === row.title} onClick={() => void rename(row)}><Save className="h-4 w-4" /></Button></div>
          {folderSelect(row)}
          <div className="flex flex-wrap justify-between items-center gap-2"><span className="text-xs text-muted-foreground">{row.mime_type === "application/pdf" ? "PDF" : "صورة"} · {(row.file_size / 1024).toLocaleString("ar-SA", { maximumFractionDigits: 0 })} ك.ب</span><div className="flex gap-1">
            {importanceButton(row)}{documentActions(row)}
          </div></div>
        </div>
      </SortableDocumentCard>)}</div>
      </SortableContext></DndContext>}
    </>}
    <Dialog open={!!expanded} onOpenChange={open => { if (!open) setExpanded(null); }}><DialogContent dir="rtl" className="max-w-4xl max-h-[90vh] overflow-auto"><DialogHeader><DialogTitle>{expanded?.title}</DialogTitle><DialogDescription>معاينة المستند</DialogDescription></DialogHeader>{expanded && <DataDocumentPreview url={expanded.url} mimeType={expanded.mime_type} title={expanded.title} expanded />}</DialogContent></Dialog>
    <Dialog open={!!folderDialog} onOpenChange={open => { if (!open && !folderMutation.isPending) setFolderDialog(null); }}><DialogContent dir="rtl"><DialogHeader><DialogTitle>{folderDialog?.id ? "تعديل اسم المجلد" : "مجلد جديد"}</DialogTitle><DialogDescription>نظّم مستندات الشركة في مجلدات؛ تبقى الملفات الحالية محفوظة.</DialogDescription></DialogHeader><form className="space-y-4" onSubmit={event => { event.preventDefault(); if (folderDialog) folderMutation.mutate(folderDialog); }}><Input aria-label="اسم المجلد" autoFocus maxLength={100} value={folderDialog?.name ?? ""} onChange={event => setFolderDialog(previous => previous ? { ...previous, name: event.target.value } : null)} /><Button type="submit" disabled={folderMutation.isPending || !validFolderName(folderDialog?.name ?? "")}>{folderMutation.isPending ? "جارٍ الحفظ…" : "حفظ المجلد"}</Button></form></DialogContent></Dialog>
    <DeleteDialog />
  </div>;
}