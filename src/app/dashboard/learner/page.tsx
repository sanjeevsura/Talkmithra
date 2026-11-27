'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  MessageSquareText,
  LogOut,
  Sparkles,
  BookOpen,
  Volume2,
  Calendar,
  Compass,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { RoleAuraBadge } from '@/contexts/RoleThemeContext';
import { LearnerBlueprintWizard } from '@/components/learner/LearnerBlueprintWizard';
import { TeacherDiscoveryFeed, VerifiedTeacherCardData } from '@/components/learner/TeacherDiscoveryFeed';
import { CustomRequestModal } from '@/components/learner/CustomRequestModal';
import { MySessionsList } from '@/components/learner/MySessionsList';
import { createClient } from '@/lib/supabase/client';
import { LearnerPreference } from '@/types/database.types';

export default function LearnerDashboardPage() {
  const router = useRouter();
  const { user, profile, isLoading, signOut } = useAuth();
  const { t, currentConfig } = useLanguage();
  const [preferences, setPreferences] = useState<LearnerPreference | null>(null);
  const [activeTab, setActiveTab] = useState<'discovery' | 'blueprint' | 'sessions'>('discovery');
  const [requestModalTeacher, setRequestModalTeacher] = useState<VerifiedTeacherCardData | null>(null);
  const supabase = createClient();

  const loadPreferences = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase
        .from('learner_preferences')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (data) {
        setPreferences(data as LearnerPreference);
      }
    } catch (e) {
      console.warn('Preferences load notice:', e);
    }
  }, [supabase]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth?mode=login');
    } else if (user) {
      loadPreferences(user.id);
    }
  }, [user, isLoading, router, loadPreferences]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#D95D39] animate-pulse flex items-center justify-center text-white">
            <MessageSquareText className="w-5 h-5" />
          </div>
          <p className="text-xs text-[#57534E]">Loading your Learner Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E6DFD5] shadow-warm-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#D95D39] to-[#E8A838] p-[1.5px] flex items-center justify-center">
              <div className="w-full h-full bg-[#FAF8F5] rounded-[9px] flex items-center justify-center text-[#D95D39]">
                <MessageSquareText className="w-4 h-4 stroke-[2.2]" />
              </div>
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#1C1917]">
              Talk<span className="text-[#D95D39]">Mithra</span>
            </span>
          </Link>

          {/* User profile & Logout */}
          <div className="flex items-center gap-4 pr-24 sm:pr-28">
            <RoleAuraBadge />
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-[#1C1917]">
                {profile?.full_name || user.email?.split('@')[0]}
              </span>
              <span className="text-[10px] text-[#57534E]">
                {profile?.role === 'both' ? 'Learner & Teacher' : 'Learner'}
              </span>
            </div>

            <button
              onClick={() => signOut()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#F3EFEA] border border-[#E6DFD5] text-xs font-semibold text-[#57534E] hover:text-[#D95D39] hover:border-[#D95D39]/50 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t('nav.logout', 'Log Out')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[#E6DFD5]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#D95D39]/15 text-[#D95D39] border border-[#D95D39]/30 uppercase tracking-wider">
                Learner Workspace
              </span>
              <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Active
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917] mt-2">
              {t('dashboard.welcomeBack', 'Namaste')}, {profile?.full_name || 'Learner'}!
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Ready for your next spoken conversation? No alphabets required.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center font-bold text-xs">
                🌐
              </div>
              <div className="text-left">
                <p className="text-[10px] text-[#57534E] uppercase font-bold">UI Language</p>
                <p className="text-xs font-bold text-[#1C1917]">{currentConfig.nativeName} ({currentConfig.name})</p>
              </div>
            </div>
          </div>
        </div>

        {/* Spoken-Only Banner */}
        <div className="mt-8 p-6 rounded-3xl bg-gradient-to-r from-[#FAF8F5] via-[#F3EFEA] to-[#FAF8F5] border border-[#E6DFD5] shadow-warm-sm flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#E8A838]/20 text-[#D95D39] flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#1C1917]">
              Spoken & Listening Track Active
            </h3>
            <p className="mt-1 text-xs text-[#57534E] leading-relaxed max-w-3xl">
              {t(
                'dashboard.spokenModeNotice',
                'Your Spoken-Only preference is saved. Teachers will communicate using phonetic transliteration and direct voice audio. You do not need to memorize script characters.'
              )}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-3 p-1.5 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          <button
            onClick={() => setActiveTab('discovery')}
            className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'discovery'
                ? 'bg-[#D95D39] text-white shadow-warm-sm'
                : 'text-[#57534E] hover:bg-[#FAF8F5]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>Find Native Mithras</span>
          </button>

          <button
            onClick={() => setActiveTab('sessions')}
            className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'sessions'
                ? 'bg-[#D95D39] text-white shadow-warm-sm'
                : 'text-[#57534E] hover:bg-[#FAF8F5]'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>My Sessions & AI Practice</span>
          </button>

          <button
            onClick={() => setActiveTab('blueprint')}
            className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'blueprint'
                ? 'bg-[#D95D39] text-white shadow-warm-sm'
                : 'text-[#57534E] hover:bg-[#FAF8F5]'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>My Learning Blueprint</span>
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="mt-8">
          {activeTab === 'discovery' && (
            <TeacherDiscoveryFeed
              learnerPreferences={preferences}
              onRequestSession={(teacher) => setRequestModalTeacher(teacher)}
            />
          )}

          {activeTab === 'sessions' && <MySessionsList />}

          {activeTab === 'blueprint' && (
            <LearnerBlueprintWizard
              initialPreferences={preferences}
              onSaved={(updated) => setPreferences(updated)}
            />
          )}
        </div>

        {/* Request Modal */}
        <CustomRequestModal
          isOpen={!!requestModalTeacher}
          onClose={() => setRequestModalTeacher(null)}
          teacher={requestModalTeacher}
          learnerPreferences={preferences}
          onSuccess={() => {
            setActiveTab('sessions');
          }}
        />

        {/* User Account Details Card */}
        <div className="mt-8 p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          <h4 className="font-bold text-sm text-[#1C1917] mb-4">Account Profile Details</h4>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 rounded-2xl bg-[#F3EFEA]">
              <span className="text-[#57534E] block">Full Name</span>
              <span className="font-bold text-[#1C1917]">{profile?.full_name || 'N/A'}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F3EFEA]">
              <span className="text-[#57534E] block">Email</span>
              <span className="font-bold text-[#1C1917] truncate block">{user.email}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F3EFEA]">
              <span className="text-[#57534E] block">Database Role</span>
              <span className="font-bold text-[#D95D39] capitalize">{profile?.role || 'learner'}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F3EFEA]">
              <span className="text-[#57534E] block">Account Status</span>
              <span className="font-bold text-emerald-700 capitalize">{profile?.account_status || 'active'}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
