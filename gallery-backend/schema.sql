-- One owner. Only the project owner can retrieve the single-use setup code.
CREATE TABLE IF NOT EXISTS public.gallery_admin (
  singleton boolean PRIMARY KEY DEFAULT true CHECK(singleton),
  setup_code uuid DEFAULT gen_random_uuid(),
  salt text, password_hash text, session_hash text, expires_at timestamptz,
  attempts integer NOT NULL DEFAULT 0, window_start timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.gallery_items (
  deleted_at timestamptz,
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original text UNIQUE,
  kind text NOT NULL CHECK (kind IN ('photo','gif','video','youtube')),
  ml varchar(240) NOT NULL, en varchar(240) NOT NULL,
  album varchar(60) NOT NULL DEFAULT '', published boolean NOT NULL DEFAULT false,
  youtube varchar(11), duration varchar(10), mime text, content bytea, preview bytea,
  version int NOT NULL DEFAULT 1,
  position bigint GENERATED ALWAYS AS IDENTITY,
  CHECK (original IS NULL OR original IN ('main','courtyard','gateway','garlands','shrine','path','steps','walk')),
  CHECK (length(ml)>0 OR length(en)>0)
);
REVOKE ALL ON public.gallery_admin,public.gallery_items FROM PUBLIC;
INSERT INTO public.gallery_admin(singleton) VALUES(true) ON CONFLICT DO NOTHING;
