import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
              <Button variant="outline" onClick={() => { speech.stop(); setPreview(true); }} disabled={!canPreviewCustodyAmount(amountRaw, date) || saving} className="gap-2">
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
              <Button onClick={() => { void sharePdf(); }} disabled={!pdfFile || sharing || saving} className="gap-2">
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
      </DialogContent>
    </Dialog>
  );
};

export default CustodyRequestDialog;
