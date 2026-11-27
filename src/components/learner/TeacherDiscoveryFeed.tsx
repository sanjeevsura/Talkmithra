'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Sparkles,
  Volume2,
  Calendar,
  Filter,
  CheckCircle2,
  Star,
  Play,
  Pause,
  MessageSquare,
  Search,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { TeacherVerification, Profile, LearnerPreference } from '@/types/database.types';
import { useLanguage } from '@/contexts/LanguageContext';

export interface VerifiedTeacherCardData {
  id: string;
  teacher_id: string;
  name: string;
  avatar_url?: string;
  target_language: string;
  bridge_language: string;
  spoken_only_specialist: boolean;
  teaching_bio: string;
  voice_sample_url?: string | null;
  target_lang_test_score: number;
  bridge_lang_test_score: number;
  overall_score: number;
  isTopScorer: boolean;
}

interface TeacherDiscoveryFeedProps {
  learnerPreferences: LearnerPreference | null;
  onRequestSession: (teacher: VerifiedTeacherCardData) => void;
}

// Fallback high-scoring verified teachers for instant interactive preview
const MOCK_VERIFIED_TEACHERS: VerifiedTeacherCardData[] = [
  {
    id: 'mock-teacher-1',
    teacher_id: 'usr-ananya-te',
    name: 'Ananya Sharma',
    target_language: 'te',
    bridge_language: 'en',
    spoken_only_specialist: true,
    teaching_bio: 'Native Telugu speaker from Hyderabad. Specialized in conversational idioms, marketplace bargaining phrases, and natural street banter without learning letters.',
    voice_sample_url: null,
    target_lang_test_score: 96,
    bridge_lang_test_score: 94,
    overall_score: 95,
    isTopScorer: true,
  },
  {
    id: 'mock-teacher-2',
    teacher_id: 'usr-karthik-ta',
    name: 'Karthik Subramanian',
    target_language: 'ta',
    bridge_language: 'en',
    spoken_only_specialist: true,
    teaching_bio: 'Chennai native focusing on real-world spoken Tamil for professionals and daily conversations. 100% phonetic audio drill technique.',
    voice_sample_url: null,
    target_lang_test_score: 92,
    bridge_lang_test_score: 90,
    overall_score: 91,
    isTopScorer: true,
  },
  {
    id: 'mock-teacher-3',
    teacher_id: 'usr-priya-hi',
    name: 'Priya Joshi',
    target_language: 'hi',
    bridge_language: 'en',
    spoken_only_specialist: false,
    teaching_bio: 'Lucknow Hindi speaker with clear diction. Teaches everyday polite spoken Hindi and corporate conversational nuances.',
    voice_sample_url: null,
    target_lang_test_score: 88,
    bridge_lang_test_score: 86,
    overall_score: 87,
    isTopScorer: false,
  },
  {
    id: 'mock-teacher-4',
    teacher_id: 'usr-raghav-kn',
    name: 'Raghavendra Rao',
    target_language: 'kn',
    bridge_language: 'en',
    spoken_only_specialist: true,
    teaching_bio: 'Bengaluru native helping newcomers master spoken Kannada effortlessly for auto rides, neighborhood chats, and local markets.',
    voice_sample_url: null,
    target_lang_test_score: 95,
    bridge_lang_test_score: 91,
    overall_score: 93,
    isTopScorer: true,
  },
];

