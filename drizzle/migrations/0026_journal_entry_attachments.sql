CREATE TABLE public.journal_entry_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id uuid NOT NULL REFERENCES public.journal_entries(id) ON DELETE CASCADE,
  organization_id uuid NOT NULL,
  file_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text,
  file_size bigint,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX journal_entry_attachments_entry_idx ON public.journal_entry_attachments(journal_entry_id);
GRANT SELECT, INSERT, DELETE ON public.journal_entry_attachments TO authenticated;
GRANT ALL ON public.journal_entry_attachments TO service_role;
ALTER TABLE public.journal_entry_attachments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Org members view attachments" ON public.journal_entry_attachments FOR SELECT TO authenticated USING (public.user_in_org(auth.uid(), organization_id));
CREATE POLICY "Org members add attachments" ON public.journal_entry_attachments FOR INSERT TO authenticated WITH CHECK (public.user_in_org(auth.uid(), organization_id) AND created_by = auth.uid());
CREATE POLICY "Org members delete attachments" ON public.journal_entry_attachments FOR DELETE TO authenticated USING (public.user_in_org(auth.uid(), organization_id));