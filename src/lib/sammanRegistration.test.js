import { expect, test } from "bun:test";
import { serialsAfterInvoice, canSaveSammanShipment, normalizeSammanPreviousSerial, isSammanSerialAvailable } from "./sammanRegistration";
const ready = { organizationId: "org", clientId: "client", materialId: "material", invoice: { tons: 25, amount: 3137.5 }, loadingPrice: false, serialAvailable: true };
test("disabling the serial feature permits registration without an available serial", () => {
  expect(canSaveSammanShipment({ ...ready, serialEnabled: false, serialAvailable: false })).toBe(true);
  expect(canSaveSammanShipment({ ...ready, serialEnabled: false, organizationId: null })).toBe(false);
});
test("enabling the serial feature enforces the available serial rule", () => {
  expect(canSaveSammanShipment({ ...ready, serialEnabled: true, serialAvailable: false })).toBe(false);
  expect(canSaveSammanShipment({ ...ready, serialEnabled: true })).toBe(true);
});
test("Samman registration requires an available serial without a manual invoice or PDF", () => {
  expect(canSaveSammanShipment(ready)).toBe(true);
  expect(canSaveSammanShipment({ ...ready, serialAvailable: false })).toBe(false);
  expect(normalizeSammanPreviousSerial(undefined)).toBeNull();
  expect(normalizeSammanPreviousSerial("")).toBeNull();
});
test("automatic pricing must remain ready before registering", () => {
  expect(canSaveSammanShipment({ ...ready, invoice: null })).toBe(true);
});
test("only an eight digit serial in the available pool unlocks the form", () => {
  expect(isSammanSerialAvailable("12345678", ["12345678"])).toBe(true);
  expect(isSammanSerialAvailable("12345678", [])).toBe(false);
  expect(isSammanSerialAvailable("1234567", ["1234567"])).toBe(false);
});test("a single-use serial is consumed by its invoice while a multi-use serial stays available", () => {
  expect(serialsAfterInvoice(["11111111", "22222222"], "11111111", [], "33333333")).toEqual(["22222222", "33333333"]);
  expect(serialsAfterInvoice(["11111111", "22222222"], "11111111", ["11111111"], "33333333")).toEqual(["11111111", "22222222", "33333333"]);
});
