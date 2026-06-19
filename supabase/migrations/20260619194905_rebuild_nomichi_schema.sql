-- Drop existing (minimal sample data only — safe to recreate)
DROP TABLE IF EXISTS lead_notes CASCADE;
DROP TABLE IF EXISTS leads CASCADE;
DROP TABLE IF EXISTS trips CASCADE;

-- trips -------------------------------------------------------------
CREATE TABLE trips (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  destination text NOT NULL,
  start_date  date,
  end_date    date,
  price       numeric NOT NULL DEFAULT 0,
  total_seats integer NOT NULL DEFAULT 0,
  status      text NOT NULL DEFAULT 'OPEN'
              CHECK (status IN ('OPEN','CLOSED','DRAFT')),
  description text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- leads ------------------------------------------------------------
CREATE TABLE leads (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  phone           text NOT NULL,
  email           text NOT NULL,
  trip_id         uuid REFERENCES trips(id) ON DELETE SET NULL,
  group_type      text NOT NULL DEFAULT 'Solo'
                  CHECK (group_type IN ('Solo','Couple','Friends','Family')),
  preferred_month text,
  expectations    text,
  status          text NOT NULL DEFAULT 'NEW'
                  CHECK (status IN ('NEW','CONTACTED','QUALIFIED','VIBE_CHECK','SENT','CONFIRMED','NOT_A_FIT')),
  owner_id        uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- lead_notes -------------------------------------------------------
CREATE TABLE lead_notes (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id    uuid NOT NULL REFERENCES leads(id) ON DELETE CASCADE,
  note       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_leads_status       ON leads(status);
CREATE INDEX idx_leads_trip_id      ON leads(trip_id);
CREATE INDEX idx_leads_owner_id     ON leads(owner_id);
CREATE INDEX idx_leads_created_at    ON leads(created_at DESC);
CREATE INDEX idx_lead_notes_lead_id ON lead_notes(lead_id);
CREATE INDEX idx_trips_status        ON trips(status);
CREATE INDEX idx_trips_start_date    ON trips(start_date);

-- RLS --------------------------------------------------------------
ALTER TABLE trips       ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads       ENABLE ROW LEVEL SECURITY;
ALTER TABLE lead_notes  ENABLE ROW LEVEL SECURITY;

-- trips: public read, admin full
CREATE POLICY "public_read_trips"  ON trips FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin_insert_trips" ON trips FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "admin_update_trips" ON trips FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_delete_trips" ON trips FOR DELETE TO authenticated USING (true);

-- leads: public can insert enquiries; admin full
CREATE POLICY "public_insert_leads" ON leads FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "admin_read_leads"    ON leads FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin_update_leads"  ON leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_delete_leads"  ON leads FOR DELETE TO authenticated USING (true);

-- lead_notes: admin only
CREATE POLICY "admin_read_notes"   ON lead_notes FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin_insert_notes" ON lead_notes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "admin_update_notes" ON lead_notes FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin_delete_notes" ON lead_notes FOR DELETE TO authenticated USING (true);

-- Seed sample trips (OPEN) -----------------------------------------
INSERT INTO trips (name, destination, start_date, end_date, price, total_seats, status, description) VALUES
  ('Goa Beach Escape', 'Goa, India', '2026-07-10', '2026-07-14', 18900, 18, 'OPEN',
   'Sun-soaked days on Palolem and Agonda, sunset cruises on the Mandovi, and late-night beach shacks. Four nights of easy coastal living with the Nomichi crew.'),
  ('Spiti Valley Expedition', 'Himachal Pradesh, India', '2026-08-02', '2026-08-10', 34500, 12, 'OPEN',
   'High-altitude monasteries, Chandratal lake under the stars, and the road to Kunzum La. A nine-day expedition for travellers who like their views hard-earned.'),
  ('Kerala Backwaters Retreat', 'Alleppey, India', '2026-09-15', '2026-09-19', 21500, 14, 'OPEN',
   'Houseboat nights through palm-lined canals, Kathakali performances, and spice garden walks. Five days of slow, fragrant southern living.'),
  ('Rann of Kutch White Desert', 'Bhuj, India', '2026-10-20', '2026-10-24', 16800, 20, 'OPEN',
   'Camps under a full moon on the salt flats, local artisan villages, and the Rann Utsav. Five days of otherworldly white horizons.'),
  ('Coorg Coffee Trail', 'Karnataka, India', '2026-11-05', '2026-11-08', 14200, 16, 'CLOSED',
   'Plantation stays, waterfall treks, and the smell of roasting beans. A green escape for people who run on coffee.');
