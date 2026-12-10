import { expect, test } from "bun:test";
import { transportLoadQR } from "./transportLoadQR";

test("QR contains all transport load data without changing saved values", () => {
  const load = { client_name: "عميل النقل", supplier_name: "مورد النقل", driver_name: "محمد", vehicle_number: "00123", invoice_number: "261019", loading_date: "2026-12-10", delivery_date: "2026-12-11", from_location: "ينبع", to_location: "الدمام", delivery_weight: 42.5, commission: 250 };
  const data = JSON.parse(transportLoadQR(load, "شركة الرمال"));
  expect(data).toEqual({ "المستند": "حمولة نقل", "الشركة": "شركة الرمال", "الحالة": "محفوظة", "العميل": "عميل النقل", "المورد": "مورد النقل", "اسم السائق": "محمد", "رقم السيارة": "00123", "رقم الفاتورة": "261019", "تاريخ التحميل": "2026-12-10", "تاريخ التسليم": "2026-12-11", "من موقع": "ينبع", "إلى موقع": "الدمام", "وزن التسليم (طن)": 42.5, "عمولة السائق (ريال)": 250 });
});

test("QR identifies unsaved drafts and preserves missing commission", () => {
  const load = { client_name: null, supplier_name: "", driver_name: "", vehicle_number: "", invoice_number: "", loading_date: "", delivery_date: "", from_location: null, to_location: null, delivery_weight: "42.5", commission: null, isDraft: true };
  const data = JSON.parse(transportLoadQR(load, "شركة الرمال"));
  expect(data["الحالة"]).toBe("مسودة");
  expect(data["العميل"]).toBe("");
  expect(data["عمولة السائق (ريال)"]).toBe("");
  expect(data["وزن التسليم (طن)"]).toBe("42.5");
});