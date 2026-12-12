import { expect, test } from "bun:test";
import { calculateSammanCommission, sammanNetTons, sammanApprovalRoute } from "./sammanCommission";

const rules = [
  { min_weight: 0, max_weight: 25, amount: 40 },
  { min_weight: 25, max_weight: null, amount: 60 },
  { min_weight: 0, max_weight: 25, amount: 90, from_location: "ينبع", to_location: "الدمام" },
];

test("approval always starts at كسارات الصمان", () => {
  expect(sammanApprovalRoute({ diesel_city: "dammam" }).from).toBe("مجمع كسارات الصمان (كوبري 200)");
});

test("approval destination is the client's registered city", () => {
  expect(sammanApprovalRoute({ diesel_city: "dammam" }).to).toBe("الدمام");
  expect(sammanApprovalRoute({ diesel_city: "jubail" }).to).toBe("جبيل");
  expect(sammanApprovalRoute({ diesel_city: "riyadh" }).to).toBe("الرياض");
});

test("a client with no registered destination never inherits the previous client's route", () => {
  expect(sammanApprovalRoute().to).toBe("");
  expect(sammanApprovalRoute({ diesel_city: null }).to).toBe("");
});

test("automatic route matches the registered crusher-to-Jubail commission", () => {
  const route = sammanApprovalRoute({ diesel_city: "jubail" });
  expect(calculateSammanCommission("46000", [{ min_weight: 0, max_weight: 55, amount: 90,
    from_location: "مجمع كسارات الصمان (كوبري 200)", to_location: "جبيل" }], route.from, route.to)).toBe(90);
});

test("net weight in kilograms is converted to tons", () => {
  expect(sammanNetTons("24500")).toBe(24.5);
});

test("commission follows the weight range of the net weight", () => {
  expect(calculateSammanCommission("24500", rules)).toBe(40);
  expect(calculateSammanCommission("25000", rules)).toBe(60);
});

test("a rule for the chosen route wins over the general rule", () => {
  expect(calculateSammanCommission("24500", rules, "ينبع", "الدمام")).toBe(90);
});

test("no commission without a positive net weight or a matching rule", () => {
  expect(calculateSammanCommission("", rules)).toBeNull();
  expect(calculateSammanCommission("0", rules)).toBeNull();
  expect(calculateSammanCommission("24500", [])).toBeNull();
});
