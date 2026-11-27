'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Volume2,
  Video,
  Mic,
  MessageSquare,
  FileText,
  User,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { SessionRequest } from '@/types/database.types';

export function MySessionsList() {
  const { user } = useAuth();
  const { t, getLanguageConfig } = useLanguage();
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'completed'>('accepted');
  const [sessions, setSessions] = useState<SessionRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createClient();

  const loadSessions = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('session_requests')
        .select(`
          *,
          teacher_profile:teacher_id (
            full_name,
            avatar_url
          )
        `)
        .eq('learner_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setSessions(data as SessionRequest[]);
      } else {
        // Fallback to local storage demo sessions if database table has 0 rows
        const local = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
        // Pre-populate an accepted live session for instant demo readiness if empty
        if (local.length === 0) {
          const demoAccepted: any = {
            id: 'sess-live-demo-1',
            learner_id: user.id,
            teacher_id: 'usr-ananya-te',
            target_language: 'te',
            bridge_language: 'en',
            learning_mode: 'spoken_only',
            preferred_medium: 'voice_call',
            custom_requirements: 'Teach me everyday market and restaurant phrases with correct Telugu pronunciation.',
            scheduled_at: new Date().toISOString(),
            status: 'accepted',
            created_at: new Date().toISOString(),
            teacher_name: 'Ananya Sharma',
          };
          const demoCompleted: any = {
            id: 'sess-completed-demo-2',
            learner_id: user.id,
            teacher_id: 'usr-karthik-ta',
            target_language: 'ta',
            bridge_language: 'en',
            learning_mode: 'spoken_only',
            preferred_medium: 'voice_call',
            custom_requirements: 'Tamil auto bargaining and casual greetings without script.',
            scheduled_at: new Date(Date.now() - 86400000).toISOString(),
            status: 'completed',
            created_at: new Date(Date.now() - 86400000).toISOString(),
            teacher_name: 'Karthik Subramanian',
          };
          setSessions([demoAccepted, demoCompleted]);
        } else {
          setSessions(local);
        }
      }
    } catch (err) {
      console.warn('Session query notice:', err);
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const filteredSessions = sessions.filter((s) => {
    if (activeTab === 'pending') return s.status === 'pending';
    if (activeTab === 'accepted') return s.status === 'accepted' || s.status === 'in_progress';
    if (activeTab === 'completed') return s.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD5]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#D95D39]/10 text-[#D95D39]">
                <Calendar className="w-4 h-4" />
              </span>
              <h2 className="text-xl font-bold text-[#1C1917]">
                {t('mySessions.title', 'My Human Learning Sessions')}
              </h2>
            </div>
            <p className="text-xs text-[#57534E] mt-1">
              {t(
                'mySessions.subtitle',
                'Track your requests, upcoming live calls, and practice with AI Mithra.'
              )}
            </p>
          </div>

          {/* Refresh Button */}
          <button
            onClick={loadSessions}
            className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#57534E] hover:text-[#D95D39] cursor-pointer"
          >
            Refresh
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="pt-4 flex items-center gap-2">
          {[
            { id: 'accepted', label: t('mySessions.tabAccepted', 'Accepted & Upcoming') },
            { id: 'pending', label: t('mySessions.tabPending', 'Pending Requests') },
            { id: 'completed', label: t('mySessions.tabCompleted', 'Completed Lessons') },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#D95D39] text-white shadow-warm-sm'
                    : 'bg-[#FAF8F5] text-[#57534E] hover:bg-[#F3EFEA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Session Cards Feed */}
      {loading ? (
        <div className="p-12 text-center text-xs text-[#78716C]">
          Loading your learning sessions...
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-[#E6DFD5] text-center">
          <p className="text-xs font-semibold text-[#57534E]">
            {activeTab === 'pending' && t('mySessions.noPending', 'No pending session requests.')}
            {activeTab === 'accepted' &&
              t('mySessions.noAccepted', 'No active sessions. Browse top-scored teachers to book one!')}
            {activeTab === 'completed' &&
              t('mySessions.noCompleted', 'No completed lessons yet. Finish your first session to unlock AI Mithra practice.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredSessions.map((session) => {
            const targetCfg = getLanguageConfig(session.target_language);
            const bridgeCfg = getLanguageConfig(session.bridge_language);
            const teacherName = (session as any).teacher_profile?.full_name || (session as any).teacher_name || 'Verified Mithra';

            return (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between"
              >
                <div>
                  {/* Status & Date */}
                  <div className="flex items-center justify-between mb-4">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                        session.status === 'accepted' || session.status === 'in_progress'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : session.status === 'completed'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {session.status}
                    </span>
                    <span className="text-[11px] text-[#78716C] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(session.scheduled_at || session.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Teacher Info */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center font-bold text-sm">
                      {teacherName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1C1917]">{teacherName}</h4>
                      <p className="text-xs text-[#78716C]">
                        {targetCfg.nativeName} ({targetCfg.name}) via {bridgeCfg.name}
                      </p>
                    </div>
                  </div>

                  {/* Blueprint details */}
                  <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] mb-4 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#78716C]">Mode:</span>
                      <span className="font-bold text-[#1C1917]">
                        {session.learning_mode === 'spoken_only'
                          ? 'Spoken & Listening Only'
                          : 'Full Fluency'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#78716C]">Medium:</span>
                      <span className="font-bold text-[#1C1917] capitalize">
                        {session.preferred_medium?.replace('_', ' ') || 'Voice Call'}
                      </span>
                    </div>
                    {session.custom_requirements && (
                      <p className="text-[11px] text-[#57534E] pt-1 border-t border-[#E6DFD5]/60 italic">
                        &quot;{session.custom_requirements}&quot;
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-[#E6DFD5]">
                  {(session.status === 'accepted' || session.status === 'in_progress') && (
                    <Link
                      href={`/session/${session.id}`}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-warm-sm hover:shadow-warm-md hover:opacity-95 transition-all"
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>{t('mySessions.joinLiveRoom', 'Join Live Room')}</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                    </Link>
                  )}

                  {session.status === 'completed' && (
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/practice/${session.id}`}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#1E3A5F]/90 transition-all"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{t('mySessions.practiceAi', 'Practice with AI Voice Mithra')}</span>
                      </Link>
                    </div>
                  )}

                  {session.status === 'pending' && (
                    <div className="text-center py-1">
                      <span className="text-xs text-[#78716C] italic">
                        Waiting for teacher acceptance...
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
