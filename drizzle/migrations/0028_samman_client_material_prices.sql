CREATE TABLE public.samman_client_material_prices (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
 client_id uuid NOT NULL REFERENCES public.samman_clients(id) ON DELETE CASCADE,
 material_type_id uuid NOT NULL REFERENCES public.samman_material_types(id) ON DELETE CASCADE,
 unit_price numeric(18,4) NOT NULL CHECK (unit_price >= 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (client_id, material_type_id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.samman_client_material_prices TO authenticated;
GRANT ALL ON public.samman_client_material_prices TO service_role;
ALTER TABLE public.samman_client_material_prices ENABLE ROW LEVEL SECURITY;
CREATE POLICY "org members manage client prices" ON public.samman_client_material_prices FOR ALL TO authenticated
 USING (public.user_in_org(auth.uid(), organization_id))
 WITH CHECK (public.user_in_org(auth.uid(), organization_id)
 AND EXISTS (SELECT 1 FROM public.samman_clients c WHERE c.id=client_id AND c.organization_id=samman_client_material_prices.organization_id)
 AND EXISTS (SELECT 1 FROM public.samman_material_types m WHERE m.id=material_type_id AND m.organization_id=samman_client_material_prices.organization_id));
CREATE TRIGGER samman_client_prices_updated BEFORE UPDATE ON public.samman_client_material_prices FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE SEQUENCE public.samman_auto_invoice_seq;
GRANT USAGE ON SEQUENCE public.samman_auto_invoice_seq TO authenticated, service_role;
ALTER TABLE public.samman_shipments ADD COLUMN auto_invoice_number boolean NOT NULL DEFAULT false;
CREATE OR REPLACE FUNCTION public.assign_samman_invoice_number() RETURNS trigger
LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
BEGIN
 NEW.invoice_number := 'INV-' || lpad(nextval('public.samman_auto_invoice_seq')::text, 8, '0');
 NEW.auto_invoice_number := true;
 RETURN NEW;
END;
$$;
CREATE TRIGGER assign_samman_invoice BEFORE INSERT ON public.samman_shipments FOR EACH ROW EXECUTE FUNCTION public.assign_samman_invoice_number();
CREATE UNIQUE INDEX samman_auto_invoice_unique ON public.samman_shipments(invoice_number) WHERE auto_invoice_number;
