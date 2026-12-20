CREATE OR REPLACE FUNCTION public.delete_empty_chart_accounts(
  p_organization_id uuid,
  p_confirm boolean DEFAULT false
)
RETURNS TABLE (
  account_id uuid,
  account_code text,
  account_name text,
  deleted boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_account record;
  v_reference record;
  v_used boolean;
BEGIN
  IF auth.uid() IS NULL OR NOT (
    p_organization_id = public.get_user_organization(auth.uid())
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  ) THEN
    RAISE EXCEPTION 'Not authorized to delete accounts for this organization'
      USING ERRCODE = '42501';
  END IF;

  FOR v_account IN
    SELECT a.id, a.code, a.name_ar
    FROM public.chart_of_accounts AS a
    WHERE a.organization_id = p_organization_id
      AND a.is_active IS TRUE
      AND a.balance = 0
    ORDER BY a.code
  LOOP
    v_used := false;

    FOR v_reference IN
      SELECT c.conrelid AS table_oid, attr.attname AS column_name
      FROM pg_catalog.pg_constraint AS c
      JOIN pg_catalog.pg_attribute AS attr
        ON attr.attrelid = c.conrelid
       AND attr.attnum = c.conkey[1]
      WHERE c.contype = 'f'
        AND c.confrelid = 'public.chart_of_accounts'::regclass
        AND array_length(c.conkey, 1) = 1
    LOOP
      EXECUTE format(
        'SELECT EXISTS (SELECT 1 FROM %s WHERE %I = $1)',
        v_reference.table_oid::regclass,
        v_reference.column_name
      )
      INTO v_used
      USING v_account.id;

      IF v_used THEN
        EXIT;
      END IF;
    END LOOP;

    IF NOT v_used THEN
      IF p_confirm THEN
        DELETE FROM public.chart_of_accounts AS a
        WHERE a.id = v_account.id;
      END IF;

      account_id := v_account.id;
      account_code := v_account.code;
      account_name := v_account.name_ar;
      deleted := p_confirm;
      RETURN NEXT;
    END IF;
  END LOOP;

  RETURN;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_empty_chart_accounts(uuid, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_empty_chart_accounts(uuid, boolean) TO authenticated;