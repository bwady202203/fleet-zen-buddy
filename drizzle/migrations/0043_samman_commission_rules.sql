CREATE TABLE public.samman_commission_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  created_by uuid NOT NULL,
  from_location text,
  to_location text,
  min_weight numeric NOT NULL CHECK (min_weight >= 0),
  max_weight numeric,
  amount numeric NOT NULL CHECK (amount >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (max_weight IS NULL OR max_weight > min_weight),
  CONSTRAINT samman_commission_rules_no_overlap EXCLUDE USING gist (
    organization_id WITH =,
    COALESCE(btrim(from_location), '') WITH =,
    COALESCE(btrim(to_location), '') WITH =,
    numrange(min_weight, max_weight, '[)') WITH &&)
);
CREATE INDEX samman_commission_rules_org_idx ON public.samman_commission_rules (organization_id, min_weight);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.samman_commission_rules TO authenticated;
GRANT ALL ON public.samman_commission_rules TO service_role;
ALTER TABLE public.samman_commission_rules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "org members manage" ON public.samman_commission_rules FOR ALL TO authenticated
  USING (public.user_in_org((SELECT auth.uid()), organization_id))
  WITH CHECK (public.user_in_org((SELECT auth.uid()), organization_id));