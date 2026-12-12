import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import "@/styles/samman-invoice.css";

const number = (value: unknown) => Number(value || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const date = (value: string | null) => value ? new Date(value).toLocaleString("ar-SA", { calendar: "gregory" }) : "—";
type InvoiceVariant = "registration" | "approval";
type InvoiceProps = { row: any; variant?: InvoiceVariant };
export function SammanInvoiceDocument({ row, variant = "registration" }: InvoiceProps) {
  const net = Number(row.full_weight || 0) - Number(row.empty_weight || 0);
  const approval = variant === "approval";
  const line = (label: string, value: unknown) => <div className="si-line" key={label}><span>{label}</span><strong>{String(value || "—")}</strong></div>;
  return <article className="si-document" dir="rtl">
    <header className="si-head"><div className="si-company"><h1>{row.establishment || "soft industrial remal company"}</h1><p>2050147243</p></div><div className="si-heading"><h2>مستند شحنة</h2><span>Shipment Document</span><span>إيصال الشحن | Shipping Receipt</span></div></header>
    <div className="si-meta"><span>رقم المستند | Document No: <b dir="ltr">{row.doc_number}</b></span><span>رقم الطباعة | Print No: <b dir="ltr">{String(row.doc_number ?? "").padStart(6, "0")}</b></span></div>
    <div className="si-columns"><section><h3>معلومات الشحنة | Shipment Info</h3>{line("رقم الشاحنة | Shipment No", row.shipment_number)}{line("تاريخ الدخول | Entry Date", date(row.entry_at))}{line("تاريخ الخروج | Exit Date", date(row.exit_at))}{line("نوع المواد | Material Type", row.material_type)}{line("المسافة / كم", number(row.kilometers))}</section><section><h3>معلومات الأطراف | Party Info</h3>{line("اسم العميل | Client Name", row.client_name)}{line("اسم السائق | Driver Name", row.driver_name)}{line("اسم المورد | Supplier Name", row.supplier_name)}</section></div>
    <section className="si-weight-group"><h3 className="si-section-title">{approval ? "بيانات الوزن والعمولة | Weight & Commission" : "بيانات الوزن | Weight Data"}</h3><div className={`si-weights${approval ? "" : " si-weights-registration"}`}>
      {!approval && <><section><span>الوزن الفارغ | Empty Weight</span><strong>{number(row.empty_weight)}</strong><small>كجم | KG</small></section><section><span>الوزن الكلي | Full Weight</span><strong>{number(row.full_weight)}</strong><small>كجم | KG</small></section></>}
      <section><span>الوزن الصافي | Net Weight</span><strong>{number(net)}</strong><small>كجم | KG</small></section>
      {approval && <section><span>عمولة السائق | Driver Commission</span><strong>{row.commission_amount === null || row.commission_amount === undefined ? "—" : number(row.commission_amount)}</strong><small>{row.commission_amount === null || row.commission_amount === undefined ? "غير محددة" : "ر.س | SAR"}</small></section>}
    </div></section>
    {(row.commission_from || row.commission_to) && <div className="si-route">{line("من موقع", row.commission_from)}{line("إلى موقع", row.commission_to)}</div>}
    <div className="si-signatures">{[["توقيع السائق", "Driver Signature"], ["توقيع المستلم", "Receiver Signature"], ["توقيع المسؤول", "Manager Signature"]].map(([label, english]) => <div key={label}><div /><span>{label}</span><small>{english}</small></div>)}</div>
    <footer className="si-verification"><div><span>رقم الفاتورة | Invoice No</span><strong dir="ltr">{row.invoice_number || "—"}</strong><span>السريال المستخدم</span><b dir="ltr">{row.previous_serial || "—"}</b></div><div className="si-serial"><span>رقم السريال | Serial No</span><strong dir="ltr">{row.serial_number || "—"}</strong></div><div className="si-qr"><QRCodeSVG value={JSON.stringify({ document: row.id, invoice: row.invoice_number, serial: row.serial_number, previousSerial: row.previous_serial, netKg: net, commission: row.commission_amount ?? null, from: row.commission_from, to: row.commission_to, amount: Number(row.invoice_value || 0) })} size={100} marginSize={4} fgColor="hsl(var(--statement-ink))" bgColor="hsl(var(--statement-paper))" /><span>رمز التحقق | Verify QR</span></div></footer>
    <div className="si-diesel"><span>الديزل</span><strong>{row.diesel_amount === null || row.diesel_amount === undefined ? "غير محدد" : `${number(row.diesel_amount)} ر.س`}</strong></div>
    <div className="si-page-number">صفحة 1 / 1</div>
  </article>;
}
export function SammanInvoicePrint({ row, variant = "registration" }: InvoiceProps) {
  return createPortal(<div className="samman-invoice-print"><SammanInvoiceDocument row={row} variant={variant} /></div>, document.body);
}
export default function SammanInvoicePreview({ row, variant = "registration", onClose }: InvoiceProps & { onClose: () => void }) {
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
  return <><Dialog open onOpenChange={open => !open && onClose()}><DialogContent aria-describedby={undefined} className="max-w-4xl w-[calc(100%-24px)] max-h-[92dvh] overflow-y-auto" dir="rtl"><DialogHeader><DialogTitle>معاينة مستند الشحنة</DialogTitle></DialogHeader><Button onClick={() => setPrinting(true)}><Printer className="ml-2 h-4 w-4" />طباعة A4</Button><div ref={setFrame} className="si-preview"><div style={{ height: `${277 * 96 / 25.4 * scale}px` }}><div className="si-scaled" style={{ transform: `scale(${scale})` }}><SammanInvoiceDocument row={row} variant={variant} /></div></div></div></DialogContent></Dialog>{printing && <SammanInvoicePrint row={row} variant={variant} />}</>;
}
