CREATE TABLE public.data_document_folders (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization_id uuid NOT NULL REFERENCES public.organizations(id), name text NOT NULL CHECK (name = btrim(name) AND char_length(name) BETWEEN 1 AND 100), created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(organization_id,id), UNIQUE(organization_id,name));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.data_document_folders TO authenticated;
GRANT ALL ON public.data_document_folders TO service_role;
ALTER TABLE public.data_document_folders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "org admins manage document folders" ON public.data_document_folders FOR ALL TO authenticated USING (public.user_in_org(auth.uid(),organization_id) AND public.has_role(auth.uid(),'admin'::public.app_role)) WITH CHECK (public.user_in_org(auth.uid(),organization_id) AND public.has_role(auth.uid(),'admin'::public.app_role));
CREATE INDEX data_document_folders_org_idx ON public.data_document_folders(organization_id);
ALTER TABLE public.data_documents ADD COLUMN folder_id uuid;
ALTER TABLE public.data_documents ADD CONSTRAINT data_documents_folder_org_fk FOREIGN KEY (organization_id,folder_id) REFERENCES public.data_document_folders(organization_id,id) ON DELETE RESTRICT;
CREATE INDEX data_documents_folder_org_idx ON public.data_documents(organization_id,folder_id);