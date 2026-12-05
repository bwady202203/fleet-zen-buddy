import { expect, test } from "bun:test";
import { LOADS_MANAGEMENT_PATH, getJournalEntryEditPath } from "./registerNavigation";

test("loads register returns to loads management", () => {
  expect(LOADS_MANAGEMENT_PATH).toBe("/loads");
});

test("ledger editing targets the saved journal entry rather than a new entry", () => {
  expect(getJournalEntryEditPath("entry-123")).toBe("/accounting/journal-entries?id=entry-123");
});