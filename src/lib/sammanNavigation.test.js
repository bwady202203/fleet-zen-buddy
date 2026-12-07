import { expect, test } from "bun:test";
import { getSammanReturnPath } from "./sammanNavigation";

test("Samman return opens the program screen", () => {
  expect(getSammanReturnPath()).toBe("/?tab=samman");
});

test("Samman-only users return to their program home", () => {
  expect(getSammanReturnPath(true)).toBe("/");
});