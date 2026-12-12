import { expect, test } from "bun:test";
import { sammanApprovalSchema } from "./sammanApprovalValidation";

const draft = { invoice_number: "INV-25", shipment_number: "1", entry_date: "2026-12-07T10:00", exit_date: "", company_id: "", client_id: "", supplier_id: "", material_type_id: "", driver_id: "", kilometers: "12,5", net_weight: "10,5" };
test("invoice lookup and approval require an invoice number", () => {
  expect(sammanApprovalSchema.safeParse({ ...draft, invoice_number: " " }).success).toBe(false);
});
test("approval keeps decimal values", () => {
  const result = sammanApprovalSchema.parse(draft);
  expect(result.kilometers).toBe(12.5);
  expect(result.net_weight).toBe(10.5);
});
test("approval rejects a negative net weight", () => {
  expect(sammanApprovalSchema.safeParse({ ...draft, net_weight: "-1" }).success).toBe(false);
});
test("approval rejects departure before arrival", () => {
  expect(sammanApprovalSchema.safeParse({ ...draft, exit_date: "2026-12-06T10:00" }).success).toBe(false);
});