import { format } from "date-fns";

export interface JournalVoucherLine {
  accountCode: string;
  accountName: string;
  description: string;
  branchName?: string;
  costCenterCode?: string;
  costCenterName?: string;
  debit: number;
  credit: number;
}

export interface JournalVoucherEntry {
  universalSerial?: string | null;
  entryNumber: string;
  date: string;
  description: string | null;
  lines: JournalVoucherLine[];
  totalDebit: number;
  totalCredit: number;
}

/** نسخة من قالب طباعة سند القيد في شاشة قيود اليومية */
export default function JournalEntryVoucher({ entry }: { entry: JournalVoucherEntry }) {
  const selectedEntry = entry;
  return (
    <>
            {(() => {
              const LINES_PER_PAGE = 15;
              const lines = selectedEntry.lines;
              const totalPages = Math.max(1, Math.ceil(lines.length / LINES_PER_PAGE));
              const pages = [];

              for (let pageNum = 0; pageNum < totalPages; pageNum++) {
                const startIdx = pageNum * LINES_PER_PAGE;
                const endIdx = Math.min(startIdx + LINES_PER_PAGE, lines.length);
                const pageLines = lines.slice(startIdx, endIdx);
                
                // حساب المجاميع لكل صفحة
                const pageDebit = pageLines.reduce((sum: number, line: any) => sum + (line.debit || 0), 0);
                const pageCredit = pageLines.reduce((sum: number, line: any) => sum + (line.credit || 0), 0);

                pages.push(
                  <div key={pageNum} className="journal-voucher-sheet max-w-4xl mx-auto p-8" dir="rtl">
                    {/* رأس الصفحة */}
                    <div className="text-center mb-6 border-b-2 border-[hsl(var(--statement-line))] pb-4">
                      <h1 className="text-3xl font-bold mb-2 text-[hsl(var(--statement-ink))]">سند قيد يومية</h1>
                      <h2 className="text-xl text-[hsl(var(--statement-muted))]">Journal Entry Voucher</h2>
                    </div>

                    {/* معلومات القيد */}
                    <div className="grid grid-cols-4 gap-4 mb-6 bg-[hsl(var(--statement-soft))] p-4 rounded">
                      <div>
                        <div className="text-sm text-[hsl(var(--statement-muted))]">المسلسل</div>
                        <div className="font-bold text-lg text-[hsl(var(--statement-accent))] font-mono">{selectedEntry.universalSerial || '—'}</div>
                      </div>
                      <div>
                        <div className="text-sm text-[hsl(var(--statement-muted))]">رقم القيد</div>
                        <div className="font-bold text-lg text-[hsl(var(--statement-ink))]">{selectedEntry.entryNumber}</div>
                      </div>
                      <div>
                        <div className="text-sm text-[hsl(var(--statement-muted))]">التاريخ</div>
                        <div className="font-bold text-lg text-[hsl(var(--statement-ink))]">
                          {format(new Date(selectedEntry.date), 'dd/MM/yyyy')}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-[hsl(var(--statement-muted))]">البيان / Description</div>
                        <div className="font-bold text-lg text-[hsl(var(--statement-ink))]">{selectedEntry.description || '-'}</div>
                      </div>
                    </div>

                    {/* جدول السطور */}
                    <table className="journal-voucher-table w-full border-collapse border border-[hsl(var(--statement-line))] mb-4">
                      <colgroup>
                        <col className="journal-voucher-code" /><col className="journal-voucher-account" />
                        <col className="journal-voucher-description" /><col className="journal-voucher-branch" />
                        <col className="journal-voucher-center" /><col className="journal-voucher-amount" />
                        <col className="journal-voucher-amount" />
                      </colgroup>
                      <thead>
                        <tr className="bg-[hsl(var(--statement-soft))] border-b border-[hsl(var(--statement-line))]">
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            رمز الحساب<br/>Account Code
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            اسم الحساب<br/>Account Name
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            البيان<br/>Description
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            الفرع<br/>Branch
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            مركز التكلفة<br/>Cost Center
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            المدين<br/>Debit
                          </th>
                          <th className="border border-[hsl(var(--statement-line))] p-2 text-right text-[hsl(var(--statement-ink))] font-semibold text-sm">
                            الدائن<br/>Credit
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageLines.map((line: any, index: number) => (
                          <tr key={startIdx + index} className="bg-[hsl(var(--statement-paper))]">
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-ink))] text-sm">{line.accountCode}</td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-ink))] text-sm">{line.accountName}</td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-ink))] text-sm">{line.description}</td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-ink))] text-sm">{line.branchName || '-'}</td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-ink))] text-sm">
                              {line.costCenterName ? `${line.costCenterCode ? line.costCenterCode + ' - ' : ''}${line.costCenterName}` : '-'}
                            </td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-accent))] font-bold text-sm">
                              {line.debit > 0 ? line.debit.toLocaleString('ar-SA', { minimumFractionDigits: 2 }) : '-'}
                            </td>
                            <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-credit))] font-bold text-sm">
                              {line.credit > 0 ? line.credit.toLocaleString('ar-SA', { minimumFractionDigits: 2 }) : '-'}
                            </td>
                          </tr>
                        ))}
                        
                        {/* مجموع الصفحة */}
                        <tr className="bg-[hsl(var(--statement-soft))] font-bold border-t-2 border-[hsl(var(--statement-line))]">
                          <td colSpan={5} className="border border-[hsl(var(--statement-line))] p-2 text-left text-[hsl(var(--statement-ink))] text-sm">
                            مجموع الصفحة / Page Total
                          </td>
                          <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-accent))] text-sm">
                            {pageDebit.toLocaleString('ar-SA', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="border border-[hsl(var(--statement-line))] p-2 text-[hsl(var(--statement-credit))] text-sm">
                            {pageCredit.toLocaleString('ar-SA', { minimumFractionDigits: 2 })}
                          </td>
                        </tr>

                        {/* المجموع الكلي في الصفحة الأخيرة فقط */}
                        {pageNum === totalPages - 1 && (
                          <tr className="bg-[hsl(var(--statement-soft))] font-bold text-lg border-t-2 border-[hsl(var(--statement-line))]">
                            <td colSpan={5} className="border border-[hsl(var(--statement-line))] p-3 text-left text-[hsl(var(--statement-ink))]">
                              الإجمالي الكلي / Grand Total
                            </td>
                            <td className="border border-[hsl(var(--statement-line))] p-3 text-[hsl(var(--statement-accent))]">
                              {selectedEntry.totalDebit.toLocaleString('ar-SA', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="border border-[hsl(var(--statement-line))] p-3 text-[hsl(var(--statement-credit))]">
                              {selectedEntry.totalCredit.toLocaleString('ar-SA', { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    {/* التوقيعات في الصفحة الأخيرة فقط */}
                    {pageNum === totalPages - 1 && (
                      <div className="grid grid-cols-3 gap-8 mt-8 pt-6 border-t border-[hsl(var(--statement-line))]">
                        <div className="text-center">
                          <div className="border-t border-[hsl(var(--statement-line))] pt-2 mt-12">
                            <div className="font-bold text-[hsl(var(--statement-ink))]">المحاسب</div>
                            <div className="text-sm text-[hsl(var(--statement-muted))]">Accountant</div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="border-t border-[hsl(var(--statement-line))] pt-2 mt-12">
                            <div className="font-bold text-[hsl(var(--statement-ink))]">المدير المالي</div>
                            <div className="text-sm text-[hsl(var(--statement-muted))]">Financial Manager</div>
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="border-t border-[hsl(var(--statement-line))] pt-2 mt-12">
                            <div className="font-bold text-[hsl(var(--statement-ink))]">المعتمد</div>
                            <div className="text-sm text-[hsl(var(--statement-muted))]">Approved By</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* تذييل الصفحة */}
                    <div className="mt-6 flex justify-between text-sm text-[hsl(var(--statement-muted))] border-t border-[hsl(var(--statement-line))] pt-3">
                      <div>صفحة {pageNum + 1} من {totalPages} | Page {pageNum + 1} of {totalPages}</div>
                      <div>
                        تاريخ الطباعة: {format(new Date(), 'dd/MM/yyyy')} | Print Date: {new Date().toLocaleDateString('en-US')}
                      </div>
                    </div>
                  </div>
                );
              }

              return <>{pages}</>;
            })()}
    </>
  );
}
