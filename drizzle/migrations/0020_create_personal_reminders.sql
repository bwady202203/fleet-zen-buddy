CREATE TABLE public.personal_reminders (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 organization_id uuid NOT NULL REFERENCES public.organizations(id),
 user_id uuid NOT NULL DEFAULT auth.uid(),
 title text NOT NULL CHECK (char_length(btrim(title)) BETWEEN 1 AND 200),
 details text NOT NULL DEFAULT '' CHECK (char_length(details) <= 5000),
 remind_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.personal_reminders TO authenticated;
GRANT ALL ON public.personal_reminders TO service_role;
ALTER TABLE public.personal_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own organization reminders" ON public.personal_reminders FOR ALL TO authenticated USING (user_id = auth.uid() AND public.user_in_org(auth.uid(), organization_id)) WITH CHECK (user_id = auth.uid() AND public.user_in_org(auth.uid(), organization_id));
CREATE INDEX personal_reminders_owner_idx ON public.personal_reminders(organization_id, user_id, created_at DESC, id);
CREATE TRIGGER personal_reminders_updated_at BEFORE UPDATE ON public.personal_reminders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();