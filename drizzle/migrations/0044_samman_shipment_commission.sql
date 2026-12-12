ALTER TABLE public.samman_shipments
  ADD COLUMN commission_amount numeric CHECK (commission_amount IS NULL OR commission_amount >= 0),
  ADD COLUMN commission_from text,
  ADD COLUMN commission_to text;

CREATE OR REPLACE FUNCTION public.approve_samman_shipment(p_shipment_id uuid, p_changes jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE
  v_org uuid;
  v_empty numeric := (p_changes->>'empty_weight')::numeric;
  v_full numeric := (p_changes->>'full_weight')::numeric;
  v_entry timestamptz := (p_changes->>'entry_date')::timestamptz;
  v_exit timestamptz := nullif(p_changes->>'exit_date', '')::timestamptz;
  v_commission numeric := nullif(p_changes->>'commission_amount', '')::numeric;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'يجب تسجيل الدخول'; END IF;
  IF nullif(btrim(p_changes->>'invoice_number'), '') IS NULL THEN RAISE EXCEPTION 'رقم الفاتورة مطلوب'; END IF;
  IF v_empty IS NULL OR v_full IS NULL THEN RAISE EXCEPTION 'الوزن مطلوب'; END IF;
  IF least(v_empty, v_full, (p_changes->>'kilometers')::numeric, (p_changes->>'invoice_value')::numeric, v_commission) < 0 THEN RAISE EXCEPTION 'القيم يجب ألا تكون سالبة'; END IF;
  IF v_full < v_empty THEN RAISE EXCEPTION 'الوزن القائم يجب ألا يقل عن الفارغ'; END IF;
  IF v_exit IS NOT NULL AND v_exit < v_entry THEN RAISE EXCEPTION 'الخروج يجب ألا يسبق الدخول'; END IF;

  SELECT organization_id INTO v_org FROM public.samman_shipments
  WHERE id = p_shipment_id AND approval_status = 'pending' FOR UPDATE;
  IF v_org IS NULL THEN RAISE EXCEPTION 'الشحنة غير موجودة أو معتمدة مسبقًا'; END IF;

  IF (nullif(p_changes->>'company_id','') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.samman_companies WHERE id=(p_changes->>'company_id')::uuid AND organization_id=v_org))
    OR (nullif(p_changes->>'client_id','') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.samman_clients WHERE id=(p_changes->>'client_id')::uuid AND organization_id=v_org))
    OR (nullif(p_changes->>'supplier_id','') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.samman_suppliers WHERE id=(p_changes->>'supplier_id')::uuid AND organization_id=v_org))
    OR (nullif(p_changes->>'material_type_id','') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.samman_material_types WHERE id=(p_changes->>'material_type_id')::uuid AND organization_id=v_org))
    OR (nullif(p_changes->>'driver_id','') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.samman_drivers WHERE id=(p_changes->>'driver_id')::uuid AND organization_id=v_org)) THEN
    RAISE EXCEPTION 'إحدى القيم المختارة لا تتبع شركة الشحنة';
  END IF;

  UPDATE public.samman_shipments s SET
    invoice_number = btrim(p_changes->>'invoice_number'),
    shipment_number = nullif(btrim(p_changes->>'shipment_number'), ''),
    entry_date = v_entry, exit_date = v_exit,
    kilometers = (p_changes->>'kilometers')::numeric,
    invoice_value = coalesce((p_changes->>'invoice_value')::numeric, s.invoice_value),
    empty_weight = v_empty, full_weight = v_full,
    commission_amount = v_commission,
    commission_from = nullif(btrim(p_changes->>'commission_from'), ''),
    commission_to = nullif(btrim(p_changes->>'commission_to'), ''),
    company_id = nullif(p_changes->>'company_id','')::uuid,
    client_id = nullif(p_changes->>'client_id','')::uuid,
    supplier_id = nullif(p_changes->>'supplier_id','')::uuid,
    material_type_id = nullif(p_changes->>'material_type_id','')::uuid,
    driver_id = nullif(p_changes->>'driver_id','')::uuid,
    company_name = (SELECT name FROM public.samman_companies WHERE id = nullif(p_changes->>'company_id','')::uuid),
    client_name = (SELECT name FROM public.samman_clients WHERE id = nullif(p_changes->>'client_id','')::uuid),
    supplier_name = (SELECT name FROM public.samman_suppliers WHERE id = nullif(p_changes->>'supplier_id','')::uuid),
    driver_name = (SELECT driver_name FROM public.samman_drivers WHERE id = nullif(p_changes->>'driver_id','')::uuid),
    approval_status = 'approved', approved_at = now(), approved_by = auth.uid()
  WHERE s.id = p_shipment_id;
END;
$function$;