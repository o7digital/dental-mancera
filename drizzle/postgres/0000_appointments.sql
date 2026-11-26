CREATE TABLE IF NOT EXISTS appointments (
  ref text PRIMARY KEY,
  secret text NOT NULL UNIQUE,
  name text NOT NULL,
  phone text NOT NULL,
  service text NOT NULL,
  day text NOT NULL,
  period text NOT NULL,
  slot text,
  status text NOT NULL CHECK (status IN ('pending', 'confirmed', 'cancelled')),
  created text NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS one_visit_per_slot ON appointments (slot) WHERE status = 'confirmed';
CREATE TABLE IF NOT EXISTS slots (slot text PRIMARY KEY);
