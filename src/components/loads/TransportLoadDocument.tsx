import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { QRCodeSVG } from "qrcode.react";
import { transportLoadQR } from "@/lib/transportLoadQR";
import { transportLoadFields } from "@/lib/transportLoads";
import type { Tables } from "@/integrations/supabase/types";

export type TransportLoad = Tables<"transport_loads">;
export type TransportLoadDocumentData = Record<(typeof transportLoadFields)[number]["key"], string | number | null> & { isDraft?: boolean };
const date = (value: string | number | null) => value ? String(value).split("-").reverse().join("/") : "—";
const amount = (value: string | number | null) => value === null || value === "" || !Number.isFinite(Number(value)) ? "—" : Number(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
export function TransportLoadDocument({ load, company }: { load: TransportLoadDocumentData; company: string }) {
  const line = (label: string, value: string | number | null, numeric = false) => <div className="transport-paper-line"><span>{label}</span><strong dir={numeric ? "ltr" : "rtl"}>{value === null || value === "" ? "—" : value}</strong></div>;
  return <article className="transport-load-paper" dir="rtl">
    <div className="transport-paper-content">
    <header className="transport-paper-header"><div><h2>{company}</h2><p>برنامج الصمان • حمولات النقل</p></div><div className="transport-paper-reference"><h1>بيان حمولة نقل</h1><span>{load.isDraft ? "مسودة غير محفوظة" : "مستند حمولة نقل"}</span></div></header>
    <div className="transport-paper-meta"><span>رقم الفاتورة</span><strong dir="ltr">{load.invoice_number || "—"}</strong><span>{load.isDraft ? "معاينة قبل الحفظ" : "نسخة واحدة"}</span></div>
    <div className="transport-paper-columns"><section><h3>بيانات العميل والمورد والسائق</h3>{line("العميل", load.client_name)}{line("المورد", load.supplier_name)}{line("اسم السائق", load.driver_name)}{line("رقم السيارة", load.vehicle_number, true)}</section><section><h3>مسار الحمولة والتواريخ</h3>{line("من موقع", load.from_location)}{line("إلى موقع", load.to_location)}{line("تاريخ التحميل", date(load.loading_date), true)}{line("تاريخ التسليم", date(load.delivery_date), true)}</section></div>
    <h3 className="transport-paper-section-title">الوزن والعمولة</h3>
    <table><colgroup><col width="50%" /><col width="50%" /></colgroup><thead><tr><th>وزن التسليم (طن)</th><th>عمولة السائق (ريال)</th></tr></thead><tbody><tr><td dir="ltr">{amount(load.delivery_weight)}</td><td dir="ltr">{amount(load.commission)}</td></tr></tbody></table>
    <div className="transport-paper-signatures">{["العميل", "المورد", "السائق", "المسؤول"].map(label => <div key={label}><strong>{label}</strong><span>الاسم والتوقيع</span></div>)}</div>
    <div className="transport-paper-verification"><div><strong>بيانات حمولة النقل</strong><span>رقم الفاتورة: <b dir="ltr">{load.invoice_number || "—"}</b></span><span>{load.isDraft ? "مسودة غير محفوظة" : "بيانات الحمولة المحفوظة"}</span></div><QRCodeSVG value={transportLoadQR(load, company)} size={132} level="M" marginSize={4} title="رمز QR لبيانات حمولة النقل" /></div>
    <footer><span>بيان حمولة نقل • {load.invoice_number}</span><span dir="ltr">1 / 1</span></footer>
    </div>
  </article>;
}

export function TransportLoadPreview({ load, company }: { load: TransportLoadDocumentData; company: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const resize = () => setScale(Math.min(Math.max(0, element.clientWidth - 16) / (210 * 96 / 25.4), 1));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={container} className="transport-preview"><div className="relative mx-auto" style={{ width: 210 * 96 / 25.4 * scale, height: 297 * 96 / 25.4 * scale }}><div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }}><TransportLoadDocument load={load} company={company} /></div></div></div>;
}

export function TransportLoadPrintPortal({ load, company }: { load: TransportLoadDocumentData; company: string }) {
  return createPortal(<div className="transport-load-print"><TransportLoadDocument load={load} company={company} /></div>, document.body);
}