CREATE TABLE public.transport_clients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
  phone text CHECK (phone IS NULL OR char_length(phone) <= 30),
  tax_number text CHECK (tax_number IS NULL OR char_length(tax_number) <= 30),
  address text CHECK (address IS NULL OR char_length(address) <= 200),
  notes text CHECK (notes IS NULL OR char_length(notes) <= 500),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX transport_clients_org_name_key ON public.transport_clients (organization_id, lower(btrim(name)));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transport_clients TO authenticated;
GRANT ALL ON public.transport_clients TO service_role;
ALTER TABLE public.transport_clients ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.transport_client_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES public.transport_clients(id) ON DELETE CASCADE,
  created_by uuid NOT NULL DEFAULT auth.uid(),
  item_name text NOT NULL CHECK (char_length(btrim(item_name)) BETWEEN 1 AND 100),
  unit text CHECK (unit IS NULL OR char_length(unit) <= 30),
  price numeric NOT NULL CHECK (price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX transport_client_prices_client_item_key ON public.transport_client_prices (client_id, lower(btrim(item_name)));
CREATE INDEX transport_client_prices_org_idx ON public.transport_client_prices (organization_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transport_client_prices TO authenticated;
GRANT ALL ON public.transport_client_prices TO service_role;
ALTER TABLE public.transport_client_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY transport_clients_select ON public.transport_clients FOR SELECT TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_view = true)));
CREATE POLICY transport_clients_insert ON public.transport_clients FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid() AND public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));
CREATE POLICY transport_clients_update ON public.transport_clients FOR UPDATE TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)))
WITH CHECK (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));
CREATE POLICY transport_clients_delete ON public.transport_clients FOR DELETE TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));

CREATE POLICY transport_client_prices_select ON public.transport_client_prices FOR SELECT TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_view = true)));
CREATE POLICY transport_client_prices_insert ON public.transport_client_prices FOR INSERT TO authenticated
WITH CHECK (created_by = auth.uid() AND public.user_in_org(auth.uid(), organization_id) AND EXISTS (SELECT 1 FROM public.transport_clients c WHERE c.id = client_id AND c.organization_id = transport_client_prices.organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));
CREATE POLICY transport_client_prices_update ON public.transport_client_prices FOR UPDATE TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)))
WITH CHECK (public.user_in_org(auth.uid(), organization_id) AND EXISTS (SELECT 1 FROM public.transport_clients c WHERE c.id = client_id AND c.organization_id = transport_client_prices.organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));
CREATE POLICY transport_client_prices_delete ON public.transport_client_prices FOR DELETE TO authenticated
USING (public.user_in_org(auth.uid(), organization_id) AND (public.has_role(auth.uid(), 'admin'::public.app_role) OR EXISTS (SELECT 1 FROM public.user_module_permissions p WHERE p.user_id = auth.uid() AND p.module_name = 'loads' AND p.can_create = true)));

ALTER TABLE public.transport_loads ADD COLUMN client_name text CHECK (client_name IS NULL OR char_length(client_name) <= 100);