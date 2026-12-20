-- Syllabus Code Arena — 365-Day Competitive Coding Schema (Neon PostgreSQL)
-- Prize pool stored in minor currency units (30000 paise = ₹300).

CREATE TABLE IF NOT EXISTS coding_challenge_seasons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  total_days INTEGER NOT NULL DEFAULT 365 CHECK (total_days > 0),
  starts_on DATE NOT NULL,
  ends_on DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','active','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coding_problems (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy','Medium','Hard','Expert')),
  topic TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'syllabus_native' CHECK (source_type IN ('syllabus_native','licensed','external_reference')),
  source_url TEXT,
  license_note TEXT,
  review_status TEXT NOT NULL DEFAULT 'draft' CHECK (review_status IN ('draft','in_review','approved','published','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coding_problem_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id UUID NOT NULL REFERENCES coding_problems(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  statement TEXT NOT NULL,
  input_format TEXT NOT NULL,
  output_format TEXT NOT NULL,
  constraints_text TEXT NOT NULL,
  time_complexity TEXT,
  space_complexity TEXT,
  editorial TEXT,
  starter_code_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (problem_id, version)
);

CREATE TABLE IF NOT EXISTS coding_test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_version_id UUID NOT NULL REFERENCES coding_problem_versions(id) ON DELETE CASCADE,
  is_hidden BOOLEAN NOT NULL DEFAULT TRUE,
  input_json JSONB NOT NULL,
  expected_json JSONB NOT NULL,
  explanation TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  season_id UUID NOT NULL REFERENCES coding_challenge_seasons(id),
  problem_version_id UUID NOT NULL REFERENCES coding_problem_versions(id),
  day_number INTEGER NOT NULL CHECK (day_number > 0),
  challenge_date DATE NOT NULL UNIQUE,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled','live','closed','finalizing','under_review','finalized','archived','cancelled')),
  prize_pool_minor BIGINT NOT NULL DEFAULT 30000 CHECK (prize_pool_minor >= 0),
  currency CHAR(3) NOT NULL DEFAULT 'INR',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (season_id, day_number),
  CHECK (ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS coding_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID REFERENCES daily_challenges(id) ON DELETE SET NULL,
  student_id UUID NOT NULL,
  language TEXT NOT NULL,
  source_code TEXT NOT NULL,
  verdict TEXT NOT NULL DEFAULT 'queued' CHECK (verdict IN ('queued','compiling','running','accepted','wrong_answer','tle','mle','runtime_error','compilation_error','judge_error')),
  passed_tests INTEGER NOT NULL DEFAULT 0,
  total_tests INTEGER NOT NULL DEFAULT 0,
  runtime_ms INTEGER,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS challenge_reward_awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES daily_challenges(id) ON DELETE CASCADE,
  student_id UUID NOT NULL,
  rank_position INTEGER NOT NULL CHECK (rank_position BETWEEN 1 AND 3),
  amount_minor BIGINT NOT NULL DEFAULT 10000 CHECK (amount_minor >= 0),
  status TEXT NOT NULL DEFAULT 'provisional' CHECK (status IN ('provisional','under_review','approved','payout_pending','processing','paid','failed','rejected')),
  provider_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (challenge_id, rank_position),
  UNIQUE (challenge_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_coding_submissions_challenge ON coding_submissions(challenge_id, received_at ASC);
CREATE INDEX IF NOT EXISTS idx_daily_challenges_status ON daily_challenges(status, challenge_date DESC);
