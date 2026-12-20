-- Syllabus web: auth profiles. Run once in the Supabase dashboard: SQL editor > New query > paste > Run.
-- Safe to re-run. It creates only what the website needs for login, signup and role-based dashboards.

-- 1. Profiles: one row per auth user.
CREATE TABLE IF NOT EXISTS public.profiles (
    id             UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email          TEXT UNIQUE NOT NULL,
    full_name      TEXT NOT NULL DEFAULT '',
    role           TEXT NOT NULL DEFAULT 'student'
                   CHECK (role IN ('student', 'recruiter', 'placement-officer', 'hr', 'admin')),
    requested_role TEXT CHECK (requested_role IN ('recruiter', 'placement-officer', 'hr')),
    avatar_url     TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2. Admin check that does not recurse through the profiles policies.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'); $$;

-- 3. Row-level security: you see your own profile; admins see everyone.
DROP POLICY IF EXISTS "Profiles are viewable by authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "read own profile" ON public.profiles;
DROP POLICY IF EXISTS "admins read all profiles" ON public.profiles;
DROP POLICY IF EXISTS "update own profile" ON public.profiles;
DROP POLICY IF EXISTS "admins update all profiles" ON public.profiles;

CREATE POLICY "read own profile"        ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "admins read all profiles" ON public.profiles FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "update own profile"      ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "admins update all profiles" ON public.profiles FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
-- No INSERT policy on purpose: profiles are created only by the signup trigger below.

-- 4. Signup trigger: every new account starts as a student. A requested role is recorded for an admin
--    to approve; it never grants access by itself.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role, requested_role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
        'student',
        CASE WHEN NEW.raw_user_meta_data->>'requested_role' IN ('recruiter', 'hr', 'placement-officer')
             THEN NEW.raw_user_meta_data->>'requested_role' END
    )
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Only an admin (or the SQL editor / service role, where auth.uid() is null) can change a role.
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
    IF NEW.role IS DISTINCT FROM OLD.role AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only an administrator can change a role';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- 6. Backfill: give a profile to any user who signed up before this script ran.
INSERT INTO public.profiles (id, email, full_name)
SELECT u.id, u.email, COALESCE(NULLIF(u.raw_user_meta_data->>'full_name', ''), split_part(u.email, '@', 1))
FROM auth.users u
ON CONFLICT (id) DO NOTHING;

-- 7. Make yourself an admin (replace the email, then run this line on its own):
--    UPDATE public.profiles SET role = 'admin' WHERE email = 'you@example.com';
--    Other roles work the same way: 'recruiter', 'placement-officer', 'hr'.
--    (The demo accounts from the README only exist if you create them under Authentication > Users.)
