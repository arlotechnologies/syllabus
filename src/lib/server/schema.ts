/**
 * Neon schema for Syllabus. Every statement is idempotent; `dbReady()` runs them on first use.
 * The same statements live in db/schema.sql for running by hand.
 */
export const SCHEMA: string[] = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    email text NOT NULL UNIQUE,
    full_name text NOT NULL DEFAULT '',
    role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','recruiter','placement-officer','hr','admin')),
    requested_role text CHECK (requested_role IN ('student','recruiter','placement-officer','hr','admin')),
    profile jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,

  // One row per saved page document. scope is 'user:<id>', 'guest:<id>' or 'shared'.
  `CREATE TABLE IF NOT EXISTS app_state (
    scope text NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL,
    version bigint NOT NULL DEFAULT 1,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (scope, key)
  )`,
  `CREATE INDEX IF NOT EXISTS app_state_updated_at ON app_state (updated_at)`,

  `CREATE TABLE IF NOT EXISTS applications (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id text NOT NULL,
    stage text NOT NULL DEFAULT 'applied' CHECK (stage IN ('applied','review','assessment','interview','offer','rejected')),
    source text NOT NULL DEFAULT 'manual',
    job_details jsonb,
    applied_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, job_id)
  )`,

  `CREATE TABLE IF NOT EXISTS saved_jobs (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id text NOT NULL,
    job_details jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, job_id)
  )`,

  `CREATE TABLE IF NOT EXISTS notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type text NOT NULL DEFAULT 'info',
    title text NOT NULL,
    sub text NOT NULL DEFAULT '',
    read boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE INDEX IF NOT EXISTS notifications_user_recent ON notifications (user_id, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS audit_log (
    id bigserial PRIMARY KEY,
    at timestamptz NOT NULL DEFAULT now(),
    actor text NOT NULL,
    action text NOT NULL,
    target text NOT NULL DEFAULT '',
    severity text NOT NULL DEFAULT 'low' CHECK (severity IN ('low','medium','high'))
  )`,
  `CREATE INDEX IF NOT EXISTS audit_log_recent ON audit_log (at DESC)`,

  // Shared external job feed, one row. locked_until stops two servers refreshing at once.
  `CREATE TABLE IF NOT EXISTS job_feed (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    data jsonb,
    locked_until timestamptz NOT NULL DEFAULT 'epoch',
    updated_at timestamptz NOT NULL DEFAULT now()
  )`,
  `INSERT INTO job_feed (id) VALUES (true) ON CONFLICT (id) DO NOTHING`,

  `CREATE TABLE IF NOT EXISTS contact_submissions (
    id bigserial PRIMARY KEY,
    kind text NOT NULL DEFAULT 'contact' CHECK (kind IN ('contact','newsletter','comment')),
    name text NOT NULL DEFAULT '',
    email text NOT NULL,
    phone text NOT NULL DEFAULT '',
    subject text NOT NULL DEFAULT '',
    message text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','in_review','resolved')),
    admin_note text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
  `ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'new'`,
  `ALTER TABLE contact_submissions ADD COLUMN IF NOT EXISTS admin_note text NOT NULL DEFAULT ''`,

  `CREATE TABLE IF NOT EXISTS internships (
    id text PRIMARY KEY,
    title text NOT NULL,
    company text NOT NULL,
    location text NOT NULL DEFAULT 'Remote',
    work_mode text NOT NULL DEFAULT 'Remote' CHECK (work_mode IN ('Remote','On-site','Hybrid')),
    duration text NOT NULL DEFAULT '3 Months',
    stipend text NOT NULL DEFAULT 'Competitive',
    stipend_num integer NOT NULL DEFAULT 0,
    domain text NOT NULL DEFAULT 'Software Development',
    skills jsonb NOT NULL DEFAULT '[]'::jsonb,
    description text NOT NULL DEFAULT '',
    openings integer NOT NULL DEFAULT 1,
    deadline text NOT NULL DEFAULT 'Open',
    ppo_rate text DEFAULT '80%',
    apply_url text DEFAULT '',
    source text NOT NULL DEFAULT 'campus',
    posted_by text,
    created_at timestamptz NOT NULL DEFAULT now()
  )`,

  // ── Syllabus Mentorship 2.0 (Verified Marketplace) ──
  `CREATE TABLE IF NOT EXISTS mentor_profiles (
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
  )`,

  `CREATE TABLE IF NOT EXISTS mentor_applications (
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
  )`,
  `CREATE INDEX IF NOT EXISTS mentor_apps_status_idx ON mentor_applications (status, submitted_at)`,

  `CREATE TABLE IF NOT EXISTS mentor_verification_documents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id text NOT NULL REFERENCES mentor_applications(id) ON DELETE CASCADE,
    doc_type text NOT NULL,
    storage_key text NOT NULL,
    content_type text NOT NULL DEFAULT 'application/pdf',
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','verified','rejected')),
    uploaded_at timestamptz NOT NULL DEFAULT now()
  )`,

  `CREATE TABLE IF NOT EXISTS mentor_services (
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
  )`,

  `CREATE TABLE IF NOT EXISTS mentorship_bookings (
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
  )`,
  `CREATE INDEX IF NOT EXISTS mentorship_bookings_mentor_idx ON mentorship_bookings (mentor_id, created_at DESC)`,

  `CREATE TABLE IF NOT EXISTS mentorship_audit_logs (
    id bigserial PRIMARY KEY,
    actor text NOT NULL,
    action text NOT NULL,
    target_id text NOT NULL,
    reason text NOT NULL DEFAULT '',
    created_at timestamptz NOT NULL DEFAULT now()
  )`,
];
