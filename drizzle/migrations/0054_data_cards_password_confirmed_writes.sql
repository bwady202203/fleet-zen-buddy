REVOKE UPDATE, DELETE ON public.data_cards FROM authenticated, anon, PUBLIC;
GRANT SELECT, INSERT ON public.data_cards TO authenticated;
GRANT ALL ON public.data_cards TO service_role;