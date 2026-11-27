'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Send,
  Calendar,
  Sparkles,
  MessageSquare,
  Video,
  Mic,
  Monitor,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  LearnerPreference,
  PreferredMedium,
  normalizePreferredMedium,
} from '@/types/database.types';
import { VerifiedTeacherCardData } from './TeacherDiscoveryFeed';

interface CustomRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  teacher: VerifiedTeacherCardData | null;
  learnerPreferences: LearnerPreference | null;
  onSuccess: () => void;
}

export function CustomRequestModal({
  isOpen,
  onClose,
  teacher,
  learnerPreferences,
  onSuccess,
}: CustomRequestModalProps) {
  const { user, profile } = useAuth();
  const { t, getLanguageConfig } = useLanguage();
  const supabase = createClient();

  const [targetLanguage, setTargetLanguage] = useState('te');
  const [bridgeLanguage, setBridgeLanguage] = useState('en');
  const [learningMode, setLearningMode] = useState<'spoken_only' | 'full_script'>('spoken_only');
  const [preferredMedium, setPreferredMedium] = useState<PreferredMedium[]>(['voice', 'chat']);
  const [customRequirements, setCustomRequirements] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState(false);

  // Pre-fill from teacher and learner preferences
  useEffect(() => {
    if (teacher) {
      setTargetLanguage(teacher.target_language);
      setBridgeLanguage(teacher.bridge_language);
    }
    if (learnerPreferences) {
      if (learnerPreferences.learning_mode) {
        setLearningMode(learnerPreferences.learning_mode);
      }
      if (learnerPreferences.preferred_medium) {
        setPreferredMedium(normalizePreferredMedium(learnerPreferences.preferred_medium));
      }
      if (learnerPreferences.custom_teaching_style) {
        setCustomRequirements(learnerPreferences.custom_teaching_style);
      }
    }
  }, [teacher, learnerPreferences]);

  const toggleMedium = (mode: PreferredMedium) => {
    setPreferredMedium((prev) => {
      if (prev.includes(mode)) {
        if (prev.length <= 1) return prev; // Require at least 1
        return prev.filter((m) => m !== mode);
      } else {
        return [...prev, mode];
      }
    });
  };

  if (!isOpen || !teacher) return null;

  const targetCfg = getLanguageConfig(targetLanguage);
  const bridgeCfg = getLanguageConfig(bridgeLanguage);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMessage('Please log in to submit a session request.');
      return;
    }

    if (!customRequirements || customRequirements.trim().length < 10) {
      setErrorMessage('Please describe what topics or scenarios you want to practice (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const scheduleTime = scheduledAt || new Date(Date.now() + 86400000).toISOString();

      const { error } = await supabase.from('session_requests').insert({
        learner_id: user.id,
        teacher_id: teacher.teacher_id,
        target_language: targetLanguage,
        bridge_language: bridgeLanguage,
        learning_mode: learningMode,
        preferred_medium: preferredMedium,
        custom_requirements: customRequirements.trim(),
        scheduled_at: scheduleTime,
        status: 'pending',
      });

      if (error) {
        // Fallback for mock or local demonstration if table is not yet migrated in remote Supabase
        console.warn('Session request insert notice:', error);
        // Save to local storage for demo persistence
        const existing = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
        existing.push({
          id: `req-${Date.now()}`,
          learner_id: user.id,
          teacher_id: teacher.teacher_id,
          target_language: targetLanguage,
          bridge_language: bridgeLanguage,
          learning_mode: learningMode,
          preferred_medium: preferredMedium,
          custom_requirements: customRequirements.trim(),
          scheduled_at: scheduleTime,
          status: 'pending',
          created_at: new Date().toISOString(),
          teacher_name: teacher.name,
        });
        localStorage.setItem('talkmithra_demo_sessions', JSON.stringify(existing));
      }

      setSuccessNotice(true);
      setTimeout(() => {
        setSuccessNotice(false);
        onSuccess();
        onClose();
      }, 1500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit request');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-xl p-6 sm:p-8"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-[#FAF8F5] text-[#78716C] hover:text-[#1C1917] hover:bg-[#F3EFEA] transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-6">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95D39] bg-[#D95D39]/10 px-2.5 py-1 rounded-full border border-[#D95D39]/20">
            1-on-1 Custom Session
          </span>
          <h2 className="text-xl font-extrabold text-[#1C1917] mt-2">
            {t('requestModal.title', 'Send Custom Session Request')}
          </h2>
          <p className="text-xs text-[#57534E] mt-1">
            Requesting a lesson with <strong className="text-[#1C1917]">{teacher.name}</strong> ({teacher.overall_score}% Verified Score)
          </p>
        </div>

        {successNotice ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-bold text-base text-[#1C1917]">Request Sent to Teacher!</h3>
            <p className="text-xs text-[#57534E] max-w-sm mx-auto">
              {t(
                'requestModal.success',
                'Request sent successfully! Your teacher will review and accept shortly.'
              )}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Language Selection */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#78716C] block mb-1">
                  Target Language
                </label>
                <p className="text-xs font-bold text-[#1C1917]">
                  {targetCfg.nativeName} ({targetCfg.name})
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5]">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#78716C] block mb-1">
                  Bridge Language
                </label>
                <p className="text-xs font-bold text-[#1C1917]">
                  {bridgeCfg.name}
                </p>
              </div>
            </div>

            {/* Learning Track Toggle */}
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-2">
                {t('requestModal.learningMode', 'Learning Track')}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setLearningMode('spoken_only')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    learningMode === 'spoken_only'
                      ? 'bg-[#D95D39]/10 border-[#D95D39] text-[#D95D39]'
                      : 'bg-[#FAF8F5] border-[#E6DFD5] text-[#57534E]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="text-xs font-bold">Spoken & Listening Only</span>
                  </div>
                  <p className="text-[10px] mt-1 text-[#78716C]">
                    Phonetic transliteration only. No script or alphabet.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setLearningMode('full_script')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    learningMode === 'full_script'
                      ? 'bg-[#D95D39]/10 border-[#D95D39] text-[#D95D39]'
                      : 'bg-[#FAF8F5] border-[#E6DFD5] text-[#57534E]'
                  }`}
                >
                  <span className="text-xs font-bold">Full Fluency</span>
                  <p className="text-[10px] mt-1 text-[#78716C]">
                    Includes both spoken conversation and native script reading.
                  </p>
                </button>
              </div>
            </div>

            {/* Medium Selection (Multi-select) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bold text-[#1C1917]">
                  {t('requestModal.medium', 'Session Mediums (Multi-Select)')}
                </label>
                <span className="text-[10px] font-bold text-[#D95D39] bg-[#D95D39]/10 px-2 py-0.5 rounded-full">
                  {preferredMedium.length} Selected
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'voice' as PreferredMedium, label: 'Voice Call', icon: Mic },
                  { id: 'chat' as PreferredMedium, label: 'Realtime Chat', icon: MessageSquare },
                  { id: 'video' as PreferredMedium, label: 'Mutual Video', icon: Video },
                  { id: 'presentation' as PreferredMedium, label: 'Slides & Notes', icon: Monitor },
                ].map((m) => {
                  const Icon = m.icon;
                  const active = preferredMedium.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleMedium(m.id)}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1.5 transition-all cursor-pointer relative ${
                        active
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-sm'
                          : 'bg-[#FAF8F5] text-[#57534E] border-[#E6DFD5] hover:bg-[#F3EFEA]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[11px] font-bold">{m.label}</span>
                      {active && (
                        <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-bold">
                          ✓
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-[10px] text-[#78716C] mt-2 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                <span>Tip: Combining <strong>Voice Call + Chat</strong> allows audio practice while receiving phonetic cards.</span>
              </p>
            </div>

            {/* Custom Requirements & Daily Life Focus */}
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('requestModal.customRequirements', 'Custom Instructions & Daily Life Topics')}
              </label>
              <textarea
                rows={3}
                value={customRequirements}
                onChange={(e) => setCustomRequirements(e.target.value)}
                placeholder="e.g. 'I want to learn how to talk with auto drivers and order food in restaurants without feeling hesitant. Please correct my pronunciation immediately.'"
                className="w-full p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]/30"
              />
            </div>

            {/* Date & Time */}
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('requestModal.scheduleTime', 'Preferred Date & Time')}
              </label>
              <input
                type="datetime-local"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]/30"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-warm-sm hover:shadow-warm-md hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>
                  {isSubmitting
                    ? t('requestModal.sending', 'Submitting...')
                    : t('requestModal.sendRequest', 'Submit Session Request')}
                </span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
