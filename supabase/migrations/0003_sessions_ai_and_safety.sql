-- ====================================================================
-- TALKMITHRA MIGRATION: 0003_sessions_ai_and_safety.sql
-- Phase 5 & 6: Session Requests, Transcripts, Reports, Reviews, and Safety
-- ====================================================================

-- 1. SESSION REQUESTS TABLE
DROP TABLE IF EXISTS public.session_reports CASCADE;
DROP TABLE IF EXISTS public.reviews CASCADE;
DROP TABLE IF EXISTS public.session_messages_and_transcripts CASCADE;
DROP TABLE IF EXISTS public.session_reports_and_reviews CASCADE;
DROP TABLE IF EXISTS public.safety_complaints CASCADE;
DROP TABLE IF EXISTS public.session_requests CASCADE;

CREATE TABLE public.session_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    learner_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    teacher_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_language TEXT NOT NULL,
    bridge_language TEXT NOT NULL,
    learning_mode TEXT NOT NULL CHECK (learning_mode IN ('spoken_only', 'full_script')),
    preferred_medium TEXT NOT NULL CHECK (preferred_medium IN ('chat', 'voice', 'video', 'presentation')),
    custom_requirements TEXT NOT NULL,
    scheduled_time TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'in_progress', 'completed', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_requests_learner ON public.session_requests(learner_id);
CREATE INDEX IF NOT EXISTS idx_session_requests_teacher ON public.session_requests(teacher_id);
CREATE INDEX IF NOT EXISTS idx_session_requests_status ON public.session_requests(status);

-- 2. SESSION MESSAGES AND TRANSCRIPTS TABLE (Real-time Chat + Live Speech Transcript)
CREATE TABLE public.session_messages_and_transcripts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES public.session_requests(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES public.profiles(id),
    sender_role TEXT NOT NULL CHECK (sender_role IN ('learner', 'teacher', 'system')),
    content TEXT NOT NULL,
    content_type TEXT NOT NULL DEFAULT 'chat' CHECK (content_type IN ('chat', 'speech_transcript', 'teacher_note', 'learning_phrase')),
    phonetic_note TEXT,
    language TEXT,
    is_flagged_abusive BOOLEAN NOT NULL DEFAULT FALSE,
    flag_reason TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_session_messages_session_id ON public.session_messages_and_transcripts(session_id);
CREATE INDEX IF NOT EXISTS idx_session_messages_created_at ON public.session_messages_and_transcripts(created_at ASC);

-- 3. SESSION REPORTS AND REVIEWS (Lesson Summaries + Mutual Feedback)
CREATE TABLE public.session_reports_and_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID UNIQUE NOT NULL REFERENCES public.session_requests(id) ON DELETE CASCADE,
    teacher_summary TEXT,
    extracted_vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
    learner_rating INTEGER CHECK (learner_rating BETWEEN 1 AND 5),
    learner_review TEXT,
    teacher_rating INTEGER CHECK (teacher_rating BETWEEN 1 AND 5),
    teacher_review TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SAFETY COMPLAINTS (User Reports & Automated AI Moderation Shield)
CREATE TABLE public.safety_complaints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES public.profiles(id),
    reported_user_id UUID NOT NULL REFERENCES public.profiles(id),
    session_id UUID REFERENCES public.session_requests(id),
    category TEXT NOT NULL CHECK (category IN ('abusive_language', 'harassment', 'inappropriate_behavior', 'no_show', 'unqualified_teaching', 'impersonation', 'other')),
    description TEXT NOT NULL,
    ai_auto_flagged BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'user_suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_safety_complaints_status ON public.safety_complaints(status);
CREATE INDEX IF NOT EXISTS idx_safety_complaints_reported_user ON public.safety_complaints(reported_user_id);

-- 5. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.session_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_messages_and_transcripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_reports_and_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.safety_complaints ENABLE ROW LEVEL SECURITY;

-- Session Requests Policies
CREATE POLICY "Learners and teachers can view their own sessions"
    ON public.session_requests FOR SELECT
    USING (auth.uid() = learner_id OR auth.uid() = teacher_id OR public.is_admin());

CREATE POLICY "Learners can insert session requests"
    ON public.session_requests FOR INSERT
    WITH CHECK (auth.uid() = learner_id);

CREATE POLICY "Participants can update their session status"
    ON public.session_requests FOR UPDATE
    USING (auth.uid() = learner_id OR auth.uid() = teacher_id OR public.is_admin())
    WITH CHECK (auth.uid() = learner_id OR auth.uid() = teacher_id OR public.is_admin());

-- Session Messages Policies
CREATE POLICY "Participants can view session messages and transcripts"
    ON public.session_messages_and_transcripts FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.session_requests
            WHERE id = session_id AND (learner_id = auth.uid() OR teacher_id = auth.uid())
        )
        OR public.is_admin()
    );

CREATE POLICY "Participants can insert messages in their session"
    ON public.session_messages_and_transcripts FOR INSERT
    WITH CHECK (
        auth.uid() = sender_id AND
        EXISTS (
            SELECT 1 FROM public.session_requests
            WHERE id = session_id AND (learner_id = auth.uid() OR teacher_id = auth.uid())
        )
    );

-- Session Reports and Reviews Policies
CREATE POLICY "Participants can view their session report and reviews"
    ON public.session_reports_and_reviews FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.session_requests
            WHERE id = session_id AND (learner_id = auth.uid() OR teacher_id = auth.uid())
        )
        OR public.is_admin()
    );

CREATE POLICY "Participants can insert or update reports and reviews"
    ON public.session_reports_and_reviews FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.session_requests
            WHERE id = session_id AND (learner_id = auth.uid() OR teacher_id = auth.uid())
        )
        OR public.is_admin()
    );

-- Safety Complaints Policies
CREATE POLICY "Users can create complaints"
    ON public.safety_complaints FOR INSERT
    WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Admins can view and update all complaints, users can view own filed complaints"
    ON public.safety_complaints FOR SELECT
    USING (auth.uid() = reporter_id OR public.is_admin());

CREATE POLICY "Admins can update complaints"
    ON public.safety_complaints FOR UPDATE
    USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- 6. ENABLE SUPABASE REALTIME
-- Wrap publication alteration in safe block for environments without replication permission
DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.session_requests;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.session_messages_and_transcripts;
EXCEPTION
    WHEN OTHERS THEN
        NULL;
END $$;
