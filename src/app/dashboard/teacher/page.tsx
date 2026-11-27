'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  MessageSquareText,
  LogOut,
  GraduationCap,
  ShieldAlert,
  Inbox,
  FileCheck,
  Award,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { RoleAuraBadge } from '@/contexts/RoleThemeContext';
import { TeacherVerificationStudio } from '@/components/teacher/TeacherVerificationStudio';
import { TeacherSessionQueue } from '@/components/teacher/TeacherSessionQueue';
import { createClient } from '@/lib/supabase/client';
import { TeacherVerification } from '@/types/database.types';

export default function TeacherDashboardPage() {
  const router = useRouter();
  const { user, profile, isLoading, signOut } = useAuth();
  const { t, currentConfig } = useLanguage();
  const [verification, setVerification] = useState<TeacherVerification | null>(null);
  const [activeTab, setActiveTab] = useState<'queue' | 'verification'>('queue');
  const supabase = createClient();

  const loadVerification = useCallback(async (userId: string) => {
    try {
      const { data } = await supabase
        .from('teacher_verifications')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (data) {
        setVerification(data as TeacherVerification);
      }
    } catch (e) {
      console.warn('Verification load notice:', e);
    }
  }, [supabase]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/auth?mode=login');
    } else if (user) {
      loadVerification(user.id);
    }
  }, [user, isLoading, router, loadVerification]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#1E3A5F] animate-pulse flex items-center justify-center text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <p className="text-xs text-[#57534E]">Loading your Teacher Workspace...</p>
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
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#1E3A5F] to-[#E8A838] p-[1.5px] flex items-center justify-center">
              <div className="w-full h-full bg-[#FAF8F5] rounded-[9px] flex items-center justify-center text-[#1E3A5F]">
                <MessageSquareText className="w-4 h-4 stroke-[2.2]" />
              </div>
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#1C1917]">
              Talk<span className="text-[#1E3A5F]">Mithra</span>
            </span>
          </Link>

          {/* User profile & Logout */}
          <div className="flex items-center gap-4 pr-24 sm:pr-28">
            <RoleAuraBadge />
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-[#1C1917]">
                {profile?.full_name || user.email?.split('@')[0]}
              </span>
              <span className="text-[10px] text-[#57534E]">Teacher / Mithra</span>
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
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#1E3A5F]/15 text-[#1E3A5F] border border-[#1E3A5F]/30 uppercase tracking-wider">
                Teacher Workspace
              </span>
              <span className="text-xs text-amber-800 font-semibold bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                {profile?.is_verified_teacher ? 'Verified Mithra' : 'Verification Pending'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917] mt-2">
              {t('dashboard.welcomeBack', 'Namaste')}, {profile?.full_name || 'Teacher'}!
            </h1>
            <p className="text-sm text-[#57534E] mt-1">
              Thank you for sharing your mother tongue with enthusiastic learners across India.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center font-bold text-xs">
                🌐
              </div>
              <div className="text-left">
                <p className="text-[10px] text-[#57534E] uppercase font-bold">UI Language</p>
                <p className="text-xs font-bold text-[#1C1917]">{currentConfig.nativeName} ({currentConfig.name})</p>
              </div>
            </div>
          </div>
        </div>

        {/* Verification Status Banner */}
        <div className="mt-8 p-6 rounded-3xl bg-[#FAF8F5] border border-amber-300 shadow-warm-sm flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-base text-[#1C1917]">
              Teacher Verification In Progress
            </h3>
            <p className="mt-1 text-xs text-[#57534E] leading-relaxed max-w-3xl">
              {t(
                'dashboard.teacherWelcomeNotice',
                'Welcome to the Mithra teaching community. Complete your 4-layer verification and dual-language assessment to unlock student matching.'
              )}{' '}
              As per security guidelines, teaching privileges require passing KYC identity checks, dual-language proof verification, a 30s voice sample, and scoring 80%+ on our anti-cheating proctored test.
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="mt-8 flex flex-wrap gap-3 p-1.5 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          <button
            onClick={() => setActiveTab('queue')}
            className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'queue'
                ? 'bg-[#1E3A5F] text-white shadow-warm-sm'
                : 'text-[#57534E] hover:bg-[#FAF8F5]'
            }`}
          >
            <Inbox className="w-4 h-4" />
            <span>Session Requests & Active Rooms</span>
          </button>

          <button
            onClick={() => setActiveTab('verification')}
            className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'verification'
                ? 'bg-[#1E3A5F] text-white shadow-warm-sm'
                : 'text-[#57534E] hover:bg-[#FAF8F5]'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>4-Layer Verification Studio</span>
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="mt-8">
          {activeTab === 'queue' && <TeacherSessionQueue />}

          {activeTab === 'verification' && (
            <TeacherVerificationStudio
              existingVerification={verification}
              onSubmitted={() => {
                if (user) loadVerification(user.id);
              }}
            />
          )}
        </div>

        {/* Workspace Quick Grid */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center mb-4">
                <Inbox className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-[#1C1917]">Session Requests Queue</h4>
              <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                Review and accept student conversation requests with customized requirements and preferred medium (voice, chat, or presentation).
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#1E3A5F]">0 Pending Requests</span>
              <span className="text-[10px] text-[#57534E]">Queue</span>
            </div>
          </div>

          {/* Card 2 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center mb-4">
                <FileCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-[#1C1917]">Log Session Reports</h4>
              <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                Record new words taught during sessions, log pronunciation tips, and generate post-session mini quizzes for your students.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] flex items-center justify-between text-xs">
              <span className="font-semibold text-[#D95D39]">Report Studio</span>
              <span className="text-[10px] text-[#57534E]">Ready</span>
            </div>
          </div>

          {/* Card 3 */}
          <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-700 flex items-center justify-center mb-4">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-base text-[#1C1917]">Verification Assessment</h4>
              <p className="text-xs text-[#57534E] mt-1.5 leading-relaxed">
                Complete the brief 20-question grammar & conversational suitability test to unlock verified teacher status and badge.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-700">Verification Pending</span>
              <span className="text-[10px] text-[#57534E]">Take Test</span>
            </div>
          </div>
        </div>

        {/* User Account Details Card */}
        <div className="mt-8 p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          <h4 className="font-bold text-sm text-[#1C1917] mb-4">Mithra Profile Summary</h4>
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
              <span className="font-bold text-[#1E3A5F] capitalize">{profile?.role || 'teacher'}</span>
            </div>
            <div className="p-3 rounded-2xl bg-[#F3EFEA]">
              <span className="text-[#57534E] block">Verification Status</span>
              <span className="font-bold text-amber-800">
                {profile?.is_verified_teacher ? 'Verified' : 'Pending Verification'}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
