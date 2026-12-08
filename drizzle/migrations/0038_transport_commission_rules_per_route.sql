ALTER TABLE public.transport_commission_rules DROP CONSTRAINT transport_rules_no_overlap;
ALTER TABLE public.transport_commission_rules ADD CONSTRAINT transport_rules_no_overlap
  EXCLUDE USING gist (
    organization_id WITH =,
    (coalesce(btrim(from_location), '')) WITH =,
    (coalesce(btrim(to_location), '')) WITH =,
    numrange(min_weight, max_weight, '[)') WITH &&
  );

CREATE OR REPLACE FUNCTION public.apply_transport_commission()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $function$
DECLARE
  calculated numeric;
  match_count integer;
BEGIN
  WITH matching AS (
    SELECT amount, (nullif(btrim(from_location), '') IS NOT NULL OR nullif(btrim(to_location), '') IS NOT NULL) AS route_specific
    FROM public.transport_commission_rules
    WHERE organization_id = NEW.organization_id
      AND NEW.delivery_weight >= min_weight
      AND (max_weight IS NULL OR NEW.delivery_weight < max_weight)
      AND (nullif(btrim(from_location), '') IS NULL OR btrim(from_location) = btrim(coalesce(NEW.from_location, '')))
      AND (nullif(btrim(to_location), '') IS NULL OR btrim(to_location) = btrim(coalesce(NEW.to_location, '')))
  ), candidates AS (
    SELECT amount FROM matching
    WHERE route_specific = EXISTS (SELECT 1 FROM matching WHERE route_specific)
  )
  SELECT count(*), max(amount) INTO match_count, calculated FROM candidates;
  IF match_count <> 1 THEN
    RAISE EXCEPTION 'لا يوجد شرط عمولة واحد يغطي وزن الحمولة ومسارها';
  END IF;
  NEW.commission := calculated;
  RETURN NEW;
END;
$function$;