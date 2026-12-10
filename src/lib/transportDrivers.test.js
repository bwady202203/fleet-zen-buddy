import { expect, test } from "bun:test";
import { mergeDriverNames } from "./transportDrivers";

test("drivers from both directories appear once each, sorted", () => {
  expect(mergeDriverNames(["سعيد", "Ali"], ["ali ", "  خالد", "", null])).toEqual(["خالد", "سعيد", "Ali"]);
});

test("a driver registered only in the transport directory is kept", () => {
  expect(mergeDriverNames(["محمد"], [])).toEqual(["محمد"]);
});

import { driverInputError, parseDriverPaste, removeSelectedDrivers, validateDriverSheet } from "./transportDrivers";

test("sheet edits and new drivers cannot duplicate an unchanged driver's name", () => {
  expect(validateDriverSheet([
    { name: "أحمد", vehicle_number: "001", vehicle_type: "تريلا" },
    { name: " أحمد ", vehicle_number: "002", vehicle_type: "قلاب" },
    { name: "خالد", vehicle_number: "003", vehicle_type: "" },
  ])).toEqual(["هذا السائق مسجل بالفعل", "هذا السائق مسجل بالفعل", null]);
});

test("existing duplicate drivers do not block editing another driver, but a changed name cannot join them", () => {
  const rows = [
    { name: "شوكت", vehicle_number: "", vehicle_type: "" },
    { name: "شوكت", vehicle_number: "", vehicle_type: "" },
    { name: "خالد", vehicle_number: "123", vehicle_type: "تريلا" },
  ];
  expect(validateDriverSheet(rows, [false, false, true])).toEqual([null, null, null]);
  expect(validateDriverSheet([...rows.slice(0, 2), { ...rows[2], name: "شوكت" }], [false, false, true])).toEqual([null, null, "هذا السائق مسجل بالفعل"]);
});

test("bulk deletion removes only confirmed drivers once and keeps failed IDs for retry", async () => {
  const called = [];
  const result = await removeSelectedDrivers(["driver-1", "driver-2", "driver-1", "driver-3"], async id => {
    called.push(id);
    if (id === "driver-2") throw new Error("denied");
  });
  expect(called).toEqual(["driver-1", "driver-2", "driver-3"]);
  expect(result).toEqual({ removed: ["driver-1", "driver-3"], failed: ["driver-2"] });
});

test("rows pasted from Excel become drivers with vehicle number and vehicle type", () => {
  const { rows, skipped } = parseDriverPaste("اسم السائق\tرقم السيارة\tنوع المركبة\r\n أحمد  علي \t1234 ABC\tتريلا\nخالد\n\n", []);
  expect(rows).toEqual([
    { name: "أحمد علي", vehicle_number: "1234 ABC", vehicle_type: "تريلا" },
    { name: "خالد", vehicle_number: "", vehicle_type: "" },
  ]);
  expect(skipped).toEqual([]);
});

test("pasted drivers already registered or repeated in the paste are skipped", () => {
  const { rows, skipped } = parseDriverPaste("سعيد\t1\nمحمد\t2\nمحمد \t3\n\t9", ["سعيد"]);
  expect(rows).toEqual([{ name: "محمد", vehicle_number: "2", vehicle_type: "" }]);
  expect(skipped.map(item => item.reason)).toEqual(["هذا السائق مسجل بالفعل", "هذا السائق مسجل بالفعل", "اسم السائق مطلوب"]);
});

test("a driver needs a name and cannot take another driver's name", () => {
  const input = { name: "", vehicle_number: "", vehicle_type: "" };
  expect(driverInputError(input, new Set())).toBe("اسم السائق مطلوب");
  expect(driverInputError({ ...input, name: "Ali" }, new Set(["ali"]))).toBe("هذا السائق مسجل بالفعل");
  expect(driverInputError({ ...input, name: "Ali" }, new Set())).toBeNull();
});

test("choosing a driver gives the vehicle number registered on the drivers screen", async () => {
  const { driverVehicleNumber } = await import("./transportDrivers");
  const drivers = [
    { driver_name: "شوكت", vehicle_number: null, is_hidden: true },
    { driver_name: "أحمد  علي", vehicle_number: " 1234 ", is_hidden: false },
    { driver_name: "خالد", vehicle_number: null, is_hidden: false },
  ];
  expect(driverVehicleNumber(drivers, "أحمد علي")).toBe("1234");
  expect(driverVehicleNumber(drivers, "خالد")).toBe("");
  expect(driverVehicleNumber(drivers, "غير مسجل")).toBeNull();
  expect(driverVehicleNumber(drivers, "")).toBeNull();
});
