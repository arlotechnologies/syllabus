CREATE TABLE IF NOT EXISTS startup_map_submissions (
  id uuid PRIMARY KEY,
  company text NOT NULL,
  website text NOT NULL,
  area text NOT NULL,
  description text NOT NULL DEFAULT '',
  contact_email text NOT NULL,
  consent_version text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'declined')),
  version integer NOT NULL DEFAULT 1,
  reviewed_by text,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS startup_map_submissions_queue
  ON startup_map_submissions (status, created_at DESC);

ALTER TABLE startup_map_submissions ADD COLUMN IF NOT EXISTS latitude double precision
  CHECK (latitude IS NULL OR latitude BETWEEN 17.15 AND 17.72);
ALTER TABLE startup_map_submissions ADD COLUMN IF NOT EXISTS longitude double precision
  CHECK (longitude IS NULL OR longitude BETWEEN 78.05 AND 78.82);
ALTER TABLE startup_map_submissions ADD COLUMN IF NOT EXISTS published integer NOT NULL DEFAULT 0;

ALTER TABLE startup_map_submissions ADD COLUMN IF NOT EXISTS venture_details text NOT NULL DEFAULT '{}';
