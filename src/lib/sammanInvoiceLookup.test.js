import { expect, test } from "bun:test";
import { normalizeSammanInvoiceLookup, sammanInvoiceLookupFilter } from "./sammanInvoiceLookup";

test("a document number searches both document and invoice numbers", () => {
  expect(sammanInvoiceLookupFilter(" 8208 ")).toBe('invoice_number.eq."8208",document_number.eq.8208');
});

test("an invoice number keeps the existing exact invoice lookup", () => {
  expect(sammanInvoiceLookupFilter("INV-00000013")).toBe('invoice_number.eq."INV-00000013"');
});

test("Arabic digits can retrieve a document number", () => {
  expect(normalizeSammanInvoiceLookup("٨٢٠٨")).toBe("8208");
  expect(sammanInvoiceLookupFilter("٨٢٠٨")).toContain("document_number.eq.8208");
});
