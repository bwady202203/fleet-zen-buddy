CREATE TABLE public.site_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  user_id uuid,
  path text,
  referrer text,
  ip text,
  country text,
  region text,
  city text,
  latitude double precision,
  longitude double precision,
  isp text,
  user_agent text
);
CREATE INDEX site_visits_created_idx ON public.site_visits(created_at DESC);
GRANT SELECT, DELETE ON public.site_visits TO authenticated;
GRANT ALL ON public.site_visits TO service_role;
ALTER TABLE public.site_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view visits" ON public.site_visits FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete visits" ON public.site_visits FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));