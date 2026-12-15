-- The server owns this table. No public reads or direct client writes.
CREATE TABLE public.temple_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sent_at timestamptz NOT NULL DEFAULT now(),
  message varchar(1500) NOT NULL CHECK(length(btrim(message))>0),
  anonymous boolean NOT NULL,
  sender_name varchar(100),
  phone varchar(30),
  deleted_at timestamptz,
  version int NOT NULL DEFAULT 1,
  CHECK (anonymous = (sender_name IS NULL AND phone IS NULL))
);
REVOKE ALL ON public.temple_feedback FROM PUBLIC;
ALTER TABLE public.temple_feedback ENABLE ROW LEVEL SECURITY;
CREATE INDEX temple_feedback_time ON public.temple_feedback(sent_at DESC);
