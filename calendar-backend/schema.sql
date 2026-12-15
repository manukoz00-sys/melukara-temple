CREATE TABLE public.upcoming_poojas (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  deleted_at timestamptz,
  pooja_date date NOT NULL CHECK (pooja_date BETWEEN '2020-01-01' AND '2199-12-31'),
  malayalam varchar(160) NOT NULL CHECK (length(btrim(malayalam)) > 0),
  english varchar(160),
  time_ist time(0) without time zone CHECK (time_ist < '24:00'),
  note_ml varchar(500),
  note_en varchar(500),
  special boolean NOT NULL DEFAULT false,
  special_sponsor varchar(240),
  published boolean NOT NULL DEFAULT true
);
REVOKE ALL ON TABLE public.upcoming_poojas FROM PUBLIC;
