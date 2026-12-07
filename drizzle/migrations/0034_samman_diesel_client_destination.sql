ALTER TABLE public.samman_clients ADD COLUMN diesel_city text CHECK (diesel_city IN ('dammam','jubail','riyadh','other'));
CREATE OR REPLACE FUNCTION public.snapshot_samman_diesel() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF TG_OP='UPDATE' THEN
  IF NEW.shipment_number IS NOT DISTINCT FROM OLD.shipment_number AND NEW.client_id IS NOT DISTINCT FROM OLD.client_id AND NEW.organization_id IS NOT DISTINCT FROM OLD.organization_id THEN
   NEW.diesel_amount := OLD.diesel_amount;
   NEW.diesel_city := OLD.diesel_city;
   RETURN NEW;
  END IF;
 END IF;
 NEW.diesel_amount := NULL;
 NEW.diesel_city := NULL;
 SELECT c.diesel_city INTO NEW.diesel_city FROM public.samman_clients c WHERE c.id=NEW.client_id AND c.organization_id=NEW.organization_id;
 IF NEW.diesel_city IS NOT NULL THEN
  SELECT CASE NEW.diesel_city WHEN 'dammam' THEN d.dammam_amount WHEN 'jubail' THEN d.jubail_amount WHEN 'riyadh' THEN d.riyadh_amount WHEN 'other' THEN d.other_amount END INTO NEW.diesel_amount
  FROM public.samman_vehicle_diesel_settings d WHERE d.organization_id=NEW.organization_id AND d.vehicle_name=btrim(NEW.shipment_number);
 END IF;
 RETURN NEW;
END;
$$;