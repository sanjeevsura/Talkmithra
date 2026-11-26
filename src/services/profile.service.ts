import { SupabaseClient } from '@supabase/supabase-js';
import { Profile, UserRole } from '@/types/database.types';

export class ProfileService {
  /**
   * Fetches user profile by user ID
   */
  static async getProfile(supabase: SupabaseClient, userId: string): Promise<Profile | null> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.warn('Profile fetch note:', error.message);
        return null;
      }
      return data as Profile;
    } catch (err) {
      console.error('Failed to get profile:', err);
      return null;
    }
  }

  /**
   * Updates user's UI language preference
   */
  static async updateUiLanguage(supabase: SupabaseClient, userId: string, languageCode: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ ui_language: languageCode, updated_at: new Date().toISOString() })
        .eq('id', userId);

      return !error;
    } catch {
      return false;
    }
  }

  /**
   * Safely checks if a user is an authorized admin
   */
  static async isAdmin(supabase: SupabaseClient, userId: string): Promise<boolean> {
    const profile = await this.getProfile(supabase, userId);
    return profile?.role === 'admin';
  }

  /**
   * Safe route destination calculator based on role
   */
  static getRoleRoute(role?: UserRole | string | null): string {
    switch (role) {
      case 'admin':
        return '/admin-vault';
      case 'teacher':
        return '/dashboard/teacher';
      case 'learner':
      default:
        return '/dashboard/learner';
    }
  }
}
