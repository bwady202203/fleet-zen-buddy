import { expect, test } from "bun:test";
import { cleanClientInput, clientInputError, clientKey, parseClientPrice, cleanClientPrice, clientPriceError } from "./transportClients";

test("a client needs a name and cannot repeat an existing client", () => {
  const others = new Set([clientKey("شركة  الخليج")]);
  expect(clientInputError(cleanClientInput({ name: "  " }), others)).toBe("اسم العميل مطلوب");
  expect(clientInputError(cleanClientInput({ name: " شركة الخليج " }), others)).toBe("هذا العميل مسجل بالفعل");
  expect(clientInputError(cleanClientInput({ name: "مصنع النخبة", phone: "0500000000" }), others)).toBe("");
});

test("a client price is a non-negative number and keeps decimals", () => {
  expect(parseClientPrice("12,5")).toBe(12.5);
  expect(parseClientPrice("٤٥٫٧٥")).toBe(45.75);
  expect(parseClientPrice("0")).toBe(0);
  expect(parseClientPrice("-5")).toBeNull();
  expect(parseClientPrice("abc")).toBeNull();
  expect(parseClientPrice("")).toBeNull();
});

test("a service or product is priced once per client", () => {
  const others = new Set([clientKey("نقل رمل")]);
  expect(clientPriceError(cleanClientPrice({ item_name: "نقل  رمل", price: "10" }), others)).toBe("هذا الصنف مسجل لهذا العميل بالفعل");
  expect(clientPriceError(cleanClientPrice({ item_name: "", price: "10" }), others)).toBe("اسم الخدمة أو المنتج مطلوب");
  expect(clientPriceError(cleanClientPrice({ item_name: "بحص", unit: "طن", price: "x" }), others)).toBe("أدخل سعرًا صحيحًا لا يقل عن صفر");
  expect(clientPriceError(cleanClientPrice({ item_name: "بحص", unit: "طن", price: "38.5" }), others)).toBe("");
});

test("a client keeps company details: valid email and non-negative commissions", () => {
  const none = new Set();
  const base = { name: "مصنع النخبة" };
  expect(clientInputError(cleanClientInput({ ...base, email: "bad-email" }), none)).toBe("البريد الإلكتروني غير صحيح");
  expect(clientInputError(cleanClientInput({ ...base, driver_commission: "-5" }), none)).toBe("عمولة السائق يجب أن تكون رقمًا لا يقل عن صفر");
  expect(clientInputError(cleanClientInput({ ...base, delivery_commission: "abc" }), none)).toBe("عمولة التوصيل يجب أن تكون رقمًا لا يقل عن صفر");
  expect(clientInputError(cleanClientInput({ ...base, email: " a@b.sa ", commercial_registration: "1010", driver_commission: "2,5", delivery_commission: "" }), none)).toBe("");
});
