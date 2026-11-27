export type UserRole = 'learner' | 'teacher' | 'both' | 'admin';
export type AccountStatus = 'active' | 'pending_verification' | 'suspended';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string | null;
  ui_language: string;
  role: UserRole;
  is_verified_teacher: boolean;
  account_status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export type LearningMode = 'spoken_only' | 'full_script';
export type PreferredMedium = 'chat' | 'voice' | 'video' | 'presentation';

export function normalizePreferredMedium(
  medium: PreferredMedium[] | PreferredMedium | string[] | string | undefined | null
): PreferredMedium[] {
  if (!medium) return ['voice', 'chat'];
  if (Array.isArray(medium)) {
    const valid = medium.filter((m) =>
      ['chat', 'voice', 'video', 'presentation'].includes(m as any)
    ) as PreferredMedium[];
    return valid.length > 0 ? valid : ['voice', 'chat'];
  }
  if (typeof medium === 'string') {
    if (medium === 'voice_call') return ['voice'];
    if (medium.startsWith('[')) {
      try {
        const parsed = JSON.parse(medium);
        if (Array.isArray(parsed)) return normalizePreferredMedium(parsed);
      } catch {}
    }
    if (['chat', 'voice', 'video', 'presentation'].includes(medium)) {
      return [medium as PreferredMedium];
    }
  }
  return ['voice', 'chat'];
}

export interface LearnerPreference {
  user_id: string;
  age_group: '18-24' | '25-34' | '35-44' | '45+';
  gender?: string | null;
  city_state: string;
  known_languages: string[];
  target_language: string;
  preferred_dialect?: string | null;
  learning_mode: LearningMode;
  proficiency_level: string;
  learning_goal: string;
  preferred_medium: PreferredMedium[];
  custom_teaching_style: string;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherVerification {
  id: string;
  user_id: string;
  target_language: string;
  bridge_language: string;
  spoken_only_specialist: boolean;
  government_id_url: string;
  target_lang_proof_url: string;
  bridge_lang_proof_url: string;
  unscripted_voice_sample_url: string;
  teaching_methodology_bio: string;
  code_of_conduct_accepted: boolean;
  target_lang_score: number;
  bridge_lang_score: number;
  overall_score: number;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string | null;
  created_at: string;
  updated_at?: string;
  profiles?: Partial<Profile> | null;
}

export type SessionStatus = 'pending' | 'accepted' | 'declined' | 'in_progress' | 'completed' | 'cancelled';

export interface SessionRequest {
  id: string;
  learner_id: string;
  teacher_id: string;
  target_language: string;
  bridge_language: string;
  learning_mode: LearningMode;
  preferred_medium: PreferredMedium[];
  custom_requirements: string;
  scheduled_time?: string | null;
  scheduled_at?: string | null;
  status: SessionStatus;
  created_at: string;
  updated_at?: string;
  learner?: Profile | null;
  teacher?: Profile | null;
  teacher_verification?: TeacherVerification | null;
}

export type MessageContentType = 'chat' | 'speech_transcript' | 'teacher_note' | 'learning_phrase';

export interface SessionMessage {
  id: string;
  session_id: string;
  sender_id: string;
  sender_role?: 'learner' | 'teacher' | 'system';
  sender_name?: string;
  message_type?: string;
  content: string;
  content_type?: MessageContentType;
  phonetic_note?: string | null;
  language?: string | null;
  is_flagged_abusive?: boolean;
  flag_reason?: string | null;
  is_phonetic_card?: boolean;
  phonetic_tag?: {
    native: string;
    phonetic: string;
    meaning: string;
    slangNote?: string;
  } | null;
  created_at: string;
  sender_profile?: Profile | null;
}

export interface ExtractedVocabularyItem {
  phrase: string;
  phonetic: string;
  meaning: string;
  slang_note?: string;
  nuance?: string;
  example_sentence?: string;
}

export interface SessionReportAndReview {
  id: string;
  session_id: string;
  teacher_summary?: string | null;
  extracted_vocabulary: ExtractedVocabularyItem[];
  learner_rating?: number | null;
  learner_review?: string | null;
  teacher_rating?: number | null;
  teacher_review?: string | null;
  created_at: string;
  updated_at?: string;
}

export type SafetyComplaintCategory =
  | 'abusive_language'
  | 'harassment'
  | 'inappropriate_behavior'
  | 'no_show'
  | 'unqualified_teaching'
  | 'impersonation'
  | 'other';

export type SafetyComplaintStatus = 'open' | 'investigating' | 'resolved' | 'dismissed' | 'user_suspended';

export interface SafetyComplaint {
  id: string;
  reporter_id: string;
  reported_user_id: string;
  session_id?: string | null;
  category: SafetyComplaintCategory;
  description: string;
  ai_auto_flagged: boolean;
  status: SafetyComplaintStatus;
  created_at: string;
  updated_at?: string;
  reporter?: Profile | null;
  reported_user?: Profile | null;
  session?: SessionRequest | null;
}
