import { expect, test } from "bun:test";
import { reminderSchema } from "./personalReminders";

test("reminders require a nonempty title", () => {
  expect(reminderSchema.safeParse({ title: "  ", details: "", remindAt: "" }).success).toBe(false);
  expect(reminderSchema.parse({ title: " تذكير ", details: "", remindAt: "" }).title).toBe("تذكير");
});
test("reminder dates are optional but invalid dates are rejected", () => {
  expect(reminderSchema.safeParse({ title: "مراجعة", details: "", remindAt: "" }).success).toBe(true);
  expect(reminderSchema.safeParse({ title: "مراجعة", details: "", remindAt: "invalid" }).success).toBe(false);
});
import { normalizeTableRows, sumTableRows } from "./personalReminders";
test("table totals add numeric values and skip text", () => {
  const rows = normalizeTableRows([{ label: "أ", value: "100" }, { label: "ب", value: "٢٥٫٥" }, { label: "ج", value: "نص" }, { label: "د", value: "1,000" }]);
  expect(sumTableRows(rows)).toBe(1125.5);
});
test("tables always have four rows", () => {
  expect(normalizeTableRows(null)).toHaveLength(4);
});
