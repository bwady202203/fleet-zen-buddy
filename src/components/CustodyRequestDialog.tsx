import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, Printer, Wallet, Save, Plus, Mic, MicOff, Share2 } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useSpeechToText } from "@/hooks/useSpeechToText";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { fetchCustodyRequests, saveCustodyRequest, type CustodyRequestRecord } from "@/lib/custodyRequests";
import CustodyRequestRegister from "./CustodyRequestRegister";
import { numberToWords } from "@/lib/numberToWords";
import { createCustodyRequestPdf, printCustodyRequest } from "./CustodyRequestPrint";
import CustodyRequestPreview from "./CustodyRequestPreview";
import { canPreviewCustodyAmount, custodyDocumentFields } from "@/lib/custodyRequestPreview";

interface CustodyRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const today = () => new Date().toISOString().slice(0, 10);

const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" className="h-12 w-12" fill="currentColor" aria-hidden="true">
    <path d="M20.52 3.48A11.86 11.86 0 0 0 12.04 0C5.46 0 .1 5.35.1 11.93c0 2.1.55 4.15 1.6 5.96L0 24l6.25-1.64a11.93 11.93 0 0 0 5.79 1.48h.01c6.58 0 11.94-5.35 11.94-11.93a11.86 11.86 0 0 0-3.47-8.43ZM12.04 21.82a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.71.97.99-3.62-.23-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.47 4.45-9.92 9.92-9.92a9.85 9.85 0 0 1 7.02 2.91 9.85 9.85 0 0 1 2.9 7.02c0 5.47-4.45 9.88-9.97 9.88Zm5.44-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.91-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.48.71.31 1.27.49 1.71.63.72.23 1.38.2 1.9.12.58-.09 1.76-.72 2.01-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35Z" />
  </svg>
);

