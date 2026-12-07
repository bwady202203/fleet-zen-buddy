import { expect, test } from "bun:test";
import { clientMaterialPriceSchema, calculateSammanInvoice } from "./sammanPricing";

test("client material prices keep decimal amounts", () => {
  expect(clientMaterialPriceSchema.parse("12,75")).toBe(12.75);
  expect(clientMaterialPriceSchema.parse("12.50")).toBe(12.5);
});
test("missing price is not a zero price", () => {
  expect(clientMaterialPriceSchema.safeParse("").success).toBe(false);
  expect(clientMaterialPriceSchema.parse("0")).toBe(0);
});
test("negative client material prices are rejected", () => {
  expect(clientMaterialPriceSchema.safeParse("-1").success).toBe(false);
});
test("invoice equals ton price multiplied by net weight in tons", () => {
  expect(calculateSammanInvoice(125.5, 10000, 35000)).toEqual({ tons: 25, amount: 3137.5 });
});
test("decimal ton quantities produce rounded invoice totals", () => {
  expect(calculateSammanInvoice(12.75, 1000, 2250)).toEqual({ tons: 1.25, amount: 15.94 });
});
test("invalid weight cannot become a priced invoice", () => {
  expect(calculateSammanInvoice(125, 10000, 9000)).toBeNull();
});