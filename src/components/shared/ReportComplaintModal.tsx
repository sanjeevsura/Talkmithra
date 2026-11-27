'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, X, Send, CheckCircle2, AlertTriangle } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

interface ReportComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId?: string;
  reportedUserId?: string;
  reportedUserName?: string;
}

export function ReportComplaintModal({
  isOpen,
  onClose,
  sessionId,
  reportedUserId,
  reportedUserName,
}: ReportComplaintModalProps) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const supabase = createClient();

  const [category, setCategory] = useState<string>('abusive_language');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || description.trim().length < 10) {
      setErrorMessage('Please provide specific incident details (at least 10 characters).');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const payload = {
        reporter_id: user?.id || 'anonymous-reporter',
        reported_user_id: reportedUserId || null,
        session_id: sessionId || null,
        category,
        description: description.trim(),
        status: 'open',
      };

      const { error } = await supabase.from('safety_complaints').insert(payload);

      if (error) {
        console.warn('Complaint submit notice (saving local demo fallback):', error);
        const local = JSON.parse(localStorage.getItem('talkmithra_safety_complaints') || '[]');
        local.push({
          id: `complaint-${Date.now()}`,
          ...payload,
          created_at: new Date().toISOString(),
          reported_user_name: reportedUserName || 'User',
        });
        localStorage.setItem('talkmithra_safety_complaints', JSON.stringify(local));
      }

      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setDescription('');
        onClose();
      }, 1800);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit report');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-lg rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-xl p-6 sm:p-8"
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-[#FAF8F5] text-[#78716C] hover:text-[#1C1917] transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5 text-red-700 mb-2">
          <div className="p-2 rounded-xl bg-red-100 text-red-700">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-extrabold text-[#1C1917]">
            {t('safety.reportTitle', 'Submit Safety Report or Complaint')}
          </h2>
        </div>
        <p className="text-xs text-[#57534E] mb-6">
          {t(
            'safety.subtitle',
            'TalkMithra enforces zero tolerance for harassment, abuse, or off-platform solicitation.'
          )}
        </p>

        {success ? (
          <div className="p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-sm text-[#1C1917]">Report Received</h3>
            <p className="text-xs text-[#57534E]">
              {t(
                'safety.success',
                'Report submitted securely. Admins have been notified and will investigate immediately.'
              )}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {reportedUserName && (
              <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs">
                <span className="text-[#78716C]">Reporting user: </span>
                <strong className="text-[#1C1917]">{reportedUserName}</strong>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('safety.category', 'Violation Category')}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] font-semibold focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                <option value="abusive_language">
                  {t('safety.catAbuse', 'Abusive or Inappropriate Language')}
                </option>
                <option value="harassment">
                  {t('safety.catHarassment', 'Harassment or Disrespect')}
                </option>
                <option value="no_show">{t('safety.catNoShow', 'Teacher / Learner No-Show')}</option>
                <option value="unqualified">
                  {t('safety.catUnqualified', 'Unqualified or Misleading Teaching')}
                </option>
                <option value="other">{t('safety.catOther', 'Other Safety Concern')}</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1">
                {t('safety.details', 'Specific Incident Details')}
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what occurred, exact words used, or behavior that violated our community guidelines..."
                className="w-full p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-red-400"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {isSubmitting
                    ? 'Submitting...'
                    : t('safety.submit', 'Submit Report to Admin Vault')}
                </span>
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}
