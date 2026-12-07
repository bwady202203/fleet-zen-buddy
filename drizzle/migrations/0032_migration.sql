CREATE OR REPLACE FUNCTION public.price_samman_shipment()
 RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $function$
DECLARE v_price numeric;
BEGIN
 IF TG_OP = 'UPDATE' THEN
   IF NOT OLD.auto_invoice_number THEN RETURN NEW; END IF;
   NEW.auto_invoice_number := OLD.auto_invoice_number;
   NEW.invoice_number := OLD.invoice_number;
   IF NEW.client_id IS NOT DISTINCT FROM OLD.client_id AND NEW.material_type_id IS NOT DISTINCT FROM OLD.material_type_id AND NEW.organization_id = OLD.organization_id THEN
     v_price := OLD.price_per_ton;
   END IF;
 END IF;
 IF NEW.client_id IS NULL OR NEW.material_type_id IS NULL THEN RAISE EXCEPTION 'اختر العميل والمادة لتحديد سعر الطن'; END IF;
 IF NEW.full_weight < NEW.empty_weight OR NEW.empty_weight < 0 THEN RAISE EXCEPTION 'راجع الوزن الفارغ والقائم'; END IF;
 IF v_price IS NULL THEN
   SELECT unit_price INTO v_price FROM public.samman_client_material_prices
   WHERE organization_id=NEW.organization_id AND client_id=NEW.client_id AND material_type_id=NEW.material_type_id;
 END IF;
 NEW.price_per_ton := v_price;
 NEW.invoice_value := CASE WHEN v_price IS NULL THEN 0 ELSE round(v_price * ((NEW.full_weight - NEW.empty_weight) / 1000), 2) END;
 RETURN NEW;
END;
$function$;