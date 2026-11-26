-- ====================================================================
-- TALKMITHRA DATABASE MIGRATION: 0001_foundation_profiles.sql
-- Production-grade User Profiles, Zero-Trust RLS, and Anti-Spoofing
-- ====================================================================

-- 1. ENUMS
CREATE TYPE public.user_role AS ENUM ('learner', 'teacher', 'both', 'admin');
CREATE TYPE public.account_status AS ENUM ('active', 'pending_verification', 'suspended');

-- 2. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    avatar_url TEXT,
    ui_language TEXT NOT NULL DEFAULT 'en',
    role public.user_role NOT NULL DEFAULT 'learner',
    is_verified_teacher BOOLEAN NOT NULL DEFAULT FALSE,
    account_status public.account_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast role & email lookups
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

-- 3. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Helper function: Is current user an admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. RLS POLICIES
-- SELECT: Users can view their own profile, admins can view all profiles
DROP POLICY IF EXISTS "Users can view own profile or admins view all" ON public.profiles;
CREATE POLICY "Users can view own profile or admins view all"
    ON public.profiles
    FOR SELECT
    USING (
        auth.uid() = id
        OR public.is_admin()
    );

-- UPDATE: Users can update their own permitted fields (enforced by trigger below)
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
    ON public.profiles
    FOR UPDATE
    USING (
        auth.uid() = id
        OR public.is_admin()
    )
    WITH CHECK (
        auth.uid() = id
        OR public.is_admin()
    );

-- 5. ANTI-SPOOFING & SECURITY TRIGGERS
-- Trigger A: Handle new user creation from auth.users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    raw_role TEXT;
    assigned_role public.user_role;
    user_full_name TEXT;
    user_ui_lang TEXT;
BEGIN
    -- Read metadata safely
    raw_role := NEW.raw_user_meta_data->>'intended_role';
    user_full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1));
    user_ui_lang := COALESCE(NEW.raw_user_meta_data->>'ui_language', 'en');

    -- Anti-spoofing: STRICTLY whitelist only 'learner' or 'teacher' on client signup
    -- If 'admin' or anything unauthorized is requested, force to 'learner'
    IF raw_role = 'teacher' THEN
        assigned_role := 'teacher'::public.user_role;
    ELSE
        assigned_role := 'learner'::public.user_role;
    END IF;

    -- Insert new profile
    INSERT INTO public.profiles (
        id,
        full_name,
        email,
        avatar_url,
        ui_language,
        role,
        is_verified_teacher,
        account_status,
        created_at,
        updated_at
    ) VALUES (
        NEW.id,
        user_full_name,
        NEW.email,
        NEW.raw_user_meta_data->>'avatar_url',
        user_ui_lang,
        assigned_role,
        FALSE, -- Teacher verification is NEVER granted automatically on signup
        'active'::public.account_status,
        NOW(),
        NOW()
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- Trigger B: Prevent privilege escalation on UPDATE
CREATE OR REPLACE FUNCTION public.prevent_privilege_escalation()
RETURNS TRIGGER AS $$
BEGIN
    -- If the executing user is NOT an admin, forbid changing security-sensitive fields
    IF NOT public.is_admin() THEN
        IF NEW.role IS DISTINCT FROM OLD.role THEN
            RAISE EXCEPTION 'Unauthorized: Non-admin users cannot change their role.';
        END IF;
        IF NEW.is_verified_teacher IS DISTINCT FROM OLD.is_verified_teacher THEN
            RAISE EXCEPTION 'Unauthorized: Non-admin users cannot change teacher verification status.';
        END IF;
        IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
            RAISE EXCEPTION 'Unauthorized: Non-admin users cannot change account status.';
        END IF;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profile_update_guard ON public.profiles;
CREATE TRIGGER on_profile_update_guard
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.prevent_privilege_escalation();

-- ====================================================================
-- SCAFFOLD FOR FUTURE PHASES (Reference Architecture)
-- ====================================================================

-- Teacher Verifications Table
CREATE TABLE IF NOT EXISTS public.teacher_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_language TEXT NOT NULL,
    bio TEXT,
    no_script_friendly BOOLEAN NOT NULL DEFAULT TRUE,
    proof_doc_url TEXT,
    grammar_score NUMERIC(5,2),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Session Requests Table (Spoken-Only vs Full-Script)
CREATE TABLE IF NOT EXISTS public.session_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_language TEXT NOT NULL,
    learning_mode TEXT NOT NULL DEFAULT 'spoken_only' CHECK (learning_mode IN ('spoken_only', 'full_script')),
    preferred_medium TEXT NOT NULL DEFAULT 'voice' CHECK (preferred_medium IN ('chat', 'voice', 'video', 'slides')),
    custom_requirements TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Session Reports Table
CREATE TABLE IF NOT EXISTS public.session_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.session_requests(id) ON DELETE CASCADE,
    teacher_notes TEXT,
    audio_clips_urls TEXT[],
    quiz_questions JSONB,
    student_quiz_score NUMERIC(5,2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Reviews Table
CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.session_requests(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
