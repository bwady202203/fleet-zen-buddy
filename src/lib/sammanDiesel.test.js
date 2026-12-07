import { expect, test } from "bun:test";
import { duplicateVehicleNames, vehicleOptionLabel, dieselSettingSchema, dieselAmountSchema, dieselValueForCity, clientDieselDestination, parseDieselExcelPaste } from "./sammanDiesel";

test("each vehicle has a distinct diesel value for Dammam, Jubail and Riyadh", () => {
  const row = { dammam_amount: 120, jubail_amount: 180, riyadh_amount: 400, other_amount: 90 };
  expect(dieselValueForCity(row, "dammam")).toBe(120);
  expect(dieselValueForCity(row, "jubail")).toBe(180);
  expect(dieselValueForCity(row, "riyadh")).toBe(400);
  expect(dieselValueForCity(row, "other")).toBeNull();
});
test("missing diesel settings stay unspecified and zero remains a valid value", () => {
  expect(dieselValueForCity(null, "dammam")).toBeNull();
  expect(dieselValueForCity({ dammam_amount: 0 }, "dammam")).toBe(0);
  expect(dieselValueForCity({ dammam_amount: 120 }, "unknown")).toBeNull();
});
test("diesel values accept decimals, reject negatives and preserve unset cells", () => {
  expect(dieselAmountSchema.parse("125.50")).toBe(125.5);
  expect(dieselAmountSchema.parse("١٢٥٫٥٠")).toBe(125.5);
  expect(dieselAmountSchema.parse("")).toBeNull();
  expect(dieselAmountSchema.safeParse("-1").success).toBe(false);
  expect(dieselAmountSchema.safeParse("1.234").success).toBe(false);
});
test("a diesel settings row requires a vehicle name", () => {
  expect(dieselSettingSchema.safeParse({ vehicle_name: " ", vehicle_type: "", dammam_amount: "", jubail_amount: "", riyadh_amount: "" }).success).toBe(false);
});
test("selecting the client automatically determines arrival from that client's settings", () => {
  const settings = { "عميل الدمام": "dammam", "عميل الرياض": "riyadh" };
  expect(clientDieselDestination("عميل الدمام", settings)).toBe("الدمام");
  expect(clientDieselDestination("عميل الرياض", settings)).toBe("الرياض");
  expect(clientDieselDestination("عميل بلا موقع", settings)).toBe("غير محدد");
});
test("Excel rows preserve vehicle identifiers, decimal strings and empty diesel cells", () => {
  expect(parseDieselExcelPaste("00123\tتريلا\t125.50\t\t400\r\n00234\t\t١٢٥٫٥٠\t180\t\r\n")).toEqual([
    ["00123", "تريلا", "125.50", "", "400"], ["00234", "", "١٢٥٫٥٠", "180", ""],
  ]);
});
test("Excel paste supports a partial range anchored at a city column", () => {
  expect(parseDieselExcelPaste("125.50\t180\t400\n150\t200\t450", 2)).toEqual([["125.50", "180", "400"], ["150", "200", "450"]]);
  expect(() => parseDieselExcelPaste("1\t2\t3", 3)).toThrow();
});
test("Excel paste skips a copied table header and handles quoted names", () => {
  expect(parseDieselExcelPaste('اسم السيارة\tنوع السيارة\tالدمام\tالجبيل\tالرياض\n"سيارة خاصة"\tقلاب\t120\t180\t400')).toEqual([["سيارة خاصة", "قلاب", "120", "180", "400"]]);
});test("vehicle type is free text and shows beside the vehicle number in shipment choices", () => {
  const parsed = dieselSettingSchema.parse({ vehicle_name: "1234 أ ب ج", vehicle_type: " تريلا ", dammam_amount: "", jubail_amount: "", riyadh_amount: "" });
  expect(parsed.vehicle_type).toBe("تريلا");
  expect(vehicleOptionLabel(parsed)).toBe("1234 أ ب ج — تريلا");
  expect(vehicleOptionLabel({ vehicle_name: "5678", vehicle_type: null })).toBe("5678");
});
test("bulk save rejects the same vehicle number entered twice", () => {
  expect(duplicateVehicleNames(["1042", " 1042 ", "2971"])).toEqual(["1042"]);
  expect(duplicateVehicleNames(["1042", "2971"])).toEqual([]);
});
