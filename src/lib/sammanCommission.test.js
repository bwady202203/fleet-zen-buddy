import { expect, test } from "bun:test";
import { calculateSammanCommission, sammanNetTons } from "./sammanCommission";

const rules = [
  { min_weight: 0, max_weight: 25, amount: 40 },
  { min_weight: 25, max_weight: null, amount: 60 },
  { min_weight: 0, max_weight: 25, amount: 90, from_location: "ينبع", to_location: "الدمام" },
];

test("net weight in kilograms is converted to tons", () => {
  expect(sammanNetTons("15000", "39500")).toBe(24.5);
});

test("commission follows the weight range of the net weight", () => {
  expect(calculateSammanCommission("15000", "39500", rules)).toBe(40);
  expect(calculateSammanCommission("15000", "40000", rules)).toBe(60);
});

test("a rule for the chosen route wins over the general rule", () => {
  expect(calculateSammanCommission("15000", "39500", rules, "ينبع", "الدمام")).toBe(90);
});

test("no commission without a positive net weight or a matching rule", () => {
  expect(calculateSammanCommission("", "39500", rules)).toBeNull();
  expect(calculateSammanCommission("20000", "20000", rules)).toBeNull();
  expect(calculateSammanCommission("15000", "39500", [])).toBeNull();
});
