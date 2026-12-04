import { expect, test } from "bun:test";
import { isOmarQuickEntry, parseQuickEntryAmount } from "./omarQuickEntries";

test("Omar register includes only entries made by quick Omar entry", () => {
  expect(isOmarQuickEntry("omar_custody_quick")).toBe(true);
  for (const reference of [null, "custody_daily_111106", "manual", "omar_custody_quick_other"]) {
    expect(isOmarQuickEntry(reference)).toBe(false);
  }
});
test("edit amount keeps decimals and rejects invalid or nonpositive values", () => {
  expect(parseQuickEntryAmount("25.50")).toBe(25.5);
  expect(parseQuickEntryAmount("٢٥٫٥٠")).toBe(25.5);
  expect(parseQuickEntryAmount("25,50")).toBe(25.5);
  for (const raw of ["", "0", "-5", "12abc", "Infinity", "1.2.3"]) expect(parseQuickEntryAmount(raw)).toBeNull();
});