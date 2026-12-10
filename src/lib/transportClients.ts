export type ClientInput = { name: string; phone: string; tax_number: string; address: string; notes: string };
export type ClientPriceInput = { item_name: string; unit: string; price: string };
export const CLIENT_LIMITS = { name: 100, phone: 30, tax_number: 30, address: 200, notes: 500, item_name: 100, unit: 30 } as const;

const tidy = (value: string | undefined) => (value ?? "").trim().replace(/\s+/g, " ");
/** Names that differ only by spacing or letter case are the same client or item. */
export const clientKey = (name: string) => tidy(name).toLowerCase();

export function cleanClientInput(input: Partial<ClientInput>): ClientInput {
  return { name: tidy(input.name), phone: tidy(input.phone), tax_number: tidy(input.tax_number), address: tidy(input.address), notes: (input.notes ?? "").trim() };
}

export function clientInputError(input: ClientInput, otherKeys: Set<string>): string {
  if (!input.name) return "اسم العميل مطلوب";
  if (input.name.length > CLIENT_LIMITS.name) return `اسم العميل لا يزيد عن ${CLIENT_LIMITS.name} حرف`;
  if (input.phone.length > CLIENT_LIMITS.phone) return `رقم الجوال لا يزيد عن ${CLIENT_LIMITS.phone} خانة`;
  if (input.tax_number.length > CLIENT_LIMITS.tax_number) return `الرقم الضريبي لا يزيد عن ${CLIENT_LIMITS.tax_number} خانة`;
  if (input.address.length > CLIENT_LIMITS.address) return `العنوان لا يزيد عن ${CLIENT_LIMITS.address} حرف`;
  if (input.notes.length > CLIENT_LIMITS.notes) return `الملاحظات لا تزيد عن ${CLIENT_LIMITS.notes} حرف`;
  if (otherKeys.has(clientKey(input.name))) return "هذا العميل مسجل بالفعل";
  return "";
}

/** Accepts Arabic digits and a comma as the decimal mark; null when not a valid non-negative price. */
export function parseClientPrice(raw: string): number | null {
  const text = raw.trim().replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[,٫]/g, ".");
  if (!/^\d+(\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function cleanClientPrice(input: Partial<ClientPriceInput>): ClientPriceInput {
  return { item_name: tidy(input.item_name), unit: tidy(input.unit), price: (input.price ?? "").trim() };
}

export function clientPriceError(input: ClientPriceInput, otherItemKeys: Set<string>): string {
  if (!input.item_name) return "اسم الخدمة أو المنتج مطلوب";
  if (input.item_name.length > CLIENT_LIMITS.item_name) return `اسم الصنف لا يزيد عن ${CLIENT_LIMITS.item_name} حرف`;
  if (input.unit.length > CLIENT_LIMITS.unit) return `الوحدة لا تزيد عن ${CLIENT_LIMITS.unit} حرف`;
  if (parseClientPrice(input.price) === null) return "أدخل سعرًا صحيحًا لا يقل عن صفر";
  if (otherItemKeys.has(clientKey(input.item_name))) return "هذا الصنف مسجل لهذا العميل بالفعل";
  return "";
}
