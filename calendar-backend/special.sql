ALTER TABLE public.upcoming_poojas
  ADD COLUMN IF NOT EXISTS special boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS special_sponsor varchar(240);
