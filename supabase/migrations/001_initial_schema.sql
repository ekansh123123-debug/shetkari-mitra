-- Shetkari Mitra - Smart Farmer & Agricultural Labour Management System
-- PostgreSQL Schema with Relational Integrity, Overlap Prevention & Row Level Security

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL UNIQUE,
  email TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('farmer', 'worker', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'pending')),
  preferred_language TEXT NOT NULL DEFAULT 'mr' CHECK (preferred_language IN ('mr', 'hi', 'en')),
  profile_photo_url TEXT DEFAULT '',
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS farmer_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  village TEXT NOT NULL,
  taluka TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  latitude DOUBLE PRECISION DEFAULT 18.1512,
  longitude DOUBLE PRECISION DEFAULT 74.5777,
  farm_size_acres NUMERIC(8,2) DEFAULT 2.0,
  primary_crops TEXT DEFAULT '',
  emergency_contact TEXT DEFAULT '',
  privacy_show_mobile BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS worker_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  village TEXT NOT NULL,
  current_location TEXT NOT NULL DEFAULT '',
  taluka TEXT NOT NULL DEFAULT '',
  district TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'Maharashtra',
  latitude DOUBLE PRECISION DEFAULT 18.1512,
  longitude DOUBLE PRECISION DEFAULT 74.5777,
  gender TEXT DEFAULT '',
  age INTEGER CHECK (age IS NULL OR (age >= 18 AND age <= 85)),
  experience_years INTEGER NOT NULL DEFAULT 1 CHECK (experience_years >= 0),
  daily_wage NUMERIC(10,2) NOT NULL DEFAULT 500 CHECK (daily_wage >= 0),
  hourly_wage NUMERIC(10,2) DEFAULT 75 CHECK (hourly_wage IS NULL OR hourly_wage >= 0),
  working_hours_per_day INTEGER NOT NULL DEFAULT 8 CHECK (working_hours_per_day BETWEEN 1 AND 16),
  available_working_days TEXT NOT NULL DEFAULT 'Mon,Tue,Wed,Thu,Fri,Sat',
  transport_charge NUMERIC(10,2) NOT NULL DEFAULT 100 CHECK (transport_charge >= 0),
  max_travel_distance_km INTEGER NOT NULL DEFAULT 25 CHECK (max_travel_distance_km >= 1),
  bio TEXT DEFAULT '',
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  privacy_show_mobile BOOLEAN NOT NULL DEFAULT TRUE,
  whatsapp_consent BOOLEAN NOT NULL DEFAULT TRUE,
  emergency_contact TEXT DEFAULT '',
  rating_avg NUMERIC(3,2) NOT NULL DEFAULT 0.00,
  rating_count INTEGER NOT NULL DEFAULT 0,
  completed_jobs_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS agricultural_skills (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name_en TEXT NOT NULL,
  name_mr TEXT NOT NULL,
  name_hi TEXT NOT NULL,
  icon_name TEXT NOT NULL DEFAULT 'Plant',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS worker_skills (
  id SERIAL PRIMARY KEY,
  worker_id INTEGER NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  skill_id INTEGER NOT NULL REFERENCES agricultural_skills(id) ON DELETE CASCADE,
  UNIQUE(worker_id, skill_id)
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  booking_code TEXT NOT NULL UNIQUE,
  farmer_id INTEGER NOT NULL REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  worker_id INTEGER NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  skill_id INTEGER REFERENCES agricultural_skills(id) ON DELETE SET NULL,
  work_type_label TEXT NOT NULL,
  work_location TEXT NOT NULL,
  work_village TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  num_days INTEGER NOT NULL CHECK (num_days >= 1),
  num_workers INTEGER NOT NULL DEFAULT 1 CHECK (num_workers >= 1),
  working_hours_per_day INTEGER NOT NULL DEFAULT 8 CHECK (working_hours_per_day BETWEEN 1 AND 16),
  daily_wage_snapshot NUMERIC(10,2) NOT NULL,
  transport_charge_snapshot NUMERIC(10,2) NOT NULL DEFAULT 0,
  additional_charges NUMERIC(10,2) NOT NULL DEFAULT 0,
  total_amount NUMERIC(10,2) NOT NULL,
  instructions TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  cancellation_reason TEXT DEFAULT '',
  rescheduled_from_start DATE,
  rescheduled_from_end DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (end_date >= start_date)
);

CREATE TABLE IF NOT EXISTS worker_availability (
  id SERIAL PRIMARY KEY,
  worker_id INTEGER NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('available', 'booked', 'pending', 'unavailable')),
  booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  note TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(worker_id, date)
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  amount NUMERIC(10,2) NOT NULL,
  method TEXT NOT NULL DEFAULT 'cash' CHECK (method IN ('cash', 'upi')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'refunded')),
  upi_reference TEXT DEFAULT '',
  paid_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  booking_id INTEGER NOT NULL UNIQUE REFERENCES bookings(id) ON DELETE CASCADE,
  farmer_id INTEGER NOT NULL REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  worker_id INTEGER NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'booking',
  title_mr TEXT NOT NULL,
  title_hi TEXT NOT NULL,
  title_en TEXT NOT NULL,
  message_mr TEXT NOT NULL,
  message_hi TEXT NOT NULL,
  message_en TEXT NOT NULL,
  related_booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS complaints (
  id SERIAL PRIMARY KEY,
  reporter_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  booking_id INTEGER REFERENCES bookings(id) ON DELETE SET NULL,
  category TEXT NOT NULL CHECK (category IN ('fake_profile', 'payment_dispute', 'misconduct', 'no_show', 'other')),
  subject TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'dismissed')),
  admin_notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favourite_workers (
  id SERIAL PRIMARY KEY,
  farmer_id INTEGER NOT NULL REFERENCES farmer_profiles(id) ON DELETE CASCADE,
  worker_id INTEGER NOT NULL REFERENCES worker_profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(farmer_id, worker_id)
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for fast searching & calendar lookups
CREATE INDEX IF NOT EXISTS idx_worker_profiles_district ON worker_profiles(district);
CREATE INDEX IF NOT EXISTS idx_worker_profiles_village ON worker_profiles(village);
CREATE INDEX IF NOT EXISTS idx_worker_availability_worker_date ON worker_availability(worker_id, date);
CREATE INDEX IF NOT EXISTS idx_bookings_farmer ON bookings(farmer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_worker ON bookings(worker_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(worker_id, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

-- Database-level Double-Booking Prevention Trigger
CREATE OR REPLACE FUNCTION prevent_overlapping_confirmed_bookings()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('accepted', 'confirmed', 'in_progress') THEN
    IF EXISTS (
      SELECT 1 FROM bookings b
      WHERE b.worker_id = NEW.worker_id
        AND b.id <> COALESCE(NEW.id, -1)
        AND b.status IN ('accepted', 'confirmed', 'in_progress')
        AND daterange(b.start_date, b.end_date, '[]') && daterange(NEW.start_date, NEW.end_date, '[]')
    ) THEN
      RAISE EXCEPTION 'OVERLAPPING_BOOKING: Worker already has a confirmed booking during these dates';
    END IF;

    IF EXISTS (
      SELECT 1 FROM worker_availability wa
      WHERE wa.worker_id = NEW.worker_id
        AND wa.date BETWEEN NEW.start_date AND NEW.end_date
        AND wa.status = 'unavailable'
    ) THEN
      RAISE EXCEPTION 'WORKER_UNAVAILABLE: Worker marked dates as unavailable';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_overlapping_bookings ON bookings;
CREATE TRIGGER trg_prevent_overlapping_bookings
  BEFORE INSERT OR UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION prevent_overlapping_confirmed_bookings();

-- Row Level Security (RLS) Policies
-- Context variables set per request transaction: app.current_user_id, app.current_user_role, app.bypass_rls
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE users FORCE ROW LEVEL SECURITY;
ALTER TABLE farmer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE farmer_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE worker_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE worker_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_skills FORCE ROW LEVEL SECURITY;
ALTER TABLE worker_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_availability FORCE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings FORCE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments FORCE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews FORCE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications FORCE ROW LEVEL SECURITY;
ALTER TABLE complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE complaints FORCE ROW LEVEL SECURITY;
ALTER TABLE favourite_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE favourite_workers FORCE ROW LEVEL SECURITY;

-- Drop existing policies safely before re-creating
DO $$
DECLARE r RECORD;
BEGIN
  FOR r IN (
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
  ) LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I', r.policyname, r.schemaname, r.tablename);
  END LOOP;
END $$;

-- Helper condition via current_setting
-- Users policies
CREATE POLICY users_select_policy ON users FOR SELECT USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR id::text = current_setting('app.current_user_id', true)
  OR role = 'worker'
);
CREATE POLICY users_update_policy ON users FOR UPDATE USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR id::text = current_setting('app.current_user_id', true)
);
CREATE POLICY users_insert_policy ON users FOR INSERT WITH CHECK (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
);

-- Farmer profiles policies
CREATE POLICY farmer_profiles_select ON farmer_profiles FOR SELECT USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR user_id::text = current_setting('app.current_user_id', true)
  OR EXISTS (
    SELECT 1 FROM bookings b
    JOIN worker_profiles wp ON wp.id = b.worker_id
    WHERE b.farmer_id = farmer_profiles.id
      AND wp.user_id::text = current_setting('app.current_user_id', true)
  )
);
CREATE POLICY farmer_profiles_modify ON farmer_profiles FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR user_id::text = current_setting('app.current_user_id', true)
);

