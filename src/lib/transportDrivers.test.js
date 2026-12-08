import { expect, test } from "bun:test";
import { mergeDriverNames } from "./transportDrivers";

test("drivers from both directories appear once each, sorted", () => {
  expect(mergeDriverNames(["سعيد", "Ali"], ["ali ", "  خالد", "", null])).toEqual(["خالد", "سعيد", "Ali"]);
});

test("a driver registered only in the transport directory is kept", () => {
  expect(mergeDriverNames(["محمد"], [])).toEqual(["محمد"]);
});
