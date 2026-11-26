-- ====================================================================
-- TALKMITHRA MIGRATION: 0002_onboarding_and_verification.sql
-- Phase 4: Learner Onboarding, Dual-Language Teacher Verification & Storage
-- ====================================================================

-- 1. LEARNER PREFERENCES TABLE
CREATE TABLE IF NOT EXISTS public.learner_preferences (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    age_group TEXT NOT NULL CHECK (age_group IN ('18-24', '25-34', '35-44', '45+')),
    gender TEXT,
    city_state TEXT NOT NULL,
    known_languages TEXT[] NOT NULL,
    target_language TEXT NOT NULL,
    preferred_dialect TEXT,
    learning_mode TEXT NOT NULL CHECK (learning_mode IN ('spoken_only', 'full_script')),
    proficiency_level TEXT NOT NULL,
    learning_goal TEXT NOT NULL,
    preferred_medium TEXT NOT NULL CHECK (preferred_medium IN ('chat', 'voice', 'video', 'presentation')),
    custom_teaching_style TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. TEACHER VERIFICATIONS TABLE (Dual-Language, 4-Layer Screening & Anti-Cheating Assessment)
-- Drop previously scaffolded table if exists to apply strict Phase 4 columns
DROP TABLE IF EXISTS public.teacher_verifications CASCADE;

CREATE TABLE public.teacher_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_language TEXT NOT NULL,
    bridge_language TEXT NOT NULL,
    spoken_only_specialist BOOLEAN NOT NULL DEFAULT TRUE,
    government_id_url TEXT NOT NULL,
    target_lang_proof_url TEXT NOT NULL,
    bridge_lang_proof_url TEXT NOT NULL,
    unscripted_voice_sample_url TEXT NOT NULL,
    teaching_methodology_bio TEXT NOT NULL,
    code_of_conduct_accepted BOOLEAN NOT NULL DEFAULT TRUE,
    target_lang_score INTEGER NOT NULL CHECK (target_lang_score >= 0 AND target_lang_score <= 100),
    bridge_lang_score INTEGER NOT NULL CHECK (bridge_lang_score >= 0 AND bridge_lang_score <= 100),
    overall_score INTEGER GENERATED ALWAYS AS ((target_lang_score + bridge_lang_score) / 2) STORED,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for ranking and fast search
CREATE INDEX IF NOT EXISTS idx_teacher_overall_score ON public.teacher_verifications(overall_score DESC);
CREATE INDEX IF NOT EXISTS idx_teacher_target_lang ON public.teacher_verifications(target_language);
CREATE INDEX IF NOT EXISTS idx_teacher_bridge_lang ON public.teacher_verifications(bridge_language);
CREATE INDEX IF NOT EXISTS idx_teacher_status ON public.teacher_verifications(status);

-- 3. ENABLE RLS
ALTER TABLE public.learner_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.teacher_verifications ENABLE ROW LEVEL SECURITY;

-- Learner Preferences Policies
DROP POLICY IF EXISTS "Learners can view their own preferences" ON public.learner_preferences;
CREATE POLICY "Learners can view their own preferences"
    ON public.learner_preferences FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Learners can insert their own preferences" ON public.learner_preferences;
CREATE POLICY "Learners can insert their own preferences"
    ON public.learner_preferences FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Learners can update their own preferences" ON public.learner_preferences;
CREATE POLICY "Learners can update their own preferences"
    ON public.learner_preferences FOR UPDATE
    USING (auth.uid() = user_id OR public.is_admin())
    WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Teacher Verifications Policies
DROP POLICY IF EXISTS "Teachers can view their own verification" ON public.teacher_verifications;
CREATE POLICY "Teachers can view their own verification"
    ON public.teacher_verifications FOR SELECT
    USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "Teachers can insert their verification submission" ON public.teacher_verifications;
CREATE POLICY "Teachers can insert their verification submission"
    ON public.teacher_verifications FOR INSERT
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can update verification status" ON public.teacher_verifications;
CREATE POLICY "Admins can update verification status"
    ON public.teacher_verifications FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 4. AUTOMATIC TEACHER APPROVAL TRIGGER
-- When an admin marks teacher_verifications.status = 'approved',
-- automatically promote profiles.is_verified_teacher = TRUE
CREATE OR REPLACE FUNCTION public.handle_teacher_verification_status()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved') THEN
        UPDATE public.profiles
        SET is_verified_teacher = TRUE,
            account_status = 'active',
            updated_at = NOW()
        WHERE id = NEW.user_id;
    ELSIF NEW.status = 'rejected' AND (OLD.status = 'approved') THEN
        UPDATE public.profiles
        SET is_verified_teacher = FALSE,
            updated_at = NOW()
        WHERE id = NEW.user_id;
    END IF;

    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_teacher_verification_status_change ON public.teacher_verifications;
CREATE TRIGGER on_teacher_verification_status_change
    BEFORE UPDATE ON public.teacher_verifications
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_teacher_verification_status();

-- 5. STORAGE BUCKET: teacher-documents
-- Note: Create the bucket 'teacher-documents' in Supabase Dashboard -> Storage
INSERT INTO storage.buckets (id, name, public)
VALUES ('teacher-documents', 'teacher-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage Policies: Authenticated users can upload to their own folder (auth.uid()/*)
-- and admins can read all.
CREATE POLICY "Authenticated users can upload verification files"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'teacher-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users and admins can view verification documents"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'teacher-documents' AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin()));
