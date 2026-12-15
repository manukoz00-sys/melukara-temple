ALTER TABLE public.gallery_items ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
ALTER TABLE public.upcoming_poojas ADD COLUMN IF NOT EXISTS deleted_at timestamptz;
