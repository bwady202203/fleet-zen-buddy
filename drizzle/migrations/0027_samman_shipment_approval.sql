ALTER TABLE public.samman_shipments
  ADD COLUMN IF NOT EXISTS approval_status text NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS approved_by uuid;

ALTER TABLE public.samman_shipments
  ADD CONSTRAINT samman_shipments_approval_status_check CHECK (approval_status IN ('pending', 'approved'));

CREATE INDEX IF NOT EXISTS samman_shipments_org_invoice_idx ON public.samman_shipments (organization_id, invoice_number);
CREATE INDEX IF NOT EXISTS samman_shipments_org_approved_idx ON public.samman_shipments (organization_id, approval_status, approved_at DESC);

CREATE OR REPLACE FUNCTION public.approve_samman_shipment(p_shipment_id uuid, p_changes jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_org uuid;
  v_empty numeric := (p_changes->>'empty_weight')::numeric;
  v_full numeric := (p_changes->>'full_weight')::numeric;
  v_entry timestamptz := (p_changes->>'entry_date')::timestamptz;
  v_exit timestamptz := nullif(p_changes->>'exit_date', '')::timestamptz;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'يجب تسجيل الدخول'; END IF;
  IF nullif(btrim(p_changes->>'invoice_number'), '') IS NULL THEN RAISE EXCEPTION 'رقم الفاتورة مطلوب'; END IF;
  IF least(v_empty, v_full, (p_changes->>'kilometers')::numeric, (p_changes->>'invoice_value')::numeric) < 0 THEN RAISE EXCEPTION 'القيم يجب ألا تكون سالبة'; END IF;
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
    invoice_value = (p_changes->>'invoice_value')::numeric,
    empty_weight = v_empty, full_weight = v_full,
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
$$;

REVOKE EXECUTE ON FUNCTION public.approve_samman_shipment(uuid, jsonb) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.approve_samman_shipment(uuid, jsonb) TO authenticated, service_role;