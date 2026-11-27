'use client';

import React, { useEffect, useState, useRef, use } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Star,
  Award,
  BookOpen,
  Headphones,
  User,
  MessageSquare,
  AlertCircle,
  Send,
  Zap,
  Repeat,
  Info,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import {
  AIMithraService,
  AI_PERSONAS,
  AIPersonaConfig,
  PracticeExercise,
  PronunciationScoreResult,
} from '@/services/ai-mithra.service';
import { AIMithraTutorResponse } from '@/app/api/ai-mithra/chat/route';
import { SessionMessage, ExtractedVocabularyItem, SessionRequest } from '@/types/database.types';

interface PageProps {
  params: Promise<{ sessionId: string }>;
}

function PracticeStudioInner({ params }: PageProps) {
  const resolvedParams = use(params);
  const sessionId = resolvedParams.sessionId;

  const { user, profile } = useAuth();
  const { t, getLanguageConfig } = useLanguage();
  const supabase = createClient();

  // State
  const [selectedPersona, setSelectedPersona] = useState<'kavya' | 'arjun' | 'meera'>('kavya');
  const [practiceMode, setPracticeMode] = useState<'pronunciation' | 'drill' | 'roleplay'>(
    'pronunciation'
  );
  const [exercises, setExercises] = useState<PracticeExercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Session parameters
  const [targetLang, setTargetLang] = useState('te');
  const [bridgeLang, setBridgeLang] = useState('en');
  const [learningMode, setLearningMode] = useState<'spoken_only' | 'full_script'>('spoken_only');

  // Audio / Speech state
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [isUserRecording, setIsUserRecording] = useState(false);
  const [userSpokenText, setUserSpokenText] = useState('');
  const [typedInput, setTypedInput] = useState('');
  const [scoreResult, setScoreResult] = useState<PronunciationScoreResult | null>(null);

  // Gemini Live AI Tutor state
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiResponse, setGeminiResponse] = useState<AIMithraTutorResponse | null>(null);

  // Casual vs Polite toggle
  const [activeFormTab, setActiveFormTab] = useState<'casual' | 'polite'>('casual');

  // Loading
  const [loading, setLoading] = useState(true);
  const recognitionRef = useRef<any>(null);

  // 1. Load Session Data & Generate Exercises
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        let vocabItems: ExtractedVocabularyItem[] = [];
        let messages: SessionMessage[] = [];

        // Check local storage session first
        const localSessions = JSON.parse(localStorage.getItem('talkmithra_demo_sessions') || '[]');
        const currentLocal = localSessions.find((s: any) => s.id === sessionId);
        if (currentLocal) {
          if (currentLocal.target_language) setTargetLang(currentLocal.target_language);
          if (currentLocal.bridge_language) setBridgeLang(currentLocal.bridge_language);
          if (currentLocal.learning_mode) setLearningMode(currentLocal.learning_mode);
        }

        // Check local storage report
        const localReport = localStorage.getItem(`session_report_${sessionId}`);
        if (localReport) {
          const parsed = JSON.parse(localReport);
          if (parsed.vocabulary_extracted) {
            vocabItems = parsed.vocabulary_extracted;
          }
        }

        // Fetch from Supabase
        const { data: sessionData } = await supabase
          .from('session_requests')
          .select('*')
          .eq('id', sessionId)
          .maybeSingle();

        if (sessionData) {
          if (sessionData.target_language) setTargetLang(sessionData.target_language);
          if (sessionData.bridge_language) setBridgeLang(sessionData.bridge_language);
          if (sessionData.learning_mode) setLearningMode(sessionData.learning_mode);
        }

        const { data: reportData } = await supabase
          .from('session_reports_and_reviews')
          .select('*')
          .eq('session_id', sessionId)
          .maybeSingle();

        if (reportData && reportData.vocabulary_extracted) {
          vocabItems = reportData.vocabulary_extracted as ExtractedVocabularyItem[];
        }

        const { data: msgData } = await supabase
          .from('session_messages_and_transcripts')
          .select('*')
          .eq('session_id', sessionId);

        if (msgData && msgData.length > 0) {
          messages = msgData as SessionMessage[];
        }

        // Generate tailored exercises
        const generated = AIMithraService.generateExercises(messages, vocabItems);
        setExercises(generated);
      } catch (err) {
        console.warn('Practice studio load notice:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [sessionId, supabase]);

  // Current active exercise
  const currentExercise = exercises[currentIndex] || null;
  const personaConfig = AI_PERSONAS[selectedPersona];
  const targetCfg = getLanguageConfig(targetLang);

  // 2. Play AI Voice Prompt
  const handlePlayAI = (customText?: string) => {
    setIsAiSpeaking(true);

    const speechText =
      customText ||
      (practiceMode === 'roleplay'
        ? `${personaConfig.name} says: ${currentExercise?.phoneticPronunciation}. Now how would you answer?`
        : `Listen carefully: ${currentExercise?.phoneticPronunciation}. In English, it means ${currentExercise?.meaning}.`);

    AIMithraService.speakWithPersona(speechText, selectedPersona, targetLang, () => {
      setIsAiSpeaking(false);
    });
  };

  // 3. Trigger Gemini AI Tutor Conversation Loop
  const handleCallGeminiTutor = async (textToSubmit: string) => {
    if (!textToSubmit.trim()) return;

    setGeminiLoading(true);
    try {
      const response: AIMithraTutorResponse = await AIMithraService.requestGeminiTutorChat({
        sessionId,
        persona: selectedPersona,
        learnerMessage: textToSubmit.trim(),
        practiceMode,
        targetLanguage: targetLang,
        bridgeLanguage: bridgeLang,
        learningMode,
      });

      setGeminiResponse(response);

      // Speak back the response immediately with persona voice
      if (response.reply_spoken) {
        handlePlayAI(response.reply_spoken);
      }
    } catch (err) {
      console.warn('Gemini chat request fallback:', err);
    } finally {
      setGeminiLoading(false);
    }
  };

  // 4. User Voice Recording (Speech Recognition)
  const handleToggleRecord = () => {
    if (isUserRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsUserRecording(false);
      return;
    }

    if (
      typeof window !== 'undefined' &&
      ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)
    ) {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = targetLang === 'te' ? 'te-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsUserRecording(true);
        setUserSpokenText('');
        setScoreResult(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setUserSpokenText(transcript);

        if (currentExercise) {
          const evalResult = AIMithraService.evaluateSpokenMatch(
            currentExercise.phoneticPronunciation,
            transcript
          );
          setScoreResult(evalResult);
        }

        // Trigger Gemini AI Tutor loop automatically with the spoken transcript!
        handleCallGeminiTutor(transcript);
      };

      recognition.onerror = () => {
        setIsUserRecording(false);
      };

      recognition.onend = () => {
        setIsUserRecording(false);
      };

      recognition.start();
      recognitionRef.current = recognition;
    } else {
      // Browser fallback for testing
      const testPhrase = currentExercise?.phoneticPronunciation || 'Baagunnara?';
      setUserSpokenText(testPhrase);
      if (currentExercise) {
        const evalResult = AIMithraService.evaluateSpokenMatch(
          currentExercise.phoneticPronunciation,
          testPhrase
        );
        setScoreResult(evalResult);
      }
      handleCallGeminiTutor(testPhrase);
    }
  };

  // Next exercise
  const handleNext = () => {
    setUserSpokenText('');
    setScoreResult(null);
    setGeminiResponse(null);
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      setCurrentIndex(0);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#E6DFD5] shadow-warm-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/learner"
              className="p-2 rounded-xl bg-[#FAF8F5] text-[#57534E] hover:text-[#1C1917] transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#1E3A5F] to-[#D95D39] text-white flex items-center justify-center font-bold text-xs shadow-sm">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-extrabold text-base text-[#1C1917] flex items-center gap-2">
                  <span>AI Mithra Conversational Studio</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                    Gemini 2.5 Flash
                  </span>
                </h1>
                <p className="text-[10px] text-[#78716C]">
                  Practicing {targetCfg.nativeName} ({targetCfg.name}) · Grounded in Session #{sessionId.slice(0, 8)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Spoken-Only Track Pill */}
            <span
              className={`text-xs px-3 py-1 rounded-full font-bold border ${
                learningMode === 'spoken_only'
                  ? 'bg-[#D95D39]/10 text-[#D95D39] border-[#D95D39]/20'
                  : 'bg-[#1E3A5F]/10 text-[#1E3A5F] border-[#1E3A5F]/20'
              }`}
            >
              {learningMode === 'spoken_only' ? 'Spoken-Only (No Alphabet)' : 'Full Fluency'}
            </span>

            <Link
              href="/dashboard/learner"
              className="px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#57534E] hover:text-[#D95D39] transition-all cursor-pointer"
            >
              Exit to Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Banner Notice */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-[#1E3A5F] via-[#2D5A88] to-[#1E3A5F] text-white shadow-warm-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-white/20 text-white tracking-wider">
              Gemini Voice Companion
            </span>
            <h2 className="text-xl font-bold mt-2">
              Practice Natural Indian Slang, Cadence &amp; Everyday Rhythm
            </h2>
            <p className="text-xs text-white/80 mt-1 max-w-xl">
              Trained on your real teacher session transcript and teacher notes. Drill without fear of making mistakes.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold bg-white/10 px-3.5 py-2 rounded-xl border border-white/20">
              {exercises.length} Exercises Loaded
            </span>
          </div>
        </div>

        {/* 1. Persona Switcher */}
        <div className="p-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          <label className="text-xs font-extrabold text-[#1C1917] uppercase tracking-wider block mb-3">
            {t('aiMithra.selectPersona', 'Choose Your AI Voice Persona')}
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {(['kavya', 'arjun', 'meera'] as const).map((personaKey) => {
              const persona = AI_PERSONAS[personaKey];
              const isSelected = selectedPersona === personaKey;

              return (
                <button
                  key={personaKey}
                  type="button"
                  onClick={() => {
                    setSelectedPersona(personaKey);
                    AIMithraService.speakWithPersona(
                      persona.greetingPrompt,
                      personaKey,
                      targetLang
                    );
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-warm-sm'
                      : 'bg-[#FAF8F5] text-[#57534E] border-[#E6DFD5] hover:bg-[#F3EFEA]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-extrabold text-sm">{persona.name}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </div>
                  <span
                    className={`text-[11px] font-bold block ${
                      isSelected ? 'text-[#E8A838]' : 'text-[#D95D39]'
                    }`}
                  >
                    {persona.title}
                  </span>
                  <p
                    className={`text-[10px] mt-1 leading-relaxed ${
                      isSelected ? 'text-white/80' : 'text-[#78716C]'
                    }`}
                  >
                    {persona.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Practice Mode Selector */}
        <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm">
          {[
            {
              id: 'pronunciation',
              label: t('aiMithra.modePronunciation', '1. Pronunciation & Slang Coach'),
            },
            {
              id: 'drill',
              label: t('aiMithra.modeDrill', '2. Phonetic Meaning Drill'),
            },
            {
              id: 'roleplay',
              label: t('aiMithra.modeRoleplay', '3. Scenario Roleplay Continuation'),
            },
          ].map((mode) => {
            const active = practiceMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setPracticeMode(mode.id as any)}
                className={`flex-1 min-w-[180px] py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#D95D39] text-white shadow-warm-sm'
                    : 'text-[#57534E] hover:bg-[#FAF8F5]'
                }`}
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        {/* 3. Interactive Drill Stage Card */}
        {loading ? (
          <div className="p-16 text-center text-xs text-[#78716C]">
            Loading session vocabulary and transcript drills...
          </div>
        ) : !currentExercise ? (
          <div className="p-16 rounded-3xl bg-white border border-[#E6DFD5] text-center">
            <p className="text-sm font-semibold text-[#1C1917]">
              No exercises available for this session.
            </p>
          </div>
        ) : (
          <div className="p-8 sm:p-10 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-md relative overflow-hidden space-y-6">
            {/* Top Indicator */}
            <div className="flex items-center justify-between text-xs text-[#78716C] pb-4 border-b border-[#E6DFD5]">
              <span className="font-bold uppercase tracking-wider text-[#D95D39]">
                Exercise {currentIndex + 1} of {exercises.length}
              </span>
              <span className="font-semibold">
                Tutor: <strong>{personaConfig.name}</strong> ({personaConfig.title})
              </span>
            </div>

            {/* Target Spoken Card Display */}
            <div className="text-center space-y-3">
              <span className="text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-[#D95D39]/10 text-[#D95D39] border border-[#D95D39]/20">
                Spoken Transliteration (No Alphabet Required)
              </span>

              <h3 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
                {currentExercise.phoneticPronunciation}
              </h3>

              {learningMode === 'full_script' && currentExercise.phraseNative && (
                <p className="text-base text-[#78716C] font-medium">
                  {currentExercise.phraseNative}
                </p>
              )}

              <div className="inline-block p-3 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] max-w-md mx-auto text-xs">
                <span className="text-[#78716C] block text-[10px] uppercase font-bold">Meaning:</span>
                <span className="font-bold text-[#1C1917] text-sm">{currentExercise.meaning}</span>
                {currentExercise.slangNuance && (
                  <p className="text-[11px] text-[#D95D39] mt-1 italic">
                    💡 Nuance: {currentExercise.slangNuance}
                  </p>
                )}
              </div>
            </div>

            {/* Voice Interaction Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto">
              {/* Listen to AI Button */}
              <button
                type="button"
                onClick={() => handlePlayAI()}
                className={`py-4 px-6 rounded-2xl border font-bold text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-warm-sm ${
                  isAiSpeaking
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] animate-pulse'
                    : 'bg-[#FAF8F5] text-[#1E3A5F] border-[#E6DFD5] hover:bg-[#F3EFEA]'
                }`}
              >
                <Volume2 className="w-5 h-5 text-[#E8A838]" />
                <span>{isAiSpeaking ? 'AI Mithra Speaking...' : t('aiMithra.listenAI', 'Listen to AI')}</span>
              </button>

              {/* User Voice Practice Mic */}
              <button
                type="button"
                onClick={handleToggleRecord}
                className={`py-4 px-6 rounded-2xl font-bold text-xs flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-warm-sm ${
                  isUserRecording
                    ? 'bg-red-600 text-white ring-4 ring-red-300 animate-pulse'
                    : 'bg-gradient-to-r from-[#D95D39] to-[#E8A838] text-white hover:opacity-95'
                }`}
              >
                {isUserRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                <span>
                  {isUserRecording
                    ? 'Listening... Click to Finish'
                    : t('aiMithra.yourTurn', 'Speak Aloud (Live Loop)')}
                </span>
              </button>
            </div>

            {/* Quick Text Input for Gemini Loop */}
            <div className="max-w-lg mx-auto pt-2">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCallGeminiTutor(typedInput || currentExercise.phoneticPronunciation);
                  setTypedInput('');
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={typedInput}
                  onChange={(e) => setTypedInput(e.target.value)}
                  placeholder="Or type a spoken phrase to ask Gemini tutor..."
                  className="flex-1 p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] text-xs text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D95D39]"
                />
                <button
                  type="submit"
                  disabled={geminiLoading}
                  className="p-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold hover:bg-[#1E3A5F]/90 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Pronunciation Match Score Result */}
            {scoreResult && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] max-w-xl mx-auto space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award
                      className={`w-5 h-5 ${
                        scoreResult.score >= 70 ? 'text-emerald-600' : 'text-amber-600'
                      }`}
                    />
                    <span className="font-extrabold text-sm text-[#1C1917]">
                      Pronunciation Accuracy: {scoreResult.score}%
                    </span>
                  </div>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-[#E6DFD5] text-[#57534E]">
                    {scoreResult.phoneticMatchConfidence}
                  </span>
                </div>

                {userSpokenText && (
                  <p className="text-xs text-[#57534E]">
                    Recognized Speech: <strong className="text-[#1C1917]">&quot;{userSpokenText}&quot;</strong>
                  </p>
                )}

                <p
                  className={`text-xs font-semibold p-3 rounded-xl ${
                    scoreResult.score >= 70
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {scoreResult.feedback}
                </p>
              </motion.div>
            )}

            {/* GEMINI AI TUTOR STRUCTURED RESPONSE CARD */}
            {geminiLoading && (
              <div className="p-6 rounded-3xl bg-blue-50 border border-blue-200 text-center max-w-xl mx-auto space-y-2">
                <div className="w-8 h-8 rounded-full bg-blue-600 text-white animate-spin mx-auto flex items-center justify-center font-bold text-xs">
                  ✨
                </div>
                <p className="text-xs font-bold text-blue-900">
                  AI Mithra ({personaConfig.name}) is thinking in {targetCfg.name}...
                </p>
              </div>
            )}

            {geminiResponse && !geminiLoading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#FAF8F5] via-white to-[#F3EFEA] border-2 border-[#1E3A5F] shadow-warm-lg max-w-2xl mx-auto space-y-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-[#E6DFD5]">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#1E3A5F] text-white flex items-center justify-center font-bold text-xs">
                      {personaConfig.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-[#1C1917]">
                        {personaConfig.name} ({personaConfig.title})
                      </h4>
                      <p className="text-[10px] text-emerald-700 font-semibold">
                        Gemini 2.5 Flash Conversational Feedback
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handlePlayAI(geminiResponse.reply_spoken)}
                    className="p-2 rounded-xl bg-[#1E3A5F] text-white hover:bg-[#1E3A5F]/90 transition-all cursor-pointer shadow-xs flex items-center gap-1.5 text-xs font-bold"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-[#E8A838]" />
                    <span>Play Audio</span>
                  </button>
                </div>

                {/* Spoken Response & Phonetic Guide */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase text-[#78716C] tracking-wider block">
                    Spoken Response (Natural Cadence):
                  </span>
                  <p className="text-sm font-extrabold text-[#1C1917] leading-relaxed">
                    &quot;{geminiResponse.reply_spoken}&quot;
                  </p>

                  {geminiResponse.phonetic_breakdown && (
                    <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E6DFD5] flex items-center gap-2 text-xs">
                      <span className="text-[10px] uppercase font-bold text-[#D95D39]">
                        Syllable Guide:
                      </span>
                      <strong className="text-[#1C1917] tracking-wide">
                        {geminiResponse.phonetic_breakdown}
                      </strong>
                    </div>
                  )}
                </div>

                {/* Regional Slang & Nuance Tip */}
                {geminiResponse.slang_tip && (
                  <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-950 text-xs">
                    <span className="font-extrabold uppercase text-[10px] tracking-wider text-amber-800 flex items-center gap-1 mb-1">
                      <Zap className="w-3.5 h-3.5 text-amber-600" />
                      Regional Slang &amp; Cultural Nuance:
                    </span>
                    <p className="font-medium leading-relaxed">{geminiResponse.slang_tip}</p>
                  </div>
                )}

                {/* Casual vs Polite Comparison Card */}
                {geminiResponse.casual_vs_polite && (
                  <div className="p-4 rounded-2xl bg-white border border-[#E6DFD5] shadow-xs space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E6DFD5]">
                      <span className="text-xs font-bold text-[#1C1917] flex items-center gap-1.5">
                        <Repeat className="w-3.5 h-3.5 text-[#D95D39]" />
                        Street Slang vs. Polite Form
                      </span>
                      <div className="flex items-center gap-1 bg-[#FAF8F5] p-1 rounded-xl border border-[#E6DFD5]">
                        <button
                          type="button"
                          onClick={() => {
                            setActiveFormTab('casual');
                            handlePlayAI(geminiResponse.casual_vs_polite!.casual_version);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            activeFormTab === 'casual'
                              ? 'bg-[#D95D39] text-white shadow-xs'
                              : 'text-[#57534E]'
                          }`}
                        >
                          Casual (Peer)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveFormTab('polite');
                            handlePlayAI(geminiResponse.casual_vs_polite!.polite_version);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                            activeFormTab === 'polite'
                              ? 'bg-[#1E3A5F] text-white shadow-xs'
                              : 'text-[#57534E]'
                          }`}
                        >
                          Polite (Elder)
                        </button>
                      </div>
                    </div>

                    <div className="text-xs space-y-1">
                      <p className="font-extrabold text-sm text-[#1C1917]">
                        {activeFormTab === 'casual'
                          ? geminiResponse.casual_vs_polite.casual_version
                          : geminiResponse.casual_vs_polite.polite_version}
                      </p>
                      <p className="text-[11px] text-[#78716C] italic">
                        {geminiResponse.casual_vs_polite.usage_context}
                      </p>
                    </div>
                  </div>
                )}

                {/* Pronunciation & Tongue Placement Feedback */}
                {geminiResponse.correction_feedback && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs">
                    <span className="font-bold text-[10px] uppercase text-emerald-800 block mb-0.5">
                      Pronunciation Tip:
                    </span>
                    <p>{geminiResponse.correction_feedback}</p>
                  </div>
                )}

                {/* Follow-up Question Prompt */}
                {geminiResponse.follow_up_prompt && (
                  <div className="pt-2 text-xs text-[#57534E] flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-[#D95D39] shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[#1C1917]">Your Turn: </span>
                      <span>{geminiResponse.follow_up_prompt}</span>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* Navigation / Next Drill */}
            <div className="pt-6 border-t border-[#E6DFD5] flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setUserSpokenText('');
                  setScoreResult(null);
                  setGeminiResponse(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#57534E] hover:text-[#1C1917] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retry Drill</span>
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1E3A5F] text-white text-xs font-bold hover:bg-[#1E3A5F]/90 transition-all cursor-pointer shadow-warm-sm"
              >
                <span>Next Phrase</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function AIMithraPracticePage(props: PageProps) {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-xs text-[#57534E]">
          Loading AI Mithra Practice Studio...
        </div>
      }
    >
      <PracticeStudioInner {...props} />
    </React.Suspense>
  );
}
