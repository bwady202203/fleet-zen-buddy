import { expect, test } from "bun:test";
import { isDeletionConfirmationCodeValid, isOmarCustodyCodeValid } from "./confirmationCodes";

test("deletion confirmation accepts the replacement code and rejects the previous code", () => {
  expect(isDeletionConfirmationCodeValid("474747")).toBe(true);
  for (const code of ["141414", "202020", "4", "", "47474", "4747470"]) {
    expect(isDeletionConfirmationCodeValid(code)).toBe(false);
  }
});

test("Omar custody accepts the replacement code and rejects the previous code", () => {
  expect(isOmarCustodyCodeValid("474747")).toBe(true);
  for (const code of ["202020", "141414", "4", "", "47474", "4747470"]) {
    expect(isOmarCustodyCodeValid(code)).toBe(false);
  }
});