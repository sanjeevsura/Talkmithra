'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  BookOpen,
  Volume2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Languages,
  MessageSquare,
  Compass,
  Save,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { LearnerPreference, LearningMode, PreferredMedium } from '@/types/database.types';
import { SUPPORTED_LANGUAGES } from '@/config/languages';

export function LearnerBlueprintWizard({
  initialPreferences,
  onSaved,
}: {
  initialPreferences?: LearnerPreference | null;
  onSaved?: (pref: LearnerPreference) => void;
}) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const supabase = createClient();

  const [ageGroup, setAgeGroup] = useState<'18-24' | '25-34' | '35-44' | '45+'>(
    initialPreferences?.age_group || '25-34'
  );
  const [gender, setGender] = useState<string>(initialPreferences?.gender || '');
  const [cityState, setCityState] = useState(initialPreferences?.city_state || '');
  const [knownLanguages, setKnownLanguages] = useState<string[]>(
    initialPreferences?.known_languages || ['English', 'Telugu']
  );
  const [targetLanguage, setTargetLanguage] = useState(
    initialPreferences?.target_language || 'Tamil'
  );
  const [preferredDialect, setPreferredDialect] = useState(
    initialPreferences?.preferred_dialect || ''
  );
  const [learningMode, setLearningMode] = useState<LearningMode>(
    initialPreferences?.learning_mode || 'spoken_only'
  );
  const [proficiencyLevel, setProficiencyLevel] = useState(
    initialPreferences?.proficiency_level || 'Zero Knowledge'
  );
  const [learningGoal, setLearningGoal] = useState(
    initialPreferences?.learning_goal || 'Daily Life & Travel'
  );
  const [preferredMedium, setPreferredMedium] = useState<PreferredMedium>(
    initialPreferences?.preferred_medium || 'voice'
  );
  const [customTeachingStyle, setCustomTeachingStyle] = useState(
    initialPreferences?.custom_teaching_style ||
      'Please correct my pronunciation immediately after every sentence, teach me polite vs casual forms, and go slow.'
  );

  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Toggle known language
  const handleToggleKnownLang = (langName: string) => {
    if (knownLanguages.includes(langName)) {
      if (knownLanguages.length > 1) {
        setKnownLanguages(knownLanguages.filter((l) => l !== langName));
      }
    } else {
      setKnownLanguages([...knownLanguages, langName]);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!cityState.trim()) {
      setErrorMessage('Please enter your City & State.');
      return;
    }
    if (knownLanguages.length === 0) {
      setErrorMessage('Please select at least one language you already know (Bridge Language).');
      return;
    }
    if (customTeachingStyle.trim().length < 20) {
      setErrorMessage('Custom instructions must be at least 20 characters so your teacher knows how to tailor the session.');
      return;
    }

    if (!user) return;

    setIsLoading(true);
    const preferencePayload: LearnerPreference = {
      user_id: user.id,
      age_group: ageGroup,
      gender: gender || null,
      city_state: cityState.trim(),
      known_languages: knownLanguages,
      target_language: targetLanguage,
      preferred_dialect: preferredDialect.trim() || null,
      learning_mode: learningMode,
      proficiency_level: proficiencyLevel,
      learning_goal: learningGoal,
      preferred_medium: preferredMedium,
      custom_teaching_style: customTeachingStyle.trim(),
      updated_at: new Date().toISOString(),
    };

    try {
      const { error } = await supabase
        .from('learner_preferences')
        .upsert(preferencePayload, { onConflict: 'user_id' });

      if (error) {
        setErrorMessage(error.message);
      } else {
        setSuccessMessage(t('learnerOnboarding.savedSuccess', 'Learning blueprint updated successfully!'));
        if (onSaved) onSaved(preferencePayload);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save blueprint.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-[#E6DFD5] shadow-warm-lg p-6 sm:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD5]">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D95D39]/15 text-[#D95D39] text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Personalized Blueprint
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#1C1917]">
            {t('learnerOnboarding.title', 'Personalize Your Learning Blueprint')}
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] mt-1">
            {t(
              'learnerOnboarding.subtitle',
              'Help your teacher prepare the exact conversations you need before your first session.'
            )}
          </p>
        </div>

        {/* Live Status indicator */}
        <div className="p-3 rounded-2xl bg-[#F3EFEA] border border-[#E6DFD5] flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#D95D39] text-white flex items-center justify-center font-bold text-xs">
            <BookOpen className="w-4 h-4" />
          </div>
          <div className="text-left">
            <span className="text-[10px] text-[#57534E] uppercase font-bold block">Current Track</span>
            <span className="text-xs font-bold text-[#D95D39]">
              {learningMode === 'spoken_only' ? 'Spoken-Only (No Alphabet)' : 'Full Script'}
            </span>
          </div>
        </div>
      </div>

      {/* Messages */}
      {errorMessage && (
        <div className="mt-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      {successMessage && (
        <div className="mt-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Form Grid */}
      <form onSubmit={handleSave} className="mt-8 space-y-6">
        {/* Section 1: Demographics */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
            1. Identity & Comfort Matching
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.ageGroup', 'Age Group (18+ Required)')}
              </label>
              <select
                value={ageGroup}
                onChange={(e: any) => setAgeGroup(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
              >
                <option value="18-24">18–24 years</option>
                <option value="25-34">25–34 years</option>
                <option value="35-44">35–44 years</option>
                <option value="45+">45+ years</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                Gender (Optional comfort filter)
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
              >
                <option value="">No preference</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-Binary">Non-Binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.cityState', 'Your City & State')}
              </label>
              <input
                type="text"
                required
                value={cityState}
                onChange={(e) => setCityState(e.target.value)}
                placeholder="e.g. Hyderabad, Telangana"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Language Matrix */}
        <div className="pt-4 border-t border-[#E6DFD5]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
            2. Language Matrix
          </h4>

          {/* Known / Bridge Languages */}
          <div className="mb-4">
            <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
              {t('learnerOnboarding.knownLanguages', 'Languages You Already Know (Bridge Languages for Explanation)')}
            </label>
            <p className="text-[11px] text-[#57534E] mb-2.5">
              Select languages your teacher can use to explain grammar, idioms, and vocab:
            </p>
            <div className="flex flex-wrap gap-2">
              {['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati'].map(
                (lang) => {
                  const isSelected = knownLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleToggleKnownLang(lang)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#D95D39] text-white border-[#D95D39] shadow-xs'
                          : 'bg-[#FAF8F5] text-[#1C1917] border-[#E6DFD5] hover:border-[#D95D39]/50'
                      }`}
                    >
                      {lang} {isSelected && '✓'}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.targetLanguage', 'Language You Want to Learn')}
              </label>
              <select
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.name}>
                    {l.name} ({l.nativeName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.preferredDialect', 'Preferred Regional Dialect / Accent')}
              </label>
              <input
                type="text"
                value={preferredDialect}
                onChange={(e) => setPreferredDialect(e.target.value)}
                placeholder="e.g. Chennai Tamil, Coastal Andhra, Bangalore Kannada"
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Learning Track Toggle */}
        <div className="pt-4 border-t border-[#E6DFD5]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
            3. Spoken-Only Track Selection
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setLearningMode('spoken_only')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                learningMode === 'spoken_only'
                  ? 'bg-[#D95D39]/10 border-[#D95D39] ring-2 ring-[#D95D39]/20'
                  : 'bg-[#FAF8F5] border-[#E6DFD5] hover:border-[#D95D39]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-[#1C1917]">
                  {t('learnerOnboarding.spokenOnly', 'Spoken & Listening Only (No Script/Alphabet)')}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8A838]/20 text-[#D95D39]">
                  Recommended
                </span>
              </div>
              <p className="text-[11px] text-[#57534E] leading-relaxed">
                Learn purely through real audio conversations and phonetic English transliteration. 0 alphabet characters required.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setLearningMode('full_script')}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                learningMode === 'full_script'
                  ? 'bg-[#1E3A5F]/10 border-[#1E3A5F] ring-2 ring-[#1E3A5F]/20'
                  : 'bg-[#FAF8F5] border-[#E6DFD5] hover:border-[#1E3A5F]/40'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-bold text-xs text-[#1C1917]">
                  {t('learnerOnboarding.fullScript', 'Full Fluency (Speaking + Reading/Writing)')}
                </span>
              </div>
              <p className="text-[11px] text-[#57534E] leading-relaxed">
                Covers spoken dialogue alongside native script reading, writing, and formal grammar rules.
              </p>
            </button>
          </div>
        </div>

        {/* Section 4: Goals, Level & Medium */}
        <div className="pt-4 border-t border-[#E6DFD5]">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
            4. Goals & Medium
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.proficiency', 'Current Level')}
              </label>
              <select
                value={proficiencyLevel}
                onChange={(e) => setProficiencyLevel(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917]"
              >
                <option value="Zero Knowledge">Zero Knowledge (Absolute Beginner)</option>
                <option value="Understand a Little">Understand a Little (Passive)</option>
                <option value="Can Speak Broken Sentences">Can Speak Broken Sentences</option>
                <option value="Intermediate">Intermediate (Seeking Fluency)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.learningGoal', 'Primary Goal')}
              </label>
              <select
                value={learningGoal}
                onChange={(e) => setLearningGoal(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917]"
              >
                <option value="Daily Life & Travel">Daily Life & Travel</option>
                <option value="Workplace / Relocation">Workplace / Relocation</option>
                <option value="Movies & Local Slang">Movies & Local Slang</option>
                <option value="Family / In-Laws">Family / In-Laws / Spouse</option>
                <option value="Academic">Academic Interest</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                {t('learnerOnboarding.preferredMedium', 'Preferred Medium')}
              </label>
              <select
                value={preferredMedium}
                onChange={(e: any) => setPreferredMedium(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917]"
              >
                <option value="voice">1-on-1 Voice Call (LiveKit)</option>
                <option value="chat">Interactive Text Chat + Transliteration</option>
                <option value="video">Mutual-Consent Video Call</option>
                <option value="presentation">Presentation / Slides Stage</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 5: Custom Teaching Style (How I want to be taught) */}
        <div className="pt-4 border-t border-[#E6DFD5]">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-bold text-[#1C1917] flex items-center gap-1.5">
              <span>{t('learnerOnboarding.customInstructions', 'How I Want to Be Taught (Custom Instructions)')}</span>
              <span className="text-rose-500">*</span>
            </label>
            <span className="text-[10px] text-[#57534E]">Min. 20 characters</span>
          </div>

          <textarea
            rows={3}
            required
            value={customTeachingStyle}
            onChange={(e) => setCustomTeachingStyle(e.target.value)}
            placeholder={t(
              'learnerOnboarding.customInstructionsPlaceholder',
              "e.g., 'Please correct my mistakes immediately, teach me local slang, focus on market and restaurant phrases, and go slow.'"
            )}
            className="w-full p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:border-[#D95D39] leading-relaxed"
          />
        </div>

        {/* Submit Save Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#D95D39] text-white text-xs sm:text-sm font-bold shadow-warm-md hover:bg-[#C04B29] transition-all cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{isLoading ? 'Saving Blueprint...' : t('learnerOnboarding.saveBlueprint', 'Save Learning Blueprint')}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