const CustodyRequestDialog = ({ open, onOpenChange }: CustodyRequestDialogProps) => {
  const { currentOrganizationId } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [amountRaw, setAmountRaw] = useState("");
  const [date, setDate] = useState(today());
  const [requestNo, setRequestNo] = useState("");
  const [description, setDescription] = useState("");
  const speech = useSpeechToText(text => setDescription(d => ((d ? d.trimEnd() + " " : "") + text).slice(0, 600)));
  const [preview, setPreview] = useState(false);
  const [tab, setTab] = useState("new");
  const [savedRecord, setSavedRecord] = useState<CustodyRequestRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfError, setPdfError] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareBoxOpen, setShareBoxOpen] = useState(false);
  const queryKey = ["custody-requests", currentOrganizationId];
  const register = useQuery({
    queryKey,
    queryFn: () => currentOrganizationId ? fetchCustodyRequests(currentOrganizationId) : Promise.resolve([]),
    enabled: open && !!currentOrganizationId,
  });

  const amount = parseFloat(amountRaw) || 0;
  const valid = Number.isFinite(amount) && amount > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date);
  const documentFields = savedRecord ? custodyDocumentFields(savedRecord) : { amount, date, requestNo, description };

  useEffect(() => {
    setPdfFile(null); setPdfError(false);
    if (!open || !preview) return;
    let cancelled = false;
    createCustodyRequestPdf(documentFields).then(file => { if (!cancelled) setPdfFile(file); })
      .catch(() => { if (!cancelled) setPdfError(true); });
    return () => { cancelled = true; };
  }, [open, preview, documentFields.amount, documentFields.date, documentFields.requestNo, documentFields.description]);

  const sharePdf = async () => {
    if (!pdfFile || sharing) return;
    if (navigator.canShare?.({ files: [pdfFile] })) {
      setSharing(true);
      try { await navigator.share({ files: [pdfFile], title: "طلب عهدة" }); }
      catch (error) { if ((error as DOMException).name !== "AbortError") toast({ title: "تعذرت المشاركة، استخدم تنزيل PDF وأرفقه في واتساب.", variant: "destructive" }); }
      finally { setSharing(false); }
    } else {
      const url = URL.createObjectURL(pdfFile);
      const link = document.createElement("a"); link.href = url; link.download = pdfFile.name;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      toast({ title: "تم تنزيل PDF، أرفقه في محادثة واتساب." });
    }
  };

  const resetForm = () => {
    speech.stop(); setAmountRaw(""); setDate(today()); setRequestNo(""); setDescription(""); setSavedRecord(null); setPreview(false); setTab("new");
  };

  const openRecord = (record: CustodyRequestRecord) => {
    setSavedRecord(record); setAmountRaw(String(record.amount)); setDate(record.request_date);
    setRequestNo(record.request_number); setDescription(record.description || ""); setPreview(true);
  };

  const handleSave = async (showPreview: boolean) => {
    if (!valid || saving) return;
    if (savedRecord) { if (showPreview) setPreview(true); return; }
    if (!currentOrganizationId) { toast({ title: "تعذر تحديد الشركة، أعد تسجيل الدخول.", variant: "destructive" }); return; }
    setSaving(true);
    try {
      const record = await saveCustodyRequest(currentOrganizationId, amount, date, description);
      speech.stop();
      setSavedRecord(record); setRequestNo(record.request_number); setDescription(record.description || "");
      await queryClient.invalidateQueries({ queryKey });
      toast({ title: `تم حفظ طلب العهدة ${record.request_number}` });
      if (showPreview) setPreview(true);
    } catch {
      toast({ title: "تعذر حفظ طلب العهدة، حاول مرة أخرى.", variant: "destructive" });
    } finally { setSaving(false); }
  };

  const handlePrint = () => {
    if (savedRecord) printCustodyRequest(Number(savedRecord.amount), savedRecord.request_date, savedRecord.request_number, savedRecord.description);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1rem)] max-w-3xl max-h-[92dvh] overflow-y-auto overflow-x-hidden rounded-lg p-3 sm:p-6" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Wallet className="h-5 w-5 text-primary" />
            طلبات العهدة
          </DialogTitle>
        </DialogHeader>

        {!preview && <Tabs value={tab} onValueChange={setTab} dir="rtl">
          <TabsList className="w-full"><TabsTrigger value="new" className="flex-1">طلب عهدة</TabsTrigger><TabsTrigger value="register" className="flex-1">سجل طلبات العهدة</TabsTrigger></TabsList>
        </Tabs>}
        {!preview && tab === "register" ? <CustodyRequestRegister
          records={register.data || []} loading={register.isLoading} error={register.isError}
          onRefresh={() => { void register.refetch(); }} onPreview={openRecord}
          onPrint={record => printCustodyRequest(Number(record.amount), record.request_date, record.request_number, record.description)}
        /> : !preview ? (
          <div className="space-y-5 py-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="custody-amount">المبلغ (ر.س)</Label>
                <Input
                  id="custody-amount"
                  type="text"
                  inputMode="decimal"
                  placeholder="مثال: 5000"
                  value={amountRaw}
                  disabled={!!savedRecord || saving}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (/^\d*\.?\d{0,2}$/.test(v)) setAmountRaw(v);
                  }}
                  className="text-lg font-bold text-center"
                  autoFocus
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="custody-no">رقم الطلب</Label>
                <Input
                  id="custody-no"
                  type="text"
                  readOnly
                  placeholder="يُولّد تلقائيًا عند الحفظ"
                  value={requestNo}
                  dir="ltr"
                  className="text-lg font-bold text-center"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="custody-date">التاريخ</Label>
                <Input
                  id="custody-date"
                  type="date"
                  value={date}
                  disabled={!!savedRecord || saving}
                  onChange={(e) => setDate(e.target.value)}
                  className="text-center"
                />
              </div>
            </div>

            {/* بيان العهدة */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="custody-description">بيان العهدة</Label>
                {speech.supported && <Button type="button" size="sm" variant={speech.listening ? "destructive" : "outline"} disabled={!!savedRecord || saving}
                  onClick={speech.listening ? speech.stop : speech.start} className="gap-1.5">
                  {speech.listening ? <><MicOff className="h-4 w-4" />إيقاف التسجيل</> : <><Mic className="h-4 w-4" />تحدث للكتابة</>}
                </Button>}
              </div>
              <Textarea id="custody-description" rows={3} maxLength={600} value={description} disabled={!!savedRecord || saving}
                onChange={e => setDescription(e.target.value)} placeholder="اكتب أو تحدث لوصف سبب العهدة…"
                className="leading-[2.25rem] py-1 bg-[repeating-linear-gradient(to_bottom,transparent_0,transparent_calc(2.25rem-1px),hsl(var(--border))_calc(2.25rem-1px),hsl(var(--border))_2.25rem)] bg-local resize-y" />
              {speech.listening && <div className="text-xs text-destructive animate-pulse">جارٍ الاستماع… تحدث الآن</div>}
              {!speech.supported && <div className="text-xs text-muted-foreground">تحويل الصوت غير مدعوم في هذا المتصفح، استخدم Chrome أو Edge.</div>}
            </div>

            {/* التفقيط التلقائي */}
            <div className="rounded-lg border bg-muted/40 p-4">
              <div className="text-xs text-muted-foreground mb-1">المبلغ كتابةً (تفقيط تلقائي)</div>
              <div className="font-bold text-primary leading-relaxed min-h-[1.5rem]">
                {amount > 0 ? numberToWords(amount) : "—"}
              </div>
            </div>

            {/* نص الخطاب */}
            <div className="rounded-lg border p-4 text-sm leading-loose bg-background">
              <div className="font-bold mb-1">السيد / المدير العام المحترم</div>
              <div className="text-muted-foreground mb-2">السلام عليكم ورحمة الله وبركاته، وبعد:</div>
              <p>
                نأمل من سيادتكم صرف عهدة نقدية بمبلغ وقدره{" "}
                <span className="font-bold text-primary">
                  {amount > 0 ? amount.toLocaleString("en-US", { minimumFractionDigits: 2 }) : "⋯⋯"} ريال سعودي
                </span>{" "}
                ، وتُحوَّل على حساب بنك الرياض لصرفها حسب توجيهاتكم.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 justify-end">
              <Button variant="outline" onClick={() => { speech.stop(); setPreview(true); setShareBoxOpen(true); }} disabled={!canPreviewCustodyAmount(amountRaw, date) || saving} className="gap-2">
                <Share2 className="h-4 w-4" />مشاركة PDF على واتساب
              </Button>
              {savedRecord ? <Button variant="outline" onClick={resetForm}><Plus className="h-4 w-4 ml-2" />طلب جديد</Button> : <Button variant="outline" onClick={() => { void handleSave(false); }} disabled={!valid || saving || !currentOrganizationId}><Save className="h-4 w-4 ml-2" />{saving ? "جارٍ الحفظ…" : "حفظ الطلب"}</Button>}
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                إغلاق
              </Button>
              <Button
                onClick={() => { void handleSave(true); }}
                disabled={!valid || saving || !currentOrganizationId}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                {savedRecord ? "معاينة وطباعة" : "حفظ ومعاينة"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="min-w-0 space-y-3 py-2">
            <div className="sticky -top-3 z-10 flex flex-wrap gap-2 justify-between items-center bg-background py-2 print:hidden sm:-top-6">
              <Button variant="outline" onClick={() => setPreview(false)}>
                رجوع
              </Button>
              {!savedRecord && <Button variant="outline" onClick={() => { void handleSave(true); }} disabled={saving || !currentOrganizationId}><Save className="h-4 w-4 ml-2" />{saving ? "جارٍ الحفظ…" : "حفظ الطلب"}</Button>}
              <Button onClick={() => setShareBoxOpen(true)} disabled={sharing || saving} className="gap-2">
                <Share2 className="h-4 w-4" />{sharing ? "جارٍ المشاركة…" : "مشاركة PDF على واتساب"}
              </Button>
              <Button onClick={handlePrint} disabled={!savedRecord} className="gap-2">
                <Printer className="h-4 w-4" />
                طباعة / حفظ PDF
              </Button>
            </div>
            {!savedRecord && <p className="text-sm text-muted-foreground">معاينة مسودة غير محفوظة. احفظ الطلب للحصول على رقم رسمي، أو ارجع لاستكمال البيان.</p>}
            <p className="text-xs text-muted-foreground">{pdfError ? "تعذر تجهيز PDF. ارجع ثم افتح المعاينة للمحاولة مرة أخرى." : !pdfFile ? "جارٍ تجهيز ملف PDF…" : "اختر واتساب من قائمة مشاركة الهاتف. إذا لم يدعم المتصفح المشاركة، يُنزّل الملف لإرفاقه يدويًا."}</p>
            <CustodyRequestPreview {...documentFields} />
          </div>
        )}
        <Dialog open={open && shareBoxOpen} onOpenChange={setShareBoxOpen}>
          <DialogContent className="w-[calc(100%-2rem)] max-w-sm rounded-xl text-center" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-center">مشاركة طلب العهدة</DialogTitle>
              <DialogDescription className="text-center">اضغط أيقونة واتساب لمشاركة ملف PDF، ثم اختر واتساب والمستلم من قائمة الهاتف.</DialogDescription>
            </DialogHeader>
            <Button variant="outline" className="mx-auto h-auto w-36 flex-col gap-3 rounded-xl border-[hsl(var(--group-accounting))] py-5 text-[hsl(var(--group-accounting))]" disabled={!pdfFile || sharing || saving} onClick={() => { void sharePdf(); }}>
              <WhatsAppIcon />
              <span>{sharing ? "جارٍ المشاركة…" : "واتساب"}</span>
            </Button>
            <p className="text-xs text-muted-foreground" role="status">{pdfError ? "تعذر تجهيز الملف. أغلق المربع وأعد فتح المعاينة." : !pdfFile ? "جارٍ تجهيز ملف PDF…" : "الملف جاهز للمشاركة. إذا لم يدعم المتصفح المشاركة، يُنزّل لإرفاقه في واتساب."}</p>
            <Button variant="ghost" onClick={() => setShareBoxOpen(false)}>العودة للمعاينة</Button>
          </DialogContent>
        </Dialog>
      </DialogContent>
    </Dialog>
  );
};

export default CustodyRequestDialog;
