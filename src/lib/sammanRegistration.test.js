import { expect, test } from "bun:test";
import { canSaveSammanShipment, normalizeSammanPreviousSerial, isSammanSerialAvailable } from "./sammanRegistration";
const ready = { organizationId: "org", clientId: "client", materialId: "material", invoice: { tons: 25, amount: 3137.5 }, loadingPrice: false, serialAvailable: true };
test("Samman registration requires an available serial without a manual invoice or PDF", () => {
  expect(canSaveSammanShipment(ready)).toBe(true);
  expect(canSaveSammanShipment({ ...ready, serialAvailable: false })).toBe(false);
  expect(normalizeSammanPreviousSerial(undefined)).toBeNull();
  expect(normalizeSammanPreviousSerial("")).toBeNull();
});
test("automatic pricing must remain ready before registering", () => {
  expect(canSaveSammanShipment({ ...ready, invoice: null })).toBe(false);
});
test("only an eight digit serial in the available pool unlocks the form", () => {
  expect(isSammanSerialAvailable("12345678", ["12345678"])).toBe(true);
  expect(isSammanSerialAvailable("12345678", [])).toBe(false);
  expect(isSammanSerialAvailable("1234567", ["1234567"])).toBe(false);
});