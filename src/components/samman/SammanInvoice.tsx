import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "@/styles/samman-invoice.css";

const number = (value: unknown) => Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const date = (value: string | null) => value ? new Date(value).toLocaleString("ar-SA", { calendar: "gregory" }) : "—";
export function SammanInvoiceDocument({ row }: { row: any }) {
  const net = Number(row.full_weight || 0) - Number(row.empty_weight || 0);
  const line = (label: string, value: unknown) => <div className="si-line" key={label}><span>{label}</span><strong>{String(value || "—")}</strong></div>;
  return <article className="si-document" dir="rtl">
    <header className="si-head"><div><h1>شركة الرمال الناعمة</h1><p>{row.establishment || "soft industrial remal company"}</p><p>السجل التجاري: 2050147243</p></div><div className="si-heading"><h2>فاتورة شحنة</h2><span>برنامج الصمان</span></div></header>
    <div className="si-meta"><span>رقم المستند: {row.doc_number}</span><strong dir="ltr">{row.invoice_number}</strong><span>نسخة واحدة</span></div>
    <div className="si-columns"><section><h3>معلومات الشحنة</h3>{line("رقم الشاحنة", row.shipment_number)}{line("نوع المادة", row.material_type)}{line("تاريخ الدخول", date(row.entry_at))}{line("تاريخ الخروج", date(row.exit_at))}{line("المسافة / كم", number(row.kilometers))}</section><section><h3>معلومات الأطراف</h3>{line("العميل", row.client_name)}{line("السائق", row.driver_name)}{line("المورد", row.supplier_name)}{line("المؤسسة", row.establishment)}</section></div>
    <h3 className="si-section-title">بيانات الوزن</h3><div className="si-weights"><section><span>الوزن الصافي</span><strong>{number(net)}</strong><small>كجم</small></section><section><span>عمولة السائق</span><strong>{row.commission_amount === null || row.commission_amount === undefined ? "—" : number(row.commission_amount)}</strong><small>{row.commission_amount === null || row.commission_amount === undefined ? "غير محددة" : "ر.س"}</small></section></div>
    <div className="si-signatures">{["توقيع السائق", "توقيع المستلم", "توقيع المسؤول"].map(label => <div key={label}><span>{label}</span><div /></div>)}</div>
    <footer className="si-verification"><div><span>رقم الفاتورة</span><strong dir="ltr">{row.invoice_number || "—"}</strong><span>السريال المستخدم</span><b dir="ltr">{row.previous_serial || "—"}</b></div><div><span>رقم السريال الجديد</span><strong dir="ltr">{row.serial_number || "—"}</strong><span>رمز التحقق</span></div><QRCodeSVG value={JSON.stringify({ document: row.id, invoice: row.invoice_number, serial: row.serial_number, previousSerial: row.previous_serial, netKg: net, amount: Number(row.invoice_value || 0) })} size={100} marginSize={4} fgColor="hsl(var(--statement-ink))" bgColor="hsl(var(--statement-paper))" /></footer>
    <div className="si-diesel"><span>الديزل</span><strong>{row.diesel_amount === null || row.diesel_amount === undefined ? "غير محدد" : `${number(row.diesel_amount)} ر.س`}</strong></div>
    <div className="si-page-number">صفحة 1 / 1</div>
  </article>;
}
export function SammanInvoicePrint({ row }: { row: any }) {
  return createPortal(<div className="samman-invoice-print"><SammanInvoiceDocument row={row} /></div>, document.body);
}
export default function SammanInvoicePreview({ row, onClose }: { row: any; onClose: () => void }) {
  const [printing, setPrinting] = useState(false);
  const [scale, setScale] = useState(1);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const node = frame; if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1, entry.contentRect.width / (190 * 96 / 25.4))));
    observer.observe(node); return () => observer.disconnect();
  }, [frame]);
  useEffect(() => {
    if (!printing) return;
    const done = () => setPrinting(false);
    window.addEventListener("afterprint", done);
    let cancelled = false;
    document.fonts.ready.then(() => { if (!cancelled) requestAnimationFrame(() => requestAnimationFrame(() => window.print())); });
    return () => { cancelled = true; window.removeEventListener("afterprint", done); };
  }, [printing]);
  return <><Dialog open onOpenChange={open => !open && onClose()}><DialogContent className="max-w-4xl w-[calc(100%-24px)] max-h-[92dvh] overflow-y-auto" dir="rtl"><DialogHeader><DialogTitle>معاينة فاتورة الشحنة</DialogTitle></DialogHeader><Button onClick={() => setPrinting(true)}><Printer className="ml-2 h-4 w-4" />طباعة A4</Button><div ref={setFrame} className="si-preview"><div style={{ height: `${277 * 96 / 25.4 * scale}px` }}><div className="si-scaled" style={{ transform: `scale(${scale})` }}><SammanInvoiceDocument row={row} /></div></div></div></DialogContent></Dialog>{printing && <SammanInvoicePrint row={row} />}</>;
}
