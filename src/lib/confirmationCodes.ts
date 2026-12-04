// UI confirmation only; authenticated database permissions remain authoritative.
export const DELETION_CONFIRMATION_CODE = "474747";
export const OMAR_CUSTODY_VIEW_CODE = "474747";
export const CONFIRMATION_CODE_HINT = "4";

export function isDeletionConfirmationCodeValid(code: string): boolean {
  return code === DELETION_CONFIRMATION_CODE;
}

export function isOmarCustodyCodeValid(code: string): boolean {
  return code.trim() === OMAR_CUSTODY_VIEW_CODE;
}