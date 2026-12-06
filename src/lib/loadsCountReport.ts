export type Period = "day" | "month" | "year";
export interface CountLoad { load_number: string | null; date: string | null; company_name: string | null }
export interface CountRow { company: string; counts: Record<string, number>; total: number }

export const periodKey = (date: string | null, period: Period): string => {
  if (!date) return "بدون تاريخ";
  const d = date.slice(0, 10);
  return period === "day" ? d : period === "month" ? d.slice(0, 7) : d.slice(0, 4);
};

/** Filters by load-number substring and counts loads per company per period. */
export const buildLoadsCountReport = (loads: CountLoad[], period: Period, loadNumber = "") => {
  const q = loadNumber.trim().toLowerCase();
  const filtered = q ? loads.filter((l) => (l.load_number ?? "").toLowerCase().includes(q)) : loads;
  const periods = new Set<string>();
  const map = new Map<string, CountRow>();
  for (const l of filtered) {
    const company = l.company_name?.trim() || "بدون شركة";
    const key = periodKey(l.date, period);
    periods.add(key);
    const row = map.get(company) ?? { company, counts: {}, total: 0 };
    row.counts[key] = (row.counts[key] ?? 0) + 1;
    row.total += 1;
    map.set(company, row);
  }
  const rows = [...map.values()].sort((a, b) => b.total - a.total || a.company.localeCompare(b.company, "ar"));
  const columns = [...periods].sort();
  const columnTotals = Object.fromEntries(columns.map((c) => [c, rows.reduce((s, r) => s + (r.counts[c] ?? 0), 0)]));
  return { rows, columns, columnTotals, total: filtered.length };
};
