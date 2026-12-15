CREATE TABLE IF NOT EXISTS public.temple_content (
  section text PRIMARY KEY,
  revision integer NOT NULL CHECK(revision>0),
  published jsonb NOT NULL CHECK(jsonb_typeof(published)='array'),
  previous jsonb NOT NULL CHECK(jsonb_typeof(previous)='array'),
  edited_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.temple_content FROM PUBLIC;
