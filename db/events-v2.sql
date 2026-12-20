-- Syllabus Events 2.0 & Organization Portal — Neon PostgreSQL Schema
CREATE TABLE IF NOT EXISTS organizations (
  id text PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  org_type text NOT NULL,
  email text NOT NULL,
  city text NOT NULL DEFAULT '',
  website text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  verified boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'submitted' CHECK (status IN ('draft','submitted','under_review','approved','rejected','suspended')),
  submitted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events_v2 (
  id text PRIMARY KEY,
  organization_id text NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  title varchar(200) NOT NULL,
  subtitle text NOT NULL DEFAULT '',
  category text NOT NULL,
  event_mode text NOT NULL CHECK (event_mode IN ('online','in_person','hybrid')),
  template text NOT NULL DEFAULT 'hackathon-pro',
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  place text NOT NULL DEFAULT '',
  price_minor bigint NOT NULL DEFAULT 0 CHECK (price_minor >= 0),
  capacity integer CHECK (capacity IS NULL OR capacity > 0),
  team_size text NOT NULL DEFAULT 'Solo',
  prize_pool text NOT NULL DEFAULT '',
  certificate_available boolean NOT NULL DEFAULT false,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS event_registrations_v2 (
  id text PRIMARY KEY,
  event_id text NOT NULL REFERENCES events_v2(id) ON DELETE CASCADE,
  user_id text,
  participant_name text NOT NULL,
  participant_email text NOT NULL,
  ticket_label text NOT NULL DEFAULT 'Student Pass',
  price_minor bigint NOT NULL DEFAULT 0,
  pass_token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'confirmed' CHECK (status IN ('draft','pending_payment','pending_approval','confirmed','waitlisted','rejected','cancelled','attended','no_show','completed')),
  payment_status text NOT NULL DEFAULT 'not_required' CHECK (payment_status IN ('not_required','pending','paid','refund_pending','refunded')),
  registered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (event_id, participant_email)
);

CREATE TABLE IF NOT EXISTS event_certificates (
  certificate_id text PRIMARY KEY,
  event_id text,
  event_title text NOT NULL,
  org_name text NOT NULL,
  recipient_name text NOT NULL,
  cert_type text NOT NULL CHECK (cert_type IN ('Participation','Completion','Winner','Achievement')),
  status text NOT NULL DEFAULT 'valid' CHECK (status IN ('valid','revoked')),
  issued_at timestamptz NOT NULL DEFAULT now()
);
