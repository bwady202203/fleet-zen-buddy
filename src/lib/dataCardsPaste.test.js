import { expect, test } from "bun:test";
import { parseDataCardsPaste } from "./dataCardsPaste.ts";
test("Excel rows preserve leading zeroes and map all six columns", () => {
  expect(parseDataCardsPaste("اسم\t0012\tpass\t05001\tإدارية\tملاحظة\r\nثاني\t0003\t\t\t\t\r\n")).toEqual([
    { title: "اسم", number: "0012", secret: "pass", phone: "05001", category: "إدارية", notes: "ملاحظة" },
    { title: "ثاني", number: "0003", secret: "", phone: "", category: "عام", notes: "" },
  ]);
});
test("quoted multiline cells and escaped quotes remain one row", () => {
  expect(parseDataCardsPaste('اسم\t1\t\t\tعام\t"سطر أول\nسطر ""ثان"""')[0].notes).toBe('سطر أول\nسطر "ثان"');
});
test("blank input adds no rows and extra columns cannot silently lose data", () => {
  expect(parseDataCardsPaste("\n\t\n")).toEqual([]);
  expect(() => parseDataCardsPaste("a\tb\tc\td\te\tf\tg")).toThrow();
  expect(() => parseDataCardsPaste('"unfinished')).toThrow();
});
test("vertical values fill columns horizontally rather than separate rows", () => {
  expect(parseDataCardsPaste("اسم\n0012\npass\n05001\nإدارية\nملاحظة\n")).toEqual([
    { title: "اسم", number: "0012", secret: "pass", phone: "05001", category: "إدارية", notes: "ملاحظة" },
  ]);
});
test("vertical lists wrap after six columns and preserve internal empty fields", () => {
  expect(parseDataCardsPaste("أول\n0001\n\n05001\nعام\nملاحظة\nثاني\n0002")).toEqual([
    { title: "أول", number: "0001", secret: "", phone: "05001", category: "عام", notes: "ملاحظة" },
    { title: "ثاني", number: "0002", secret: "", phone: "", category: "عام", notes: "" },
  ]);
});