-- Syllabus Mentorship 2.0 — Neon PostgreSQL Schema
-- Run manually if needed; src/lib/server/db.ts also applies SCHEMA automatically on first use.
-- Note: Uploaded CVs, IDs, and verification docs live in private S3/R2 storage (only metadata here).

CREATE TABLE IF NOT EXISTS mentor_profiles (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  username text NOT NULL UNIQUE,
  display_name text NOT NULL,
  headline text NOT NULL DEFAULT '',
  designation text NOT NULL DEFAULT '',
  organization text NOT NULL DEFAULT '',
  years_experience integer NOT NULL DEFAULT 0 CHECK (years_experience >= 0),
  industry text NOT NULL DEFAULT '',
  bio text NOT NULL DEFAULT '',
  expertise jsonb NOT NULL DEFAULT '[]'::jsonb,
  categories jsonb NOT NULL DEFAULT '[]'::jsonb,
  languages jsonb NOT NULL DEFAULT '[]'::jsonb,
  city text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT 'India',
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  meeting_platform text NOT NULL DEFAULT 'Google Meet',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','suspended','revoked')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mentor_applications (
  id text PRIMARY KEY,
  user_id text REFERENCES users(id) ON DELETE SET NULL,
  email text NOT NULL,
  display_name text NOT NULL,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','submitted','under_review','changes_required','resubmitted','approved','rejected','suspended','revoked')),
  reviewer_id text,
  reviewer_note text NOT NULL DEFAULT '',
  verified_badges jsonb NOT NULL DEFAULT '[]'::jsonb,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mentor_apps_status_idx ON mentor_applications (status, submitted_at);

CREATE TABLE IF NOT EXISTS mentor_verification_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id text NOT NULL REFERENCES mentor_applications(id) ON DELETE CASCADE,
  doc_type text NOT NULL,
  storage_key text NOT NULL,
  content_type text NOT NULL DEFAULT 'application/pdf',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
  uploaded_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mentor_services (
  id text PRIMARY KEY,
  mentor_id text NOT NULL REFERENCES mentor_profiles(id) ON DELETE CASCADE,
  category text NOT NULL,
  title varchar(150) NOT NULL,
  description text NOT NULL DEFAULT '',
  duration_minutes integer NOT NULL CHECK (duration_minutes BETWEEN 15 AND 180),
  price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
  currency char(3) NOT NULL DEFAULT 'INR',
  preparation_requirements text NOT NULL DEFAULT '',
  expected_outcomes text NOT NULL DEFAULT '',
  language text NOT NULL DEFAULT 'English',
  cancellation_policy text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS mentorship_bookings (
  id text PRIMARY KEY,
  mentor_id text NOT NULL REFERENCES mentor_profiles(id) ON DELETE RESTRICT,
  service_id text NOT NULL,
  student_id text,
  student_name text NOT NULL,
  student_notes text NOT NULL DEFAULT '',
  scheduled_slot text NOT NULL,
  duration_minutes integer NOT NULL CHECK (duration_minutes BETWEEN 15 AND 180),
  price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
  commission_rate_pct numeric(5,2) NOT NULL DEFAULT 10.00,
  commission_minor bigint NOT NULL DEFAULT 0 CHECK (commission_minor >= 0),
  mentor_earnings_minor bigint NOT NULL DEFAULT 0 CHECK (mentor_earnings_minor >= 0),
  currency char(3) NOT NULL DEFAULT 'INR',
  booking_status text NOT NULL DEFAULT 'requested' CHECK (booking_status IN ('requested','confirmed','completed','declined','cancelled','expired','no_show')),
  payment_status text NOT NULL DEFAULT 'not_required' CHECK (payment_status IN ('not_required','pending','paid','failed','refund_pending','refunded','partially_refunded','disputed')),
  payout_status text NOT NULL DEFAULT 'not_eligible' CHECK (payout_status IN ('not_eligible','pending','processing','settled','failed','on_hold','reversed')),
  review_rating integer CHECK (review_rating BETWEEN 1 AND 5),
  review_comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS mentorship_bookings_mentor_idx ON mentorship_bookings (mentor_id, created_at DESC);

CREATE TABLE IF NOT EXISTS mentorship_audit_logs (
  id bigserial PRIMARY KEY,
  actor text NOT NULL,
  action text NOT NULL,
  target_id text NOT NULL,
  reason text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
