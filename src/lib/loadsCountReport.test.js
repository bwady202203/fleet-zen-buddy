import { describe, expect, it } from "bun:test";
import { buildLoadsCountReport } from "./loadsCountReport.ts";
const loads = [
  { load_number: "A100", date: "2026-11-01", company_name: "X" },
  { load_number: "A101", date: "2026-11-20", company_name: "X" },
  { load_number: "B200", date: "2026-12-02", company_name: "Y" },
];
describe("loads count report", () => {
  it("counts per company per month", () => {
    const r = buildLoadsCountReport(loads, "month");
    expect(r.rows.find((x) => x.company === "X").counts["2026-11"]).toBe(2);
    expect(r.columnTotals["2026-12"]).toBe(1);
    expect(r.total).toBe(3);
  });
  it("filters by load number", () => {
    const r = buildLoadsCountReport(loads, "day", "b2");
    expect(r.total).toBe(1);
    expect(r.rows[0].company).toBe("Y");
  });
});
