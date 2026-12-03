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

import { normalizeTableRows as nr2 } from "./personalReminders";
import { test as t2, expect as e2 } from "bun:test";
t2("table keeps extra rows up to 100, minimum 4", () => {
  e2(nr2(Array(7).fill({ label: "a", value: "1" })).length).toBe(7);
  e2(nr2([]).length).toBe(4);
  e2(nr2(Array(150).fill({})).length).toBe(100);
});
