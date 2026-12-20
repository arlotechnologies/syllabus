BEGIN;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS requested_role text CHECK (requested_role IN ('recruiter', 'placement-officer', 'hr')),
  ADD COLUMN IF NOT EXISTS college text,
  ADD COLUMN IF NOT EXISTS target_role text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS roll_number text,
  ADD COLUMN IF NOT EXISTS cgpa numeric;

-- The role-change trigger in setup.sql still checks that the caller is an admin.
REVOKE INSERT, DELETE, UPDATE ON public.profiles FROM anon, authenticated;
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, college, target_role, phone, roll_number, cgpa, role, requested_role) ON public.profiles TO authenticated;

-- NOT VALID: checks new writes without failing on rows saved before this rule existed.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_cgpa_range;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_cgpa_range CHECK (cgpa BETWEEN 0 AND 10) NOT VALID;

CREATE OR REPLACE FUNCTION public.portal_role()
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$ SELECT role FROM public.profiles WHERE id = auth.uid() $$;

CREATE TABLE IF NOT EXISTS public.portal_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  hr_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 140),
  organization text NOT NULL CHECK (length(btrim(organization)) BETWEEN 1 AND 120),
  location text NOT NULL CHECK (length(btrim(location)) BETWEEN 1 AND 120),
  description text NOT NULL CHECK (length(btrim(description)) BETWEEN 1 AND 8000),
  kind text NOT NULL CHECK (kind IN ('job', 'internship', 'drive')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  deadline date,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portal_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  opportunity_id uuid NOT NULL REFERENCES public.portal_opportunities(id) ON DELETE CASCADE,
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  applicant text NOT NULL DEFAULT '',
  stage text NOT NULL DEFAULT 'applied' CHECK (stage IN ('applied', 'shortlisted', 'interview', 'offered', 'accepted', 'declined', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (opportunity_id, student_id)
);

CREATE TABLE IF NOT EXISTS public.portal_interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.portal_applications(id) ON DELETE CASCADE,
  created_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  starts_at timestamptz NOT NULL,
  instructions text NOT NULL CHECK (length(btrim(instructions)) BETWEEN 1 AND 3000),
  status text NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portal_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL UNIQUE REFERENCES public.portal_applications(id) ON DELETE CASCADE,
  terms text NOT NULL CHECK (length(btrim(terms)) BETWEEN 1 AND 8000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portal_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 140),
  body text NOT NULL CHECK (length(btrim(body)) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portal_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid,
  entity text NOT NULL,
  record_id uuid NOT NULL,
  operation text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portal_progress (
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  module text NOT NULL CHECK (length(module) BETWEEN 1 AND 100),
  value jsonb NOT NULL CHECK (octet_length(value::text) <= 200000),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, module)
);

-- External jobs have provider IDs, independent of the portal opportunity UUIDs.
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id text NOT NULL,
  saved_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, job_id)
);

CREATE TABLE IF NOT EXISTS public.applications (
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.profiles(id) ON DELETE CASCADE,
  job_id text NOT NULL,
  stage text NOT NULL DEFAULT 'applied',
  source text NOT NULL DEFAULT 'external',
  applied_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (student_id, job_id)
);

ALTER TABLE public.saved_jobs ADD COLUMN IF NOT EXISTS job_details jsonb;
ALTER TABLE public.applications ADD COLUMN IF NOT EXISTS job_details jsonb;

CREATE INDEX IF NOT EXISTS portal_opportunities_owner ON public.portal_opportunities(owner_id);
CREATE INDEX IF NOT EXISTS portal_opportunities_hr ON public.portal_opportunities(hr_id);
CREATE INDEX IF NOT EXISTS portal_applications_student ON public.portal_applications(student_id);
CREATE INDEX IF NOT EXISTS portal_interviews_application ON public.portal_interviews(application_id);
CREATE INDEX IF NOT EXISTS portal_audit_recent ON public.portal_audit(created_at DESC);

