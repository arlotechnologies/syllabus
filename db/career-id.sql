-- Syllabus Career ID — Reference Neon PostgreSQL Migration

CREATE TABLE IF NOT EXISTS student_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE,
  career_id TEXT NOT NULL UNIQUE,
  username TEXT UNIQUE,
  full_name TEXT,
  preferred_name TEXT,
  headline TEXT,
  professional_summary TEXT,
  cover_template TEXT NOT NULL DEFAULT 'minimal',
  city TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  availability_status TEXT DEFAULT 'Open to opportunities',
  profile_visibility TEXT NOT NULL DEFAULT 'private' CHECK (profile_visibility IN ('private','public')),
  recruiter_discoverable BOOLEAN NOT NULL DEFAULT FALSE,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_education_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  institution TEXT NOT NULL,
  qualification TEXT NOT NULL,
  branch TEXT,
  graduation_year TEXT,
  grading_system TEXT DEFAULT 'CGPA',
  grade TEXT,
  enrollment_status TEXT DEFAULT 'Studying',
  verified_status TEXT NOT NULL DEFAULT 'self-reported',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Technical',
  evidence_level TEXT NOT NULL DEFAULT 'self-reported'
    CHECK (evidence_level IN ('self-reported','learning','course-completed','assessed','project-demonstrated','credential-verified')),
  UNIQUE (profile_id, name)
);

CREATE TABLE IF NOT EXISTS student_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  organization TEXT NOT NULL,
  job_title TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Internship',
  start_date TEXT,
  end_date TEXT,
  is_current BOOLEAN NOT NULL DEFAULT FALSE,
  work_mode TEXT DEFAULT 'Remote',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Personal',
  description TEXT,
  tech_stack TEXT[],
  github_url TEXT,
  live_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES student_profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  issuer TEXT NOT NULL,
  issue_date TEXT,
  credential_code TEXT,
  verify_url TEXT,
  verification_status TEXT NOT NULL DEFAULT 'self-reported'
    CHECK (verification_status IN ('self-reported','pending','verified','changes_required','expired','revoked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS student_profile_visibility (
  profile_id UUID PRIMARY KEY REFERENCES student_profiles(id) ON DELETE CASCADE,
  show_email BOOLEAN NOT NULL DEFAULT FALSE,
  show_phone BOOLEAN NOT NULL DEFAULT FALSE,
  show_cgpa BOOLEAN NOT NULL DEFAULT FALSE,
  show_education BOOLEAN NOT NULL DEFAULT TRUE,
  show_projects BOOLEAN NOT NULL DEFAULT TRUE,
  show_experience BOOLEAN NOT NULL DEFAULT TRUE,
  show_credentials BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_profiles_username ON student_profiles(username);
CREATE INDEX IF NOT EXISTS idx_student_profiles_discoverable ON student_profiles(recruiter_discoverable, profile_visibility);

CREATE TABLE IF NOT EXISTS student_career_directory (
  username TEXT PRIMARY KEY,
  career_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_student_career_directory_updated ON student_career_directory(updated_at DESC);

ALTER TABLE student_career_directory ADD COLUMN IF NOT EXISTS owner_id TEXT;
ALTER TABLE student_career_directory ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;
CREATE UNIQUE INDEX IF NOT EXISTS idx_career_directory_owner ON student_career_directory(owner_id) WHERE owner_id IS NOT NULL;
