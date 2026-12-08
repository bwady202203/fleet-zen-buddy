GRANT DELETE ON public.transport_commission_rules TO authenticated;

CREATE POLICY transport_rules_delete
ON public.transport_commission_rules
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_organizations u
    WHERE u.user_id = auth.uid()
      AND u.organization_id = transport_commission_rules.organization_id
  )
  AND (
    public.has_role(auth.uid(), 'admin'::public.app_role)
    OR EXISTS (
      SELECT 1
      FROM public.user_module_permissions p
      WHERE p.user_id = auth.uid()
        AND p.module_name = 'loads'
        AND p.can_create
    )
  )
);