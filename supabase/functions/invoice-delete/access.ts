export type InvoiceDeleteType = 'load' | 'maintenance' | 'zatca' | 'accounting';

export interface InvoiceDeleteAccess {
  invoiceType: InvoiceDeleteType;
  callerId: string;
  verifiedId?: string;
  isAdmin: boolean;
  isAccountant: boolean;
  isManager: boolean;
  userOrganizationId: string | null;
  invoiceOrganizationId: string | null;
}

export function canDeleteInvoice(access: InvoiceDeleteAccess): boolean {
  if (!access.callerId || access.callerId !== access.verifiedId) return false;
  const sameOrganization = access.invoiceOrganizationId !== null
    && access.invoiceOrganizationId === access.userOrganizationId;

  if (access.invoiceType === 'load') return access.isAdmin || sameOrganization;
  if (access.invoiceType === 'maintenance') {
    return access.isAdmin || access.isManager || access.invoiceOrganizationId === null || sameOrganization;
  }
  return access.isAdmin || access.isAccountant;
}
