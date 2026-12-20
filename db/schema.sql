-- Syllabus database schema (generated from src/lib/server/schema.ts by `npm run db:setup -- --sql`).
-- Every statement is idempotent; the app also runs them on first use.

CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    email text NOT NULL UNIQUE,
    full_name text NOT NULL DEFAULT '',
    role text NOT NULL DEFAULT 'student' CHECK (role IN ('student','recruiter','placement-officer','hr','admin')),
    requested_role text CHECK (requested_role IN ('student','recruiter','placement-officer','hr','admin')),
    profile jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
  );

CREATE TABLE IF NOT EXISTS app_state (
    scope text NOT NULL,
    key text NOT NULL,
    value jsonb NOT NULL,
    version bigint NOT NULL DEFAULT 1,
    updated_by text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (scope, key)
  );

CREATE INDEX IF NOT EXISTS app_state_updated_at ON app_state (updated_at);

CREATE TABLE IF NOT EXISTS applications (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id text NOT NULL,
    stage text NOT NULL DEFAULT 'applied' CHECK (stage IN ('applied','review','assessment','interview','offer','rejected')),
    source text NOT NULL DEFAULT 'manual',
    job_details jsonb,
    applied_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, job_id)
  );

CREATE TABLE IF NOT EXISTS saved_jobs (
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    job_id text NOT NULL,
    job_details jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, job_id)
  );

CREATE TABLE IF NOT EXISTS notifications (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id text NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type text NOT NULL DEFAULT 'info',
    title text NOT NULL,
    sub text NOT NULL DEFAULT '',
    read boolean NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now()
  );

CREATE INDEX IF NOT EXISTS notifications_user_recent ON notifications (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS audit_log (
    id bigserial PRIMARY KEY,
    at timestamptz NOT NULL DEFAULT now(),
    actor text NOT NULL,
    action text NOT NULL,
    target text NOT NULL DEFAULT '',
    severity text NOT NULL DEFAULT 'low' CHECK (severity IN ('low','medium','high'))
  );

CREATE INDEX IF NOT EXISTS audit_log_recent ON audit_log (at DESC);

CREATE TABLE IF NOT EXISTS job_feed (
    id boolean PRIMARY KEY DEFAULT true CHECK (id),
    data jsonb,
    locked_until timestamptz NOT NULL DEFAULT 'epoch',
    updated_at timestamptz NOT NULL DEFAULT now()
  );

INSERT INTO job_feed (id) VALUES (true) ON CONFLICT (id) DO NOTHING;
