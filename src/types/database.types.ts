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
  preferred_medium: PreferredMedium;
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
  // Join fields
  profiles?: Profile;
}

export interface SessionRequest {
  id: string;
  learner_id: string;
  teacher_id: string;
  target_language: string;
  learning_mode: LearningMode;
  preferred_medium: PreferredMedium;
  custom_requirements?: string | null;
  status: 'pending' | 'accepted' | 'completed' | 'cancelled';
  created_at: string;
}