-- Worker profiles policies (public readable for search, only owner/admin can write)
CREATE POLICY worker_profiles_select ON worker_profiles FOR SELECT USING (true);
CREATE POLICY worker_profiles_modify ON worker_profiles FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR user_id::text = current_setting('app.current_user_id', true)
);

-- Worker skills policies
CREATE POLICY worker_skills_select ON worker_skills FOR SELECT USING (true);
CREATE POLICY worker_skills_modify ON worker_skills FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM worker_profiles wp
    WHERE wp.id = worker_skills.worker_id
      AND wp.user_id::text = current_setting('app.current_user_id', true)
  )
);

-- Worker availability policies
CREATE POLICY worker_availability_select ON worker_availability FOR SELECT USING (true);
CREATE POLICY worker_availability_modify ON worker_availability FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM worker_profiles wp
    WHERE wp.id = worker_availability.worker_id
      AND wp.user_id::text = current_setting('app.current_user_id', true)
  )
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp
    WHERE fp.user_id::text = current_setting('app.current_user_id', true)
  )
);

-- Bookings policies (visible to involved farmer, involved worker, or admin)
CREATE POLICY bookings_select ON bookings FOR SELECT USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp WHERE fp.id = bookings.farmer_id AND fp.user_id::text = current_setting('app.current_user_id', true)
  )
  OR EXISTS (
    SELECT 1 FROM worker_profiles wp WHERE wp.id = bookings.worker_id AND wp.user_id::text = current_setting('app.current_user_id', true)
  )
);
CREATE POLICY bookings_insert ON bookings FOR INSERT WITH CHECK (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp WHERE fp.id = bookings.farmer_id AND fp.user_id::text = current_setting('app.current_user_id', true)
  )
);
CREATE POLICY bookings_update ON bookings FOR UPDATE USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp WHERE fp.id = bookings.farmer_id AND fp.user_id::text = current_setting('app.current_user_id', true)
  )
  OR EXISTS (
    SELECT 1 FROM worker_profiles wp WHERE wp.id = bookings.worker_id AND wp.user_id::text = current_setting('app.current_user_id', true)
  )
);

