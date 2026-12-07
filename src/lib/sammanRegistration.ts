/** Invoice numbers are automatic; issuance requires an available serial. A missing material price no longer blocks saving (value becomes 0). */
export function isSammanSerialAvailable(code: string, available: string[]) {
  return /^\d{8}$/.test(code.trim()) && available.includes(code.trim());
}
export function canSaveSammanShipment(input: {
  organizationId: string | null;
  clientId: string | undefined;
  materialId: string | undefined;
  invoice: { tons: number; amount: number } | null;
  loadingPrice: boolean;
  serialAvailable: boolean;
}) {
  return Boolean(input.organizationId && input.clientId && input.materialId && !input.loadingPrice && input.serialAvailable);
}
export function normalizeSammanPreviousSerial(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}