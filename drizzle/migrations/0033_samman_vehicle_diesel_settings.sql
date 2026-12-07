CREATE TABLE public.samman_vehicle_diesel_settings (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.organizations(id),
 vehicle_name text NOT NULL CHECK (length(btrim(vehicle_name)) > 0),
 dammam_amount numeric(18,2) CHECK (dammam_amount >= 0),
 jubail_amount numeric(18,2) CHECK (jubail_amount >= 0),
 riyadh_amount numeric(18,2) CHECK (riyadh_amount >= 0),
 other_amount numeric(18,2) CHECK (other_amount >= 0),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (organization_id,vehicle_name)
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.samman_vehicle_diesel_settings TO authenticated;
GRANT ALL ON public.samman_vehicle_diesel_settings TO service_role;
ALTER TABLE public.samman_vehicle_diesel_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Organization members manage vehicle diesel" ON public.samman_vehicle_diesel_settings FOR ALL TO authenticated USING (public.user_in_org(auth.uid(),organization_id)) WITH CHECK (public.user_in_org(auth.uid(),organization_id));
ALTER TABLE public.samman_shipments ADD COLUMN diesel_city text CHECK (diesel_city IN ('dammam','jubail','riyadh','other'));
ALTER TABLE public.samman_shipments ADD COLUMN diesel_amount numeric(18,2);
CREATE OR REPLACE FUNCTION public.snapshot_samman_diesel() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.shipment_number IS NOT DISTINCT FROM OLD.shipment_number AND NEW.diesel_city IS NOT DISTINCT FROM OLD.diesel_city AND NEW.organization_id IS NOT DISTINCT FROM OLD.organization_id THEN
   NEW.diesel_amount := OLD.diesel_amount;
   RETURN NEW;
  END IF;
 END IF;
 NEW.diesel_amount := NULL;
 IF NEW.diesel_city IS NOT NULL THEN
  SELECT CASE NEW.diesel_city WHEN 'dammam' THEN d.dammam_amount WHEN 'jubail' THEN d.jubail_amount WHEN 'riyadh' THEN d.riyadh_amount WHEN 'other' THEN d.other_amount END INTO NEW.diesel_amount
  FROM public.samman_vehicle_diesel_settings d WHERE d.organization_id=NEW.organization_id AND d.vehicle_name=btrim(NEW.shipment_number);
 END IF;
 RETURN NEW;
END;
$$;
CREATE TRIGGER snapshot_samman_diesel BEFORE INSERT OR UPDATE ON public.samman_shipments FOR EACH ROW EXECUTE FUNCTION public.snapshot_samman_diesel();