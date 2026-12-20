-- Syllabus Test Arena — Reference Neon PostgreSQL Migration
-- Safe to apply alongside existing Syllabus tables.

CREATE TABLE IF NOT EXISTS assessment_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id UUID NOT NULL REFERENCES assessment_categories(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID REFERENCES assessment_topics(id) ON DELETE SET NULL,
  version INTEGER NOT NULL DEFAULT 1,
  question_type TEXT NOT NULL CHECK (question_type IN ('mcq','multi-select','true-false','numerical','code-output','coding','sql','hdl','descriptive')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
  statement TEXT NOT NULL,
  code_snippet TEXT,
  options_json JSONB,
  marks NUMERIC(6,2) NOT NULL DEFAULT 4,
  negative_marks NUMERIC(6,2) NOT NULL DEFAULT 1,
  estimated_seconds INTEGER NOT NULL DEFAULT 45,
  source_label TEXT NOT NULL DEFAULT 'Syllabus Original',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','in_review','approved','published','archived')),
  last_reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_answer_keys (
  question_id UUID PRIMARY KEY REFERENCES assessment_questions(id) ON DELETE CASCADE,
  correct_answer TEXT NOT NULL,
  tolerance NUMERIC(10,4),
  explanation TEXT NOT NULL,
  common_mistake TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  domain_slug TEXT NOT NULL,
  format TEXT NOT NULL CHECK (format IN ('quick','daily','topic','skill','role','company-style','full','custom')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner','Intermediate','Advanced')),
  duration_minutes INTEGER NOT NULL,
  marking_policy TEXT NOT NULL DEFAULT 'standard' CHECK (marking_policy IN ('standard','negative')),
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL,
  test_template_id UUID REFERENCES mock_test_templates(id) ON DELETE SET NULL,
  attempt_mode TEXT NOT NULL CHECK (attempt_mode IN ('practice','exam','competition')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('created','in_progress','submitted','evaluating','completed','expired','cancelled')),
  maximum_marks NUMERIC(10,2) NOT NULL,
  awarded_marks NUMERIC(10,2),
  question_snapshot_ids JSONB NOT NULL,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deadline_at TIMESTAMPTZ NOT NULL,
  submitted_at TIMESTAMPTZ,
  evaluated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mock_test_responses (
  attempt_id UUID NOT NULL REFERENCES mock_test_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  response_value TEXT,
  marked_for_review BOOLEAN NOT NULL DEFAULT FALSE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS student_question_bookmarks (
  student_id UUID NOT NULL,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  note TEXT,
  reason TEXT NOT NULL DEFAULT 'bookmarked' CHECK (reason IN ('incorrect','bookmarked','both')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (student_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_mock_test_attempts_student ON mock_test_attempts(student_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_assessment_questions_status ON assessment_questions(status, difficulty);
