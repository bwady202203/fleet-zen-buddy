export const ACCOUNTING_WORKSPACES = [
  { key: "namariq", name: "نمارق الريادة" },
  { key: "sultan", name: "سلطان حمد الجهني" },
  { key: "raji", name: "مؤسسة راجي حمد الجهني" },
] as const;

export const WORKSPACE_SCREENS = [
  { key: "accounts", title: "شجرة الحسابات" },
  { key: "ledger", title: "دفتر الأستاذ" },
  { key: "journals", title: "القيود اليومية" },
  { key: "trial-balance", title: "ميزان المراجعة" },
] as const;

export const ACCOUNT_TYPES = [
  { key: "asset", name: "أصول" }, { key: "liability", name: "التزامات" },
  { key: "equity", name: "حقوق ملكية" }, { key: "revenue", name: "إيرادات" },
  { key: "expense", name: "مصروفات" },
];

export type WorkspaceLineDraft = { account_id: string; debit: string; credit: string; description: string };
export const emptyWorkspaceLine = (): WorkspaceLineDraft => ({ account_id: "", debit: "", credit: "", description: "" });

/** Decimal input stays text; validate exact cents only at save time. */
export function workspaceAmountCents(raw: string): number | null {
  const normalized = raw.trim().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[,٫]/g, ".");
  if (!normalized) return 0;
  if (!/^\d+(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [whole, fraction = ""] = normalized.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(cents) ? cents : null;
}

export function validateWorkspaceJournal(lines: WorkspaceLineDraft[], eligibleAccounts: string[]): string | null {
  if (lines.length < 2 || lines.length > 100) return "القيد يحتاج من سطرين إلى مئة سطر";
  let debit = 0, credit = 0;
  for (const line of lines) {
    if (!eligibleAccounts.includes(line.account_id)) return "اختر حسابًا نهائيًا من هذا القسم لكل سطر";
    const d = workspaceAmountCents(line.debit), c = workspaceAmountCents(line.credit);
    if (d === null || c === null || !((d > 0 && c === 0) || (c > 0 && d === 0))) return "أدخل مبلغًا صحيحًا بخانتين عشريتين في المدين أو الدائن لكل سطر";
    if (line.description.length > 500) return "بيان السطر لا يتجاوز 500 حرف";
    debit += d; credit += c;
  }
  return debit === credit ? null : "القيد غير متوازن: المدين يجب أن يساوي الدائن";
}

export type WorkspaceMovement = { id: string; date: string; entry_number: string; description: string; debit: number; credit: number };
export function workspaceLedger(movements: WorkspaceMovement[], from: string, to: string) {
  const ordered = [...movements].sort((a, b) => a.date.localeCompare(b.date) || a.entry_number.localeCompare(b.entry_number) || a.id.localeCompare(b.id));
  let balance = ordered.filter((m) => from && m.date < from).reduce((s, m) => s + Math.round(m.debit * 100) - Math.round(m.credit * 100), 0);
  const opening = balance / 100;
  const rows = ordered.filter((m) => (!from || m.date >= from) && (!to || m.date <= to)).map((m) => {
    balance += Math.round(m.debit * 100) - Math.round(m.credit * 100);
    return { ...m, balance: balance / 100 };
  });
  return { opening, rows, closing: balance / 100 };
}