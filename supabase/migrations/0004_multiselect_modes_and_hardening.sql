-- ====================================================================
-- TALKMITHRA MIGRATION: 0004_multiselect_modes_and_hardening.sql
-- Multi-Select Communication Modes, Schema Hardening & Clean Real Data
-- ====================================================================

-- 1. UPGRADE LEARNER PREFERENCES TO MULTI-SELECT PREFERRED MEDIUM (TEXT[])
DO $$
BEGIN
    -- Drop old check constraint if present
    ALTER TABLE public.learner_preferences DROP CONSTRAINT IF EXISTS learner_preferences_preferred_medium_check;

    -- Alter column type to TEXT[] if it is currently scalar text
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'learner_preferences' 
        AND column_name = 'preferred_medium' 
        AND data_type = 'text'
    ) THEN
        ALTER TABLE public.learner_preferences 
            ALTER COLUMN preferred_medium TYPE TEXT[] 
            USING CASE 
                WHEN preferred_medium IS NULL THEN ARRAY['voice'::text, 'chat'::text]
                WHEN preferred_medium = 'voice_call' THEN ARRAY['voice'::text, 'chat'::text]
                ELSE ARRAY[preferred_medium]
            END;
    END IF;

    -- Add default for preferred_medium as array
    ALTER TABLE public.learner_preferences 
        ALTER COLUMN preferred_medium SET DEFAULT ARRAY['voice'::text, 'chat'::text];

    -- Re-add check constraint for array values
    ALTER TABLE public.learner_preferences
        ADD CONSTRAINT learner_preferences_preferred_medium_check 
        CHECK (
            cardinality(preferred_medium) >= 1 AND 
            preferred_medium <@ ARRAY['chat'::text, 'voice'::text, 'video'::text, 'presentation'::text]
        );
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Notice updating learner_preferences preferred_medium: %', SQLERRM;
END $$;


-- 2. UPGRADE SESSION REQUESTS TO MULTI-SELECT PREFERRED MEDIUM (TEXT[])
DO $$
BEGIN
    -- Drop old check constraint if present
    ALTER TABLE public.session_requests DROP CONSTRAINT IF EXISTS session_requests_preferred_medium_check;

    -- Alter column type to TEXT[] if it is currently scalar text
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'session_requests' 
        AND column_name = 'preferred_medium' 
        AND data_type = 'text'
    ) THEN
        ALTER TABLE public.session_requests 
            ALTER COLUMN preferred_medium TYPE TEXT[] 
            USING CASE 
                WHEN preferred_medium IS NULL THEN ARRAY['voice'::text, 'chat'::text]
                WHEN preferred_medium = 'voice_call' THEN ARRAY['voice'::text, 'chat'::text]
                ELSE ARRAY[preferred_medium]
            END;
    END IF;

    -- Add default for preferred_medium as array
    ALTER TABLE public.session_requests 
        ALTER COLUMN preferred_medium SET DEFAULT ARRAY['voice'::text, 'chat'::text];

    -- Re-add check constraint for array values
    ALTER TABLE public.session_requests
        ADD CONSTRAINT session_requests_preferred_medium_check 
        CHECK (
            cardinality(preferred_medium) >= 1 AND 
            preferred_medium <@ ARRAY['chat'::text, 'voice'::text, 'video'::text, 'presentation'::text]
        );
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE 'Notice updating session_requests preferred_medium: %', SQLERRM;
END $$;


-- 3. ENSURE TEACHER DISCOVERY QUERY EFFICIENCY
CREATE INDEX IF NOT EXISTS idx_teacher_verif_approved_score 
ON public.teacher_verifications(status, overall_score DESC)
WHERE status = 'approved';

CREATE INDEX IF NOT EXISTS idx_profiles_verified_teacher 
ON public.profiles(is_verified_teacher) 
WHERE is_verified_teacher = TRUE;


-- 4. HARDEN SIGNUP NEW USER PROFILE TRIGGER
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_intended_role TEXT;
    v_full_name TEXT;
    v_ui_lang TEXT;
BEGIN
    -- Whitelist role from metadata, default to 'learner'
    v_intended_role := COALESCE(NEW.raw_user_meta_data->>'intended_role', 'learner');
    IF v_intended_role NOT IN ('learner', 'teacher') THEN
        v_intended_role := 'learner';
    END IF;

    -- Extract full name and language preference
    v_full_name := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), 'TalkMithra User');
    v_ui_lang := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'ui_language'), ''), 'en');

    INSERT INTO public.profiles (
        id,
        email,
        full_name,
        ui_language,
        role,
        is_verified_teacher,
        account_status,
        created_at,
        updated_at
    ) VALUES (
        NEW.id,
        COALESCE(NEW.email, ''),
        v_full_name,
        v_ui_lang,
        v_intended_role::public.user_role,
        FALSE,
        'active'::public.account_status,
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO UPDATE
    SET 
        email = EXCLUDED.email,
        full_name = CASE WHEN public.profiles.full_name = 'TalkMithra User' THEN EXCLUDED.full_name ELSE public.profiles.full_name END,
        updated_at = NOW();

    RETURN NEW;
EXCEPTION
    WHEN OTHERS THEN
        RAISE WARNING 'handle_new_user error for %: %', NEW.id, SQLERRM;
        RETURN NEW;
END;
$$;
