import { expect, test } from "bun:test";
import { canPreviewCustodyAmount, custodyDocumentFields } from "./custodyRequestPreview";

test("share preview requires a complete positive amount", () => {
  expect(canPreviewCustodyAmount("5000.25", "2026-12-21")).toBe(true);
  for (const raw of ["", "0", "-1", "5000.", "5000.123", "Infinity"]) {
    expect(canPreviewCustodyAmount(raw, "2026-12-21")).toBe(false);
  }
});

test("saved preview uses the returned record, including normalized description", () => {
  expect(custodyDocumentFields({ amount: 5000, request_date: "2026-12-21", request_number: "CR-2026-1", description: "شراء ديزل" }))
    .toEqual({ amount: 5000, date: "2026-12-21", requestNo: "CR-2026-1", description: "شراء ديزل" });
});