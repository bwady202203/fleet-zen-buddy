/** Invoice numbers are automatic; Samman no longer requires a PDF or previous serial. */
export function canSaveSammanShipment(input: {
  organizationId: string | null;
  clientId: string | undefined;
  materialId: string | undefined;
  invoice: { tons: number; amount: number } | null;
  loadingPrice: boolean;
}) {
  return Boolean(input.organizationId && input.clientId && input.materialId && input.invoice && !input.loadingPrice);
}
export function normalizeSammanPreviousSerial(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}