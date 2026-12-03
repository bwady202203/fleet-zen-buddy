import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Bell, CalendarClock, NotebookPen } from "lucide-react";
import type { Tables } from "@/integrations/supabase/types";
import { normalizeTableRows, sumTableRows } from "@/lib/personalReminders";

type Reminder = Tables<"personal_reminders">;

/** 210mm at 96dpi — the width the A4 sheet is laid out at before scaling. */
const A4_WIDTH_PX = 794;

const showDateTime = (value: string) =>
  new Date(value).toLocaleString("ar-SA", { calendar: "gregory", dateStyle: "full", timeStyle: "short" });

export function ReminderPreviewDocument({ reminder }: { reminder: Reminder }) {
  return (
    <article className="nb-doc" dir="rtl">
      <header className="nb-doc-head">
        <div className="nb-doc-title-block">
          <p className="nb-doc-eyebrow">المفكرة<span aria-hidden="true"> — </span>تذكير شخصي</p>
          <h1 className="nb-doc-title">
            <span className="nb-doc-title-mark" aria-hidden="true"><NotebookPen className="h-4 w-4" /></span>
            <span className="nb-doc-title-text">شركة الرمال الناعمة</span>
          </h1>
        </div>
        <dl className="nb-doc-meta">
          <div><dt>تاريخ المعاينة</dt><dd>{showDateTime(new Date().toISOString())}</dd></div>
        </dl>
      </header>

      <section className="nb-item" aria-label="بيانات التذكير">
        <div className="nb-item-title">
          <span className="nb-item-index" aria-hidden="true"><Bell className="h-5 w-5" /></span>
          <h2 className="nb-item-heading">{reminder.title}</h2>
        </div>
        {reminder.kind === "table" ? (
          <table className="nb-doc-table">
            <thead><tr><th>#</th><th>البيان</th><th>القيمة</th></tr></thead>
            <tbody>{normalizeTableRows(reminder.table_rows).map((row, i) => (
              <tr key={i}><td>{i + 1}</td><td>{row.label || "—"}</td><td>{row.value || "—"}</td></tr>
            ))}</tbody>
            <tfoot><tr><td colSpan={2}>الإجمالي</td><td>{sumTableRows(normalizeTableRows(reminder.table_rows)).toLocaleString("ar-SA", { maximumFractionDigits: 2 })}</td></tr></tfoot>
          </table>
        ) : <p className="nb-item-details">{reminder.details || "لا توجد تفاصيل"}</p>}
        <div className="nb-item-foot">
          <span className="nb-item-when">
            <CalendarClock className="h-5 w-5 shrink-0" aria-hidden="true" />
            {reminder.remind_at ? showDateTime(reminder.remind_at) : "بدون موعد"}
          </span>
          <span className="nb-item-created">أُضيف: {showDateTime(reminder.created_at)}</span>
        </div>
      </section>

      <footer className="nb-doc-foot">
        <span>المفكرة — تذكيرات شخصية</span>
        <span>صفحة 1 من 1</span>
      </footer>
    </article>
  );
}

/** Lays the A4 sheet out at full size, then scales it down to the space available on screen. */
export function ReminderPreviewFrame({ children }: { children: ReactNode }) {
  const areaRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const area = areaRef.current;
    const sheet = sheetRef.current;
    if (!area || !sheet) return;
    const measure = () => {
      const next = Math.min(1, area.clientWidth / A4_WIDTH_PX);
      setScale(next);
      setHeight(sheet.offsetHeight * next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="notebook-preview-frame">
      <div ref={areaRef} style={{ height: height || undefined }}>
        <div ref={sheetRef} style={{ transform: `scale(${scale})`, transformOrigin: "top right" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Print-only copy mounted on <body> so application chrome cannot leak into the PDF. */
export function ReminderPreviewPrintPortal({ reminder }: { reminder: Reminder }) {
  return createPortal(
    <div className="notebook-print-root"><ReminderPreviewDocument reminder={reminder} /></div>,
    document.body,
  );
}
