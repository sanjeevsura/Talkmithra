'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Inbox,
  Check,
  X,
  Clock,
  Sparkles,
  ArrowRight,
  Video,
  Mic,
  MessageSquare,
  Monitor,
  User,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { SessionRequest } from '@/types/database.types';

export function TeacherSessionQueue() {
  const { user } = useAuth();
  const { t, getLanguageConfig } = useLanguage();
  const [activeTab, setActiveTab] = useState<'pending' | 'accepted' | 'completed'>('pending');
  const [requests, setRequests] = useState<SessionRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const supabase = createClient();

  const loadRequests = useCallback(async () => {
    if (!user) return;
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('session_requests')
        .select(`
          *,
          learner_profile:learner_id (
            full_name,
            avatar_url
          )
        `)
        .eq('teacher_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setRequests(data as SessionRequest[]);
      } else {
        // Fallback for demo or when database table has no rows for current user
        const local = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
        const teacherSessions = local.filter((s: any) => s.teacher_id === user.id);

        if (teacherSessions.length === 0) {
          const samplePending: any = {
            id: 'req-teacher-demo-1',
            learner_id: 'usr-learner-suresh',
            teacher_id: user.id,
            target_language: 'te',
            bridge_language: 'en',
            learning_mode: 'spoken_only',
            preferred_medium: 'voice_call',
            custom_requirements: 'I recently moved to Vijayawada. I need to learn polite greetings, asking for bus/auto directions, and ordering Andhra meals with correct pronunciation.',
            scheduled_at: new Date(Date.now() + 3600000).toISOString(),
            status: 'pending',
            created_at: new Date().toISOString(),
            learner_name: 'Suresh Kumar',
          };
          const sampleAccepted: any = {
            id: 'req-teacher-demo-2',
            learner_id: 'usr-learner-priya',
            teacher_id: user.id,
            target_language: 'te',
            bridge_language: 'en',
            learning_mode: 'spoken_only',
            preferred_medium: 'voice_call',
            custom_requirements: 'Conversational Telugu slang and common idioms for office small talk.',
            scheduled_at: new Date().toISOString(),
            status: 'accepted',
            created_at: new Date().toISOString(),
            learner_name: 'Priya Verma',
          };
          setRequests([samplePending, sampleAccepted]);
        } else {
          setRequests(teacherSessions);
        }
      }
    } catch (err) {
      console.warn('Teacher requests query notice:', err);
    } finally {
      setLoading(false);
    }
  }, [user, supabase]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  // Handle Accept or Decline
  const handleUpdateStatus = async (sessionId: string, newStatus: 'accepted' | 'declined') => {
    try {
      const { error } = await supabase
        .from('session_requests')
        .update({ status: newStatus })
        .eq('id', sessionId);

      if (error) {
        console.warn('Status update fallback to local storage:', error);
      }

      // Update state locally
      setRequests((prev) =>
        prev.map((r) => (r.id === sessionId ? { ...r, status: newStatus } : r))
      );

      // Update demo localStorage
      const local = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
      const updated = local.map((s: any) =>
        s.id === sessionId ? { ...s, status: newStatus } : s
      );
      localStorage.setItem('talkmithra_demo_sessions', JSON.stringify(updated));

      setActionSuccess(
        newStatus === 'accepted'
          ? 'Session accepted! Live conversation room is now active.'
          : 'Session declined.'
      );
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'accepted') return r.status === 'accepted' || r.status === 'in_progress';
    if (activeTab === 'completed') return r.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD5]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F]">
                <Inbox className="w-4 h-4" />
              </span>
              <h2 className="text-xl font-bold text-[#1C1917]">
                Teacher Request Queue & Active Sessions
              </h2>
            </div>
            <p className="text-xs text-[#57534E] mt-1">
              Inspect student blueprints, accept bookings, and launch live conversation rooms.
            </p>
          </div>

          <button
            onClick={loadRequests}
            className="px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#57534E] hover:text-[#1E3A5F] cursor-pointer"
          >
            Refresh Queue
          </button>
        </div>

        {/* Action alert message */}
        {actionSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{actionSuccess}</span>
          </motion.div>
        )}

        {/* Tab Buttons */}
        <div className="pt-4 flex items-center gap-2">
          {[
            { id: 'pending', label: 'Incoming Requests' },
            { id: 'accepted', label: 'Accepted & Upcoming' },
            { id: 'completed', label: 'Completed Lessons' },
          ].map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1E3A5F] text-white shadow-warm-sm'
                    : 'bg-[#FAF8F5] text-[#57534E] hover:bg-[#F3EFEA]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Requests Feed */}
      {loading ? (
        <div className="p-12 text-center text-xs text-[#78716C]">
          Loading teacher queue...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-[#E6DFD5] text-center">
          <p className="text-xs font-semibold text-[#57534E]">
            {activeTab === 'pending' && 'No new incoming session requests at this time.'}
            {activeTab === 'accepted' && 'No accepted sessions scheduled currently.'}
            {activeTab === 'completed' && 'No completed sessions logged yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {filteredRequests.map((request) => {
              const targetCfg = getLanguageConfig(request.target_language);
              const bridgeCfg = getLanguageConfig(request.bridge_language);
              const learnerName =
                (request as any).learner_profile?.full_name ||
                (request as any).learner_name ||
                'Enthusiastic Learner';

              return (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between"
                >
                  <div>
                    {/* Header Details */}
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full border ${
                          request.status === 'accepted'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : request.status === 'completed'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {request.status}
                      </span>
                      <span className="text-[11px] text-[#78716C] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(request.scheduled_at || request.created_at).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {/* Learner Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center font-bold text-sm">
                        {learnerName.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-sm text-[#1C1917]">{learnerName}</h4>
                        <p className="text-xs text-[#78716C]">
                          Wants to learn <strong>{targetCfg.nativeName} ({targetCfg.name})</strong> via {bridgeCfg.name}
                        </p>
                      </div>
                    </div>

                    {/* Blueprint Specifications */}
                    <div className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] mb-4 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#78716C]">Learning Track:</span>
                        <span className="font-bold text-[#1C1917] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-[#D95D39]" />
                          {request.learning_mode === 'spoken_only'
                            ? 'Spoken-Only (Phonetics, No Script)'
                            : 'Full Fluency'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#78716C]">Medium:</span>
                        <span className="font-bold text-[#1C1917] capitalize">
                          {request.preferred_medium?.replace('_', ' ') || 'Voice Call'}
                        </span>
                      </div>

                      {request.custom_requirements && (
                        <div className="pt-2 border-t border-[#E6DFD5]/70">
                          <span className="text-[10px] uppercase font-bold text-[#78716C] block mb-0.5">
                            Learner&apos;s Custom Goal:
                          </span>
                          <p className="text-xs text-[#1C1917] italic leading-relaxed">
                            &quot;{request.custom_requirements}&quot;
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 border-t border-[#E6DFD5]">
                    {request.status === 'pending' && (
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleUpdateStatus(request.id, 'accepted')}
                          className="flex-1 py-2.5 px-3 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-[#1E3A5F]/90 transition-all cursor-pointer shadow-warm-sm"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Accept Request</span>
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(request.id, 'declined')}
                          className="py-2.5 px-3 rounded-xl bg-[#FAF8F5] text-red-700 border border-red-200 text-xs font-bold flex items-center justify-center gap-1 hover:bg-red-50 transition-all cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>
                    )}

                    {(request.status === 'accepted' || request.status === 'in_progress') && (
                      <Link
                        href={`/session/${request.id}`}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#1E3A5F] to-[#2D5A88] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-warm-sm hover:opacity-95 transition-all"
                      >
                        <Mic className="w-3.5 h-3.5" />
                        <span>Launch Live Session Room</span>
                        <ArrowRight className="w-3.5 h-3.5 ml-auto" />
                      </Link>
                    )}

                    {request.status === 'completed' && (
                      <div className="text-center py-1">
                        <span className="text-xs text-emerald-700 font-bold">
                          Lesson Completed & Transcript Logged
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
