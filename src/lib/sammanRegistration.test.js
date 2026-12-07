import { expect, test } from "bun:test";
import { canSaveSammanShipment, normalizeSammanPreviousSerial } from "./sammanRegistration";
test("Samman registration needs no manual invoice, PDF, or previous serial", () => {
  expect(canSaveSammanShipment({ organizationId: "org", clientId: "client", materialId: "material", invoice: { tons: 25, amount: 3137.5 }, loadingPrice: false })).toBe(true);
  expect(normalizeSammanPreviousSerial(undefined)).toBeNull();
  expect(normalizeSammanPreviousSerial("")).toBeNull();
});
test("automatic pricing must remain ready before registering", () => {
  expect(canSaveSammanShipment({ organizationId: "org", clientId: "client", materialId: "material", invoice: null, loadingPrice: false })).toBe(false);
});