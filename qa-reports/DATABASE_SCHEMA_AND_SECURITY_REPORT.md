# TalkMithra: Database Schema, Multi-Select Modes & Security Report

**Date:** November 27, 2026  
**Auditor:** Database Security Architect & PostgreSQL Engineer  
**Status:** **SECURE & FORWARD-MIGRATED**  

---

## 1. Multi-Select Communication Modes Schema (`0004_multiselect_modes_and_hardening.sql`)

To satisfy the requirement that learners can select multiple modes simultaneously (e.g. `Voice Call + Realtime Chat` or `Voice + Video + Presentation`), `preferred_medium` was migrated from a scalar `TEXT` to an array `TEXT[]`.

### Schema Details:
```sql
-- Upgraded learner_preferences
ALTER TABLE public.learner_preferences 
    ALTER COLUMN preferred_medium TYPE TEXT[] 
    USING ARRAY[preferred_medium];

ALTER TABLE public.learner_preferences 
    ALTER COLUMN preferred_medium SET DEFAULT ARRAY['voice'::text, 'chat'::text];

ALTER TABLE public.learner_preferences
    ADD CONSTRAINT learner_preferences_preferred_medium_check 
    CHECK (
        cardinality(preferred_medium) >= 1 AND 
        preferred_medium <@ ARRAY['chat'::text, 'voice'::text, 'video'::text, 'presentation'::text]
    );

-- Upgraded session_requests
ALTER TABLE public.session_requests 
    ALTER COLUMN preferred_medium TYPE TEXT[] 
    USING ARRAY[preferred_medium];

ALTER TABLE public.session_requests 
    ALTER COLUMN preferred_medium SET DEFAULT ARRAY['voice'::text, 'chat'::text];

ALTER TABLE public.session_requests
    ADD CONSTRAINT session_requests_preferred_medium_check 
    CHECK (
        cardinality(preferred_medium) >= 1 AND 
        preferred_medium <@ ARRAY['chat'::text, 'voice'::text, 'video'::text, 'presentation'::text]
    );
```

### Backward Compatibility Helper:
TypeScript handles legacy single-string records seamlessly via `normalizePreferredMedium`:
```ts
export function normalizePreferredMedium(
  medium: PreferredMedium[] | PreferredMedium | string[] | string | undefined | null
): PreferredMedium[] {
  if (!medium) return ['voice', 'chat'];
  if (Array.isArray(medium)) return medium as PreferredMedium[];
  if (typeof medium === 'string') return [medium as PreferredMedium];
  return ['voice', 'chat'];
}
```

---

## 2. Row-Level Security (RLS) Policy Audit

| Table | RLS Status | Read Policy | Write Policy | Update / Delete Policy |
| :--- | :--- | :--- | :--- | :--- |
| `profiles` | **ACTIVE** | Public can read approved teacher profiles; users can read own profile. | System trigger on auth signup. | Users can update own profile (role/status locked). |
| `learner_preferences` | **ACTIVE** | User can read own preferences. | User can insert/upsert own preferences. | User can update own preferences. |
| `teacher_verifications` | **ACTIVE** | Public can read approved teachers; user reads own verification; admins read all. | Authenticated teachers can insert own verification. | Only authorized admins can approve/reject. |
| `session_requests` | **ACTIVE** | Only learner and teacher of session can read. | Learner can create request for verified teacher. | Only learner or teacher can transition status. |
| `session_messages_and_transcripts` | **ACTIVE** | Only session participants can read messages. | Only authenticated participant can post. | Immutable (no deletions). |
| `session_reports_and_reviews` | **ACTIVE** | Session participants and admins can read. | Participants submit own review. | Reviews cannot be modified by the other party. |
| `safety_complaints` | **ACTIVE** | Reporter can read own complaints; admins read all. | Authenticated users can submit complaints. | Only admins can update status / suspend. |
| `admin_audit_logs` | **ACTIVE** | Strictly restricted to users with `role = 'admin'`. | Server-side / Admin functions only. | Immutable. |

---

## 3. Storage Bucket Security

- `teacher-documents` bucket:
  - Document uploads are segregated by `auth.uid()`.
  - Identity verification proofs (Aadhaar, Passport, University degrees) are accessible strictly by the teacher who uploaded them and authorized platform administrators.
  - Public read access is limited to approved unscripted voice sample audio.
