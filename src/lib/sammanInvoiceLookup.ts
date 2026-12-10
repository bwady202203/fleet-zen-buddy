const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
const persianDigits = "۰۱۲۳۴۵۶۷۸۹";

export function normalizeSammanInvoiceLookup(value: string) {
  return value.trim()
    .replace(/[٠-٩]/g, digit => String(arabicDigits.indexOf(digit)))
    .replace(/[۰-۹]/g, digit => String(persianDigits.indexOf(digit)));
}

export function sammanInvoiceLookupFilter(value: string) {
  const lookup = normalizeSammanInvoiceLookup(value);
  if (!lookup) return null;
  const escaped = lookup.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const invoiceFilter = `invoice_number.eq."${escaped}"`;
  return /^\d+$/.test(lookup) && Number.isSafeInteger(Number(lookup))
    ? `${invoiceFilter},document_number.eq.${lookup}`
    : invoiceFilter;
}
