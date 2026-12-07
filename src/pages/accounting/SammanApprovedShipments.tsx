import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ClipboardCheck, FileSpreadsheet, Search } from "lucide-react";
import * as XLSX from "xlsx";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SammanNavigation from "@/components/samman/SammanNavigation";
import SammanReturnLink from "@/components/samman/SammanReturnLink";
import { listApprovedSamman } from "@/lib/sammanApprovals";
import { toast } from "sonner";

export default function SammanApprovedShipments() {
  const { currentOrganizationId } = useAuth();
  const [params] = useSearchParams();
  const [invoice, setInvoice] = useState(params.get("invoice") || "");
  const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const [rows, setRows] = useState<any[]>([]); const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const load = async () => {
    if (!currentOrganizationId) return;
    if (from && to && from > to) { toast.error("تاريخ البداية يجب ألا يتجاوز النهاية"); return; }
    setBusy(true); setRows([]);
    try { setRows(await listApprovedSamman(currentOrganizationId, invoice, from, to)); setPage(0); }
    catch (error: any) { toast.error(error.message); }
    finally { setBusy(false); }
  };
  useEffect(() => { load(); }, [currentOrganizationId]);
  const exportRows = () => {
    const data = rows.map((r) => ({ "رقم المستند": r.document_number, "رقم الفاتورة": r.invoice_number, "الشركة": r.establishment,
      "العميل": r.client_name, "السائق": r.driver_name, "رقم الشحنة": r.shipment_number, "الوزن الصافي": Number(r.net_weight),
      "قيمة الفاتورة": Number(r.invoice_value), "تاريخ الدخول": r.entry_date, "وقت الاعتماد": r.approved_at }));
    const book = XLSX.utils.book_new(); const sheet = XLSX.utils.json_to_sheet(data);
    book.Workbook = { Views: [{ RTL: true }] } as any;
    XLSX.utils.book_append_sheet(book, sheet, "الشحنات المعتمدة"); XLSX.writeFile(book, "الشحنات-المعتمدة.xlsx");
  };
  return <div className="samman-theme samman-page min-h-screen" dir="rtl"><SammanNavigation />
    <header className="border-b bg-card"><div className="container mx-auto flex items-center gap-3 px-4 py-3"><SammanReturnLink />
      <ClipboardCheck className="h-6 w-6 text-primary" /><h1 className="text-lg font-bold">تقرير الشحنات المعتمدة</h1></div></header>
    <main className="container mx-auto space-y-5 px-4 py-6">
      <form className="flex flex-wrap items-end gap-3" onSubmit={(e) => { e.preventDefault(); load(); }}>
        <div className="space-y-2"><Label htmlFor="report-invoice">رقم الفاتورة</Label><Input id="report-invoice" value={invoice} onChange={(e) => setInvoice(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="approved-from">الاعتماد من</Label><Input id="approved-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
        <div className="space-y-2"><Label htmlFor="approved-to">الاعتماد إلى</Label><Input id="approved-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        <Button type="submit" disabled={busy} className="gap-2"><Search className="h-4 w-4" />عرض</Button>
        <Button type="button" variant="outline" disabled={!rows.length || busy} onClick={exportRows} className="gap-2"><FileSpreadsheet className="h-4 w-4" />تصدير Excel</Button>
      </form>
      <div className="flex flex-wrap gap-6 border-y py-4 font-semibold"><span>عدد الشحنات: {rows.length.toLocaleString("ar-SA")}</span>
        <span>الوزن الصافي: {rows.reduce((sum, r) => sum + Number(r.net_weight || 0), 0).toLocaleString("ar-SA")} كجم</span>
        <span>قيمة الفواتير: {rows.reduce((sum, r) => sum + Number(r.invoice_value || 0), 0).toLocaleString("ar-SA")}</span></div>
      <div className="overflow-x-auto"><table className="w-full text-right text-sm"><thead className="bg-muted"><tr>
        {["المستند", "الفاتورة", "الشركة", "العميل", "السائق", "الشحنة", "الوزن الصافي", "قيمة الفاتورة", "تاريخ الدخول", "وقت الاعتماد"].map((h) => <th className="p-3" key={h}>{h}</th>)}
      </tr></thead><tbody>{rows.slice(page * 50, (page + 1) * 50).map((r) => <tr key={r.id} className="border-b">
        <td className="p-3 font-semibold">{r.document_number}</td><td className="p-3">{r.invoice_number}</td><td className="p-3">{r.establishment || "—"}</td>
        <td className="p-3">{r.client_name || "—"}</td><td className="p-3">{r.driver_name || "—"}</td><td className="p-3">{r.shipment_number || "—"}</td>
        <td className="p-3">{Number(r.net_weight).toLocaleString("ar-SA")}</td><td className="p-3">{Number(r.invoice_value).toLocaleString("ar-SA")}</td>
        <td className="p-3">{new Date(r.entry_date).toLocaleDateString("ar-SA")}</td><td className="p-3">{new Date(r.approved_at).toLocaleString("ar-SA")}</td>
      </tr>)}</tbody></table></div>
      {!rows.length && <p role="status" className="py-8 text-center text-muted-foreground">{busy ? "جارٍ تحميل الشحنات…" : "لا توجد شحنات معتمدة مطابقة"}</p>}
      {rows.length > 50 && <div className="flex items-center justify-center gap-4"><Button variant="outline" disabled={!page} onClick={() => setPage((p) => p - 1)}>السابق</Button>
        <span>{page + 1} / {Math.ceil(rows.length / 50)}</span><Button variant="outline" disabled={(page + 1) * 50 >= rows.length} onClick={() => setPage((p) => p + 1)}>التالي</Button></div>}
    </main></div>;
}