-- Payments policies
CREATE POLICY payments_select ON payments FOR SELECT USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM bookings b
    LEFT JOIN farmer_profiles fp ON fp.id = b.farmer_id
    LEFT JOIN worker_profiles wp ON wp.id = b.worker_id
    WHERE b.id = payments.booking_id
      AND (fp.user_id::text = current_setting('app.current_user_id', true)
        OR wp.user_id::text = current_setting('app.current_user_id', true))
  )
);
CREATE POLICY payments_modify ON payments FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM bookings b
    LEFT JOIN farmer_profiles fp ON fp.id = b.farmer_id
    LEFT JOIN worker_profiles wp ON wp.id = b.worker_id
    WHERE b.id = payments.booking_id
      AND (fp.user_id::text = current_setting('app.current_user_id', true)
        OR wp.user_id::text = current_setting('app.current_user_id', true))
  )
);

-- Reviews policies
CREATE POLICY reviews_select ON reviews FOR SELECT USING (true);
CREATE POLICY reviews_insert ON reviews FOR INSERT WITH CHECK (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp WHERE fp.id = reviews.farmer_id AND fp.user_id::text = current_setting('app.current_user_id', true)
  )
);

-- Notifications policies
CREATE POLICY notifications_all ON notifications FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR user_id::text = current_setting('app.current_user_id', true)
);

-- Complaints policies
CREATE POLICY complaints_select ON complaints FOR SELECT USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR reporter_id::text = current_setting('app.current_user_id', true)
);
CREATE POLICY complaints_insert ON complaints FOR INSERT WITH CHECK (
  current_setting('app.bypass_rls', true) = 'on'
  OR reporter_id::text = current_setting('app.current_user_id', true)
);
CREATE POLICY complaints_update ON complaints FOR UPDATE USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
);

-- Favourite workers policies
CREATE POLICY favourite_workers_all ON favourite_workers FOR ALL USING (
  current_setting('app.bypass_rls', true) = 'on'
  OR current_setting('app.current_user_role', true) = 'admin'
  OR EXISTS (
    SELECT 1 FROM farmer_profiles fp WHERE fp.id = favourite_workers.farmer_id AND fp.user_id::text = current_setting('app.current_user_id', true)
  )
);
