CREATE TABLE public.samman_invoice_settings (
 organization_id uuid PRIMARY KEY REFERENCES public.organizations(id) ON DELETE CASCADE,
 serial_enabled boolean NOT NULL DEFAULT true
);
GRANT SELECT, INSERT, UPDATE ON public.samman_invoice_settings TO authenticated;
GRANT ALL ON public.samman_invoice_settings TO service_role;
ALTER TABLE public.samman_invoice_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read serial setting" ON public.samman_invoice_settings FOR SELECT TO authenticated USING (public.user_in_org(auth.uid(), organization_id));
CREATE POLICY "Members create serial setting" ON public.samman_invoice_settings FOR INSERT TO authenticated WITH CHECK (public.user_in_org(auth.uid(), organization_id));
CREATE POLICY "Members update serial setting" ON public.samman_invoice_settings FOR UPDATE TO authenticated USING (public.user_in_org(auth.uid(), organization_id)) WITH CHECK (public.user_in_org(auth.uid(), organization_id));
DO $migration$
DECLARE body text; marker text := ' NEW.previous_serial_code:=btrim(coalesce(NEW.previous_serial_code,''''));';
BEGIN
 body := pg_get_functiondef('public.issue_samman_serial()'::regprocedure);
 IF position(marker IN body)=0 THEN RAISE EXCEPTION 'Serial trigger insertion point not found'; END IF;
 body := replace(body, marker, $branch$
 -- The setting is read by the server, never trusted from the invoice payload.
 PERFORM 1 FROM public.samman_invoice_settings WHERE organization_id=NEW.organization_id FOR SHARE;
 IF EXISTS (SELECT 1 FROM public.samman_invoice_settings WHERE organization_id=NEW.organization_id AND NOT serial_enabled) THEN
  NEW.previous_serial_code:=NULL; NEW.previous_serial_id:=NULL;
  NEW.serial_code:=NULL; NEW.serial_id:=NULL; NEW.serial_enforced:=false;
  NEW.created_by:=auth.uid(); RETURN NEW;
 END IF;
 NEW.previous_serial_code:=btrim(coalesce(NEW.previous_serial_code,''));
$branch$);
 EXECUTE body;
END $migration$;