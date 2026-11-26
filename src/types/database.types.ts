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
export type PreferredMedium = 'chat' | 'voice' | 'video' | 'slides';

export interface TeacherVerification {
  id: string;
  user_id: string;
  target_language: string;
  bio?: string | null;
  no_script_friendly: boolean;
  proof_doc_url?: string | null;
  grammar_score?: number | null;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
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