CREATE OR REPLACE FUNCTION public.portal_manages(opportunity uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.is_admin() OR EXISTS (
    SELECT FROM public.portal_opportunities o
    WHERE o.id = opportunity AND (
      (o.owner_id = auth.uid() AND public.portal_role() IN ('recruiter', 'placement-officer'))
      OR (o.hr_id = auth.uid() AND public.portal_role() = 'hr')
    )
  )
$$;

CREATE OR REPLACE FUNCTION public.portal_applied(opportunity uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT EXISTS (SELECT FROM public.portal_applications
    WHERE opportunity_id = opportunity AND student_id = auth.uid())
$$;

CREATE OR REPLACE FUNCTION public.portal_can_apply(opportunity uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT public.portal_role() = 'student' AND EXISTS (
    SELECT FROM public.portal_opportunities
    WHERE id = opportunity AND status = 'open' AND (deadline IS NULL OR deadline >= current_date)
  )
$$;

ALTER TABLE public.portal_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portal_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS portal_opportunity_read ON public.portal_opportunities;
CREATE POLICY portal_opportunity_read ON public.portal_opportunities FOR SELECT TO authenticated
USING (
  public.is_admin()
  OR (owner_id = auth.uid() AND public.portal_role() IN ('recruiter', 'placement-officer'))
  OR (hr_id = auth.uid() AND public.portal_role() = 'hr')
  OR (public.portal_role() = 'student' AND (status = 'open' OR public.portal_applied(id)))
);
DROP POLICY IF EXISTS portal_opportunity_create ON public.portal_opportunities;
CREATE POLICY portal_opportunity_create ON public.portal_opportunities FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid() AND (
  (kind = 'drive' AND public.portal_role() = 'placement-officer')
  OR (kind IN ('job', 'internship') AND public.portal_role() = 'recruiter')
));
DROP POLICY IF EXISTS portal_opportunity_update ON public.portal_opportunities;
CREATE POLICY portal_opportunity_update ON public.portal_opportunities FOR UPDATE TO authenticated
USING (owner_id = auth.uid() AND public.portal_role() IN ('recruiter', 'placement-officer'))
WITH CHECK (owner_id = auth.uid() AND public.portal_role() IN ('recruiter', 'placement-officer'));

DROP POLICY IF EXISTS portal_application_read ON public.portal_applications;
CREATE POLICY portal_application_read ON public.portal_applications FOR SELECT TO authenticated
USING (student_id = auth.uid() OR public.portal_manages(opportunity_id));
DROP POLICY IF EXISTS portal_application_create ON public.portal_applications;
CREATE POLICY portal_application_create ON public.portal_applications FOR INSERT TO authenticated
WITH CHECK (student_id = auth.uid() AND stage = 'applied' AND public.portal_can_apply(opportunity_id));

DROP POLICY IF EXISTS portal_interview_read ON public.portal_interviews;
CREATE POLICY portal_interview_read ON public.portal_interviews FOR SELECT TO authenticated
USING (EXISTS (SELECT FROM public.portal_applications a WHERE a.id = application_id));
DROP POLICY IF EXISTS portal_offer_read ON public.portal_offers;
CREATE POLICY portal_offer_read ON public.portal_offers FOR SELECT TO authenticated
USING (EXISTS (SELECT FROM public.portal_applications a WHERE a.id = application_id));

DROP POLICY IF EXISTS portal_announcement_read ON public.portal_announcements;
CREATE POLICY portal_announcement_read ON public.portal_announcements FOR SELECT TO authenticated
USING (owner_id = auth.uid() OR public.portal_role() = 'student' OR public.is_admin());
DROP POLICY IF EXISTS portal_announcement_create ON public.portal_announcements;
CREATE POLICY portal_announcement_create ON public.portal_announcements FOR INSERT TO authenticated
WITH CHECK (owner_id = auth.uid() AND public.portal_role() = 'placement-officer');
DROP POLICY IF EXISTS portal_announcement_delete ON public.portal_announcements;
CREATE POLICY portal_announcement_delete ON public.portal_announcements FOR DELETE TO authenticated
USING (owner_id = auth.uid() AND public.portal_role() = 'placement-officer');

DROP POLICY IF EXISTS portal_audit_read ON public.portal_audit;
CREATE POLICY portal_audit_read ON public.portal_audit FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS portal_progress_own ON public.portal_progress;
CREATE POLICY portal_progress_own ON public.portal_progress FOR ALL TO authenticated
USING (student_id = auth.uid() AND public.portal_role() = 'student')
WITH CHECK (student_id = auth.uid() AND public.portal_role() = 'student');
DROP POLICY IF EXISTS portal_saved_jobs_own ON public.saved_jobs;
CREATE POLICY portal_saved_jobs_own ON public.saved_jobs FOR ALL TO authenticated
USING (student_id = auth.uid() AND public.portal_role() = 'student')
WITH CHECK (student_id = auth.uid() AND public.portal_role() = 'student');
DROP POLICY IF EXISTS portal_external_applications_own ON public.applications;
CREATE POLICY portal_external_applications_own ON public.applications FOR ALL TO authenticated
USING (student_id = auth.uid() AND public.portal_role() = 'student')
WITH CHECK (student_id = auth.uid() AND public.portal_role() = 'student');

REVOKE ALL ON public.portal_opportunities, public.portal_applications, public.portal_interviews,
  public.portal_offers, public.portal_announcements, public.portal_audit,
  public.portal_progress, public.saved_jobs, public.applications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.portal_opportunities, public.portal_applications, public.portal_interviews,
  public.portal_offers, public.portal_announcements, public.portal_audit TO authenticated;
GRANT INSERT (title, organization, location, description, kind, deadline) ON public.portal_opportunities TO authenticated;
GRANT UPDATE (status) ON public.portal_opportunities TO authenticated;
GRANT INSERT (opportunity_id) ON public.portal_applications TO authenticated;
GRANT INSERT (title, body), DELETE ON public.portal_announcements TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.portal_progress, public.saved_jobs, public.applications TO authenticated;

CREATE OR REPLACE FUNCTION public.portal_set_applicant()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  SELECT COALESCE(NULLIF(full_name, ''), 'Student') INTO NEW.applicant FROM public.profiles WHERE id = NEW.student_id;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS portal_set_applicant ON public.portal_applications;
CREATE TRIGGER portal_set_applicant BEFORE INSERT ON public.portal_applications
FOR EACH ROW EXECUTE FUNCTION public.portal_set_applicant();

CREATE OR REPLACE FUNCTION public.portal_assign_hr(opportunity uuid, account_email text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE manager uuid;
BEGIN
  IF public.portal_role() IS DISTINCT FROM 'recruiter' OR NOT EXISTS (
    SELECT FROM public.portal_opportunities WHERE id = opportunity AND owner_id = auth.uid()
  ) THEN RAISE EXCEPTION 'Only the listing owner can assign HR'; END IF;
  IF btrim(account_email) <> '' THEN
    SELECT p.id INTO manager FROM public.profiles p JOIN auth.users u ON u.id = p.id
    WHERE lower(u.email) = lower(btrim(account_email)) AND p.role = 'hr';
    IF manager IS NULL THEN RAISE EXCEPTION 'Enter the email of an approved HR account'; END IF;
  END IF;
  UPDATE public.portal_opportunities SET hr_id = manager WHERE id = opportunity;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_review(application uuid, decision text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE entry public.portal_applications;
BEGIN
  SELECT * INTO entry FROM public.portal_applications WHERE id = application FOR UPDATE;
  IF NOT FOUND OR NOT public.portal_manages(entry.opportunity_id) THEN RAISE EXCEPTION 'Application unavailable'; END IF;
  IF decision IS NULL OR decision NOT IN ('shortlisted', 'rejected') OR entry.stage NOT IN ('applied', 'shortlisted', 'interview')
    THEN RAISE EXCEPTION 'This stage change is unavailable'; END IF;
  UPDATE public.portal_applications SET stage = decision WHERE id = application;
  IF decision = 'rejected' THEN
    UPDATE public.portal_interviews SET status = 'cancelled' WHERE application_id = application AND status = 'scheduled';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_schedule(application uuid, scheduled_for timestamptz, details text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE entry public.portal_applications;
BEGIN
  SELECT * INTO entry FROM public.portal_applications WHERE id = application FOR UPDATE;
  IF NOT FOUND OR NOT public.portal_manages(entry.opportunity_id) THEN RAISE EXCEPTION 'Application unavailable'; END IF;
  IF entry.stage NOT IN ('shortlisted', 'interview') OR scheduled_for <= now()
    THEN RAISE EXCEPTION 'Shortlist the applicant and choose a future interview time'; END IF;
  INSERT INTO public.portal_interviews (application_id, created_by, starts_at, instructions)
    VALUES (application, auth.uid(), scheduled_for, btrim(details));
  UPDATE public.portal_applications SET stage = 'interview' WHERE id = application;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_interview_status(interview uuid, outcome text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF outcome IS NULL OR outcome NOT IN ('completed', 'cancelled') THEN RAISE EXCEPTION 'Invalid interview status'; END IF;
  UPDATE public.portal_interviews i SET status = outcome FROM public.portal_applications a
    WHERE i.id = interview AND i.status = 'scheduled' AND a.id = i.application_id AND public.portal_manages(a.opportunity_id);
  IF NOT FOUND THEN RAISE EXCEPTION 'Scheduled interview unavailable'; END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_issue_offer(application uuid, details text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE entry public.portal_applications;
DECLARE issued uuid;
BEGIN
  SELECT * INTO entry FROM public.portal_applications WHERE id = application FOR UPDATE;
  IF NOT FOUND OR NOT public.portal_manages(entry.opportunity_id)
    OR public.portal_role() NOT IN ('hr', 'placement-officer', 'admin')
    THEN RAISE EXCEPTION 'Offer approval is unavailable'; END IF;
  IF entry.stage <> 'interview' OR NOT EXISTS (
    SELECT FROM public.portal_interviews WHERE application_id = application AND status = 'completed'
  ) THEN RAISE EXCEPTION 'Complete an interview before issuing an offer'; END IF;
  INSERT INTO public.portal_offers (application_id, terms) VALUES (application, btrim(details)) RETURNING id INTO issued;
  UPDATE public.portal_applications SET stage = 'offered' WHERE id = application;
  RETURN issued;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_decide_offer(offer uuid, decision text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
DECLARE application uuid;
BEGIN
  IF decision IS NULL OR decision NOT IN ('accepted', 'declined') THEN RAISE EXCEPTION 'Invalid offer decision'; END IF;
  UPDATE public.portal_offers o SET status = decision FROM public.portal_applications a
    WHERE o.id = offer AND o.status = 'pending' AND a.id = o.application_id AND a.student_id = auth.uid()
    RETURNING a.id INTO application;
  IF NOT FOUND THEN RAISE EXCEPTION 'This offer is unavailable or already decided'; END IF;
  UPDATE public.portal_applications SET stage = decision WHERE id = application;
END;
$$;

CREATE OR REPLACE FUNCTION public.portal_record_audit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO public.portal_audit (actor_id, entity, record_id, operation)
      VALUES (auth.uid(), TG_TABLE_NAME, OLD.id, TG_OP);
    RETURN OLD;
  END IF;
  IF TG_TABLE_NAME = 'profiles' THEN
    IF NEW.role IS NOT DISTINCT FROM OLD.role THEN RETURN NEW; END IF;
  END IF;
  INSERT INTO public.portal_audit (actor_id, entity, record_id, operation)
    VALUES (auth.uid(), TG_TABLE_NAME, NEW.id, TG_OP);
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS portal_role_audit ON public.profiles;
CREATE TRIGGER portal_role_audit AFTER UPDATE OF role ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.portal_record_audit();

DO $$
DECLARE resource text;
BEGIN
  FOREACH resource IN ARRAY ARRAY['portal_opportunities', 'portal_applications', 'portal_interviews', 'portal_offers', 'portal_announcements']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS portal_audit_change ON public.%I', resource);
    EXECUTE format('CREATE TRIGGER portal_audit_change AFTER INSERT OR UPDATE OR DELETE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.portal_record_audit()', resource);
  END LOOP;
END;
$$;

REVOKE ALL ON FUNCTION public.portal_role(), public.portal_manages(uuid), public.portal_applied(uuid),
  public.portal_can_apply(uuid), public.portal_assign_hr(uuid, text), public.portal_review(uuid, text),
  public.portal_schedule(uuid, timestamptz, text), public.portal_interview_status(uuid, text),
  public.portal_issue_offer(uuid, text), public.portal_decide_offer(uuid, text),
  public.portal_set_applicant(), public.portal_record_audit() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.portal_role(), public.portal_manages(uuid), public.portal_applied(uuid),
  public.portal_can_apply(uuid), public.portal_assign_hr(uuid, text), public.portal_review(uuid, text),
  public.portal_schedule(uuid, timestamptz, text), public.portal_interview_status(uuid, text),
  public.portal_issue_offer(uuid, text), public.portal_decide_offer(uuid, text) TO authenticated;

-- Student notifications. Rows are written by the SQL editor or the service role;
-- a student can read their own and mark them read.
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'alerts' CHECK (type IN ('drives', 'interviews', 'alerts')),
  title text NOT NULL CHECK (length(btrim(title)) BETWEEN 1 AND 140),
  sub text NOT NULL DEFAULT '' CHECK (length(sub) <= 1000),
  read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS portal_notifications_student ON public.notifications(student_id, created_at DESC);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS portal_notification_read ON public.notifications;
CREATE POLICY portal_notification_read ON public.notifications FOR SELECT TO authenticated
USING (student_id = auth.uid());
DROP POLICY IF EXISTS portal_notification_update ON public.notifications;
CREATE POLICY portal_notification_update ON public.notifications FOR UPDATE TO authenticated
USING (student_id = auth.uid()) WITH CHECK (student_id = auth.uid());

REVOKE ALL ON public.notifications FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.notifications TO authenticated;
GRANT UPDATE (read) ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO service_role;

-- Lets the Notifications page receive new rows live.
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_publication WHERE pubname = 'supabase_realtime')
    AND NOT EXISTS (SELECT FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'notifications')
  THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.portal_job_feed (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  data jsonb,
  locked_until timestamptz NOT NULL DEFAULT '-infinity'
);
ALTER TABLE public.portal_job_feed ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.portal_job_feed FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.portal_job_feed TO service_role;

CREATE OR REPLACE FUNCTION public.portal_claim_job_feed()
RETURNS boolean LANGUAGE plpgsql SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.portal_job_feed (id) VALUES (true) ON CONFLICT DO NOTHING;
  UPDATE public.portal_job_feed SET locked_until = now() + interval '90 seconds'
  WHERE id AND locked_until <= now();
  RETURN FOUND;
END;
$$;
REVOKE ALL ON FUNCTION public.portal_claim_job_feed() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.portal_claim_job_feed() TO service_role;

COMMIT;
