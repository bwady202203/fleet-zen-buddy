REVOKE DELETE ON public.invoices FROM PUBLIC, anon, authenticated;
REVOKE DELETE ON public.load_invoices FROM PUBLIC, anon, authenticated;
REVOKE DELETE ON public.maintenance_purchase_invoices FROM PUBLIC, anon, authenticated;
REVOKE DELETE ON public.zatca_invoices FROM PUBLIC, anon, authenticated;

GRANT ALL ON public.invoices TO service_role;
GRANT ALL ON public.load_invoices TO service_role;
GRANT ALL ON public.maintenance_purchase_invoices TO service_role;
GRANT ALL ON public.zatca_invoices TO service_role;