export function TeacherDiscoveryFeed({
  learnerPreferences,
  onRequestSession,
}: TeacherDiscoveryFeedProps) {
  const { t, getLanguageConfig } = useLanguage();
  const [teachers, setTeachers] = useState<VerifiedTeacherCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);

  // Filters
  const [selectedTarget, setSelectedTarget] = useState<string>('all');
  const [selectedBridge, setSelectedBridge] = useState<string>('all');
  const [spokenOnlyFilter, setSpokenOnlyFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const supabase = createClient();

  // Load teachers from database and sort by overall_score DESC
  useEffect(() => {
    async function fetchTeachers() {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('teacher_verifications')
          .select(`
            id,
            teacher_id,
            target_language,
            bridge_language,
            spoken_only_specialist,
            teaching_bio,
            voice_sample_url,
            target_lang_test_score,
            bridge_lang_test_score,
            overall_score,
            status,
            profiles:teacher_id (
              full_name,
              avatar_url
            )
          `)
          .eq('status', 'approved')
          .order('overall_score', { ascending: false });

        if (!error && data && data.length > 0) {
          const formatted: VerifiedTeacherCardData[] = data.map((item: any) => {
            const overall = item.overall_score ?? 85;
            return {
              id: item.id,
              teacher_id: item.teacher_id,
              name: item.profiles?.full_name || 'Verified Mithra',
              avatar_url: item.profiles?.avatar_url,
              target_language: item.target_language,
              bridge_language: item.bridge_language,
              spoken_only_specialist: Boolean(item.spoken_only_specialist),
              teaching_bio: item.teaching_bio,
              voice_sample_url: item.voice_sample_url,
              target_lang_test_score: item.target_lang_test_score ?? 85,
              bridge_lang_test_score: item.bridge_lang_test_score ?? 85,
              overall_score: overall,
              isTopScorer: overall >= 90,
            };
          });
          setTeachers(formatted);
        } else {
          // If no approved teachers in Supabase yet, show verified mock dataset
          setTeachers(MOCK_VERIFIED_TEACHERS);
        }
      } catch (err) {
        console.warn('Teacher query notice:', err);
        setTeachers(MOCK_VERIFIED_TEACHERS);
      } finally {
        setLoading(false);
      }
    }

    fetchTeachers();
  }, [supabase]);

  // Pre-fill target filter from learner blueprint if available
  useEffect(() => {
    if (learnerPreferences?.target_language) {
      setSelectedTarget(learnerPreferences.target_language);
    }
    if (learnerPreferences?.learning_mode === 'spoken_only') {
      setSpokenOnlyFilter(true);
    }
  }, [learnerPreferences]);

  // Play audio intro sample
  const handlePlayVoice = (teacher: VerifiedTeacherCardData) => {
    if (playingVoiceId === teacher.id) {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setPlayingVoiceId(null);
      return;
    }

    setPlayingVoiceId(teacher.id);

    if (teacher.voice_sample_url) {
      const audio = new Audio(teacher.voice_sample_url);
      audio.onended = () => setPlayingVoiceId(null);
      audio.onerror = () => setPlayingVoiceId(null);
      audio.play().catch(() => setPlayingVoiceId(null));
    } else if (typeof window !== 'undefined' && window.speechSynthesis) {
      const targetCfg = getLanguageConfig(teacher.target_language);
      const text = `Namaste! I am ${teacher.name}, your verified ${targetCfg.name} Mithra. I focus on spoken conversations without memorizing alphabets. Let us start speaking today!`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.onend = () => setPlayingVoiceId(null);
      utterance.onerror = () => setPlayingVoiceId(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setPlayingVoiceId(null), 3000);
    }
  };

  // Filter and rank teachers
  const filteredTeachers = useMemo(() => {
    return teachers
      .filter((t) => {
        if (selectedTarget !== 'all' && t.target_language !== selectedTarget) return false;
        if (selectedBridge !== 'all' && t.bridge_language !== selectedBridge) return false;
        if (spokenOnlyFilter && !t.spoken_only_specialist) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = t.name.toLowerCase().includes(q);
          const matchesBio = t.teaching_bio.toLowerCase().includes(q);
          if (!matchesName && !matchesBio) return false;
        }
        return true;
      })
      .sort((a, b) => b.overall_score - a.overall_score);
  }, [teachers, selectedTarget, selectedBridge, spokenOnlyFilter, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6DFD5]">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-[#D95D39]/10 text-[#D95D39]">
                <Award className="w-4 h-4" />
              </span>
              <h2 className="text-xl font-bold text-[#1C1917]">
                {t('discovery.title', 'Top-Scored Native Mithras')}
              </h2>
            </div>
            <p className="text-xs text-[#57534E] mt-1 max-w-2xl">
              {t(
                'discovery.subtitle',
                'Teachers screened through our 4-layer KYC, voice review, and dual-language assessment. Sorted by verified score.'
              )}
            </p>
          </div>

          {/* Quick Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by teacher name or bio..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]/30"
            />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#78716C] block mb-1">
              {t('discovery.filterTarget', 'Language to Learn')}
            </label>
            <select
              value={selectedTarget}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]/30"
            >
              <option value="all">{t('discovery.allLanguages', 'All Languages')}</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="kn">ಕನ್ನಡ (Kannada)</option>
              <option value="ml">മലയാളം (Malayalam)</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#78716C] block mb-1">
              {t('discovery.filterBridge', 'Explanation Language')}
            </label>
            <select
              value={selectedBridge}
              onChange={(e) => setSelectedBridge(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-semibold text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]/30"
            >
              <option value="all">{t('discovery.allLanguages', 'All Languages')}</option>
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>

          <div className="pt-4 sm:pt-0 sm:self-end">
            <button
              onClick={() => setSpokenOnlyFilter(!spokenOnlyFilter)}
              className={`w-full py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                spokenOnlyFilter
                  ? 'bg-[#D95D39] text-white border-[#D95D39] shadow-warm-sm'
                  : 'bg-[#FAF8F5] text-[#57534E] border-[#E6DFD5] hover:border-[#D95D39]/40'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('discovery.filterSpokenOnly', 'Spoken-Only Specialists')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Teachers Feed Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs text-[#78716C]">
          Loading top-scoring verified teachers...
        </div>
      ) : filteredTeachers.length === 0 ? (
        <div className="p-12 rounded-3xl bg-white border border-[#E6DFD5] text-center">
          <p className="text-sm font-semibold text-[#1C1917]">
            {t('discovery.noTeachers', 'No verified teachers match the selected filters.')}
          </p>
          <button
            onClick={() => {
              setSelectedTarget('all');
              setSelectedBridge('all');
              setSpokenOnlyFilter(false);
              setSearchQuery('');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#D95D39] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {filteredTeachers.map((teacher, index) => {
              const targetCfg = getLanguageConfig(teacher.target_language);
              const bridgeCfg = getLanguageConfig(teacher.bridge_language);

              return (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm hover:shadow-warm-md hover:border-[#D95D39]/40 transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Top Badges */}
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1E3A5F] to-[#2D5A88] text-white flex items-center justify-center font-bold text-base shadow-sm">
                          {teacher.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="font-extrabold text-base text-[#1C1917]">
                              {teacher.name}
                            </h3>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          </div>
                          <p className="text-xs text-[#78716C]">
                            Teaches <strong className="text-[#1C1917]">{targetCfg.nativeName} ({targetCfg.name})</strong> via {bridgeCfg.name}
                          </p>
                        </div>
                      </div>

                      {/* Top Scorer Badge */}
                      {teacher.isTopScorer && (
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 text-[10px] font-extrabold shadow-sm shrink-0">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          <span>Top Scorer</span>
                        </div>
                      )}
                    </div>

                    {/* Bio */}
                    <p className="text-xs text-[#57534E] leading-relaxed line-clamp-3 mb-4">
                      {teacher.teaching_bio}
                    </p>

                    {/* Score Bar */}
                    <div className="p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] mb-4">
                      <div className="flex items-center justify-between text-xs mb-2">
                        <span className="font-bold text-[#1C1917] flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-[#D95D39]" />
                          Overall Verified Score
                        </span>
                        <span className="font-extrabold text-sm text-[#D95D39]">
                          {teacher.overall_score}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#E6DFD5] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D95D39] to-[#E8A838]"
                          style={{ width: `${teacher.overall_score}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between mt-2 text-[10px] text-[#78716C]">
                        <span>Target Lang: <strong>{teacher.target_lang_test_score}%</strong></span>
                        <span>Bridge Clarity: <strong>{teacher.bridge_lang_test_score}%</strong></span>
                        {teacher.spoken_only_specialist && (
                          <span className="text-[#D95D39] font-bold">Spoken Only</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-[#E6DFD5] flex items-center gap-3">
                    <button
                      onClick={() => handlePlayVoice(teacher)}
                      className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                        playingVoiceId === teacher.id
                          ? 'bg-[#1E3A5F] text-white border-[#1E3A5F]'
                          : 'bg-[#FAF8F5] text-[#1E3A5F] border-[#E6DFD5] hover:bg-[#1E3A5F]/10'
                      }`}
                    >
                      {playingVoiceId === teacher.id ? (
                        <>
                          <Pause className="w-3.5 h-3.5 animate-pulse" />
                          <span>Playing Intro...</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{t('discovery.listenVoiceIntro', '30s Voice Intro')}</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => onRequestSession(teacher)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-warm-sm hover:shadow-warm-md hover:opacity-95 transition-all cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{t('discovery.requestSession', 'Request Session')}</span>
                    </button>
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
