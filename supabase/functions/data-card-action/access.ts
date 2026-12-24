export function canConfirmDataAction(callerId: string, verifiedId: string | undefined, isAdmin: boolean, inOrganization: boolean) {
  return isAdmin && inOrganization && !!callerId && callerId === verifiedId;
}
