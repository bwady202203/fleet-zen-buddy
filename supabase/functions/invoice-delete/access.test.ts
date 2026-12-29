import { assertEquals } from 'https://deno.land/std@0.168.0/testing/asserts.ts';
import { canDeleteInvoice, type InvoiceDeleteAccess } from './access.ts';

const base: InvoiceDeleteAccess = {
  invoiceType: 'load', callerId: 'caller', verifiedId: 'caller', isAdmin: false,
  isAccountant: false, isManager: false, userOrganizationId: 'org-1', invoiceOrganizationId: 'org-1',
};

Deno.test('a password verified for another account never deletes an invoice', () => {
  assertEquals(canDeleteInvoice({ ...base, verifiedId: undefined }), false);
  assertEquals(canDeleteInvoice({ ...base, verifiedId: 'other' }), false);
  assertEquals(canDeleteInvoice(base), true);
});

Deno.test('load invoices require the same organization or an administrator', () => {
  assertEquals(canDeleteInvoice({ ...base, invoiceOrganizationId: 'org-2' }), false);
  assertEquals(canDeleteInvoice({ ...base, invoiceOrganizationId: null }), false);
  assertEquals(canDeleteInvoice({ ...base, invoiceOrganizationId: 'org-2', isAdmin: true }), true);
});

Deno.test('maintenance deletion preserves manager and legacy unscoped access', () => {
  assertEquals(canDeleteInvoice({ ...base, invoiceType: 'maintenance', invoiceOrganizationId: 'org-2' }), false);
  assertEquals(canDeleteInvoice({ ...base, invoiceType: 'maintenance', invoiceOrganizationId: 'org-2', isManager: true }), true);
  assertEquals(canDeleteInvoice({ ...base, invoiceType: 'maintenance', invoiceOrganizationId: null }), true);
});

Deno.test('accounting and zatca invoices require an admin or accountant', () => {
  for (const invoiceType of ['accounting', 'zatca'] as const) {
    assertEquals(canDeleteInvoice({ ...base, invoiceType }), false);
    assertEquals(canDeleteInvoice({ ...base, invoiceType, isAccountant: true }), true);
    assertEquals(canDeleteInvoice({ ...base, invoiceType, isAdmin: true }), true);
  }
});
