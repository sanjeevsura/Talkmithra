'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  Sparkles,
  UserCheck,
  Bot,
  ArrowRight,
  CheckCircle2,
  Utensils,
  Car,
  Coffee,
  ShoppingBag,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface Scenario {
  id: string;
  titleKey: string;
  defaultTitle: string;
  language: string;
  icon: any;
  city: string;
  // Step 1: Human lesson
  teacherName: string;
  teacherTitle: string;
  spokenPhrase: string;
  englishMeaning: string;
  slangNuance: string;
  speechText: string;
  speechLang: string;
  // Step 2: AI Voice drill
  aiAnalysis: string;
  aiDrillExercise: string;
}

export function InteractiveSandbox() {
  const { t } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);

  const scenarios: Scenario[] = [
    {
      id: 'hyderabad',
      titleKey: 'sandbox.scenarioHyderabad',
      defaultTitle: 'Street Food in Hyderabad',
      language: 'Telugu (తెలుగు)',
      icon: Utensils,
      city: 'Hyderabad',
      teacherName: 'Suresh Rao',
      teacherTitle: 'Verified Telugu Mithra',
      spokenPhrase: '"Bhaiya, rendu plate idly and rendu mirchi bajji ivvandi, karam ekkuva veyyakandi!"',
      englishMeaning: 'Brother, give two plates of idly and two mirchi bajjis, please do not add too much spice!',
      slangNuance: 'Nuance: "Bhaiya" is universally warm. "Karam ekkuva" is how locals regulate spice levels precisely.',
      speechText: 'Bhaiya, rendu plate idly and rendu mirchi bajji ivvandi, karam ekkuva veyyakandi!',
      speechLang: 'te-IN',
      aiAnalysis: 'Session Transcript Scanned: Highlighting geminate consonant "kk" in "ekkuva" and polite request verb "ivvandi".',
      aiDrillExercise: 'AI Voice Mithra prompts: "Try saying \'karam thakkuva veyyandi\' (add less spice) to practice the polite opposite!"',
    },
    {
      id: 'chennai',
      titleKey: 'sandbox.scenarioChennai',
      defaultTitle: 'Auto Ride in Chennai',
      language: 'Tamil (தமிழ்)',
      icon: Car,
      city: 'Chennai',
      teacherName: 'Ananya Kumar',
      teacherTitle: 'Verified Tamil Mithra',
      spokenPhrase: '"Anna, T. Nagar shopping center-ku evvalavu aagum? Meter pottu vaanga anna!"',
      englishMeaning: 'Brother, how much will it be to T. Nagar shopping center? Please come by the meter!',
      slangNuance: 'Nuance: Calling the driver "Anna" (elder brother) instantly builds rapport. "Meter pottu" is the natural street phrase.',
      speechText: 'Anna, T. Nagar shopping center-ku evvalavu aagum? Meter pottu vaanga anna!',
      speechLang: 'ta-IN',
      aiAnalysis: 'Session Transcript Scanned: Emphasizing the soft retroflex "l" in "evvalavu" and conversational cadence.',
      aiDrillExercise: 'AI Voice Mithra prompts: "Listen and repeat after me: \'evvalavu aagum\' (how much will it cost?). Rate your score!"',
    },
    {
      id: 'bengaluru',
      titleKey: 'sandbox.scenarioBengaluru',
      defaultTitle: 'Office Banter in Bengaluru',
      language: 'Kannada (ಕನ್ನಡ)',
      icon: Coffee,
      city: 'Bengaluru',
      teacherName: 'Praveen Hegde',
      teacherTitle: 'Verified Kannada Mithra',
      spokenPhrase: '"Banni sir, filter coffee kudyona! Ee weekend ge en plan madidheera?"',
      englishMeaning: 'Come sir, let us drink filter coffee! What plans have you made for this weekend?',
      slangNuance: 'Nuance: "Banni" gives genuine respect while inviting. "Kudyona" is the collective informal imperative.',
      speechText: 'Banni sir, filter coffee kudyona! Ee weekend ge en plan madidheera?',
      speechLang: 'kn-IN',
      aiAnalysis: 'Session Transcript Scanned: Isolating the polite ending "-idheera" and everyday workplace informal verbs.',
      aiDrillExercise: 'AI Voice Mithra prompts: "Respond to the prompt: Tell your colleague in phonetic Kannada that you are going to Mysuru!"',
    },
    {
      id: 'delhi',
      titleKey: 'sandbox.scenarioDelhi',
      defaultTitle: 'Bargaining in Delhi',
      language: 'Hindi (हिन्दी)',
      icon: ShoppingBag,
      city: 'Delhi',
      teacherName: 'Vikram Sharma',
      teacherTitle: 'Verified Hindi Mithra',
      spokenPhrase: '"Bhaiya, theek daam lagao na! Har hafte aate hain hum aapke paas!"',
      englishMeaning: 'Brother, quote a fair price please! We come to your shop every single week!',
      slangNuance: 'Nuance: "Theek daam" sounds like a seasoned local rather than an outsider. "Har hafte" claims customer loyalty.',
      speechText: 'Bhaiya, theek daam lagao na! Har hafte aate hain hum aapke paas!',
      speechLang: 'hi-IN',
      aiAnalysis: 'Session Transcript Scanned: Reinforcing the conversational particle "na" and natural Hindi sentence rhythm.',
      aiDrillExercise: 'AI Voice Mithra prompts: "Practice negotiating the price down from ₹500 to ₹350 using casual colloquial Hindi."',
    },
  ];

  const [activeScenario, setActiveScenario] = useState<Scenario>(scenarios[0]);

  // Audio preview using window.speechSynthesis
  const handlePlayAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(activeScenario.speechText);
      utterance.lang = activeScenario.speechLang;
      utterance.rate = 0.9; // natural pace

      utterance.onstart = () => setIsPlaying(true);
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);

      window.speechSynthesis.speak(utterance);
    } else {
      alert('Speech audio is simulated in your browser.');
    }
  };

  return (
    <section id="interactive-sandbox" className="py-20 bg-[#FAF8F5] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#D95D39]/10 text-[#D95D39] border border-[#D95D39]/20 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            {t('sandbox.badge', 'Human + AI Loop in Action')}
          </div>

          <h2 className="text-3xl sm:text-4xl font-black text-[#1C1917] tracking-tight">
            {t('sandbox.title', 'Interactive Spoken Conversation Simulator')}
          </h2>

          <p className="mt-3 text-base text-[#57534E] leading-relaxed">
            {t(
              'sandbox.subtitle',
              'Click any real-life Indian scenario below. See how your human Mithra teaches you spoken slang, and how your AI Voice Companion helps you master pronunciation afterward.'
            )}
          </p>
        </div>

        {/* Scenario Selector Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {scenarios.map((sc) => {
            const Icon = sc.icon;
            const isSelected = activeScenario.id === sc.id;
            return (
              <button
                key={sc.id}
                onClick={() => {
                  setActiveScenario(sc);
                  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    setIsPlaying(false);
                  }
                }}
                className={`flex items-center gap-2 px-4 py-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all cursor-pointer shadow-warm-sm ${
                  isSelected
                    ? 'bg-[#1E3A5F] text-white border-[#1E3A5F] shadow-warm-md scale-102'
                    : 'bg-white text-[#1C1917] border-[#E6DFD5] hover:border-[#D95D39]/50 hover:bg-[#F3EFEA]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-[#E8A838]' : 'text-[#D95D39]'}`} />
                <span>{t(sc.titleKey, sc.defaultTitle)}</span>
                <span className="text-[10px] opacity-80">({sc.language.split(' ')[0]})</span>
              </button>
            );
          })}
        </div>

        {/* Interactive Showcase Card (Human + AI Loop) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScenario.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 rounded-3xl bg-white border border-[#E6DFD5] shadow-warm-lg p-6 sm:p-8"
          >
            {/* Step 1: Real Human Lesson */}
            <div className="lg:col-span-6 bg-[#FAF8F5] rounded-2xl p-6 border border-[#E6DFD5] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD5]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#D95D39]/15 text-[#D95D39] flex items-center justify-center font-bold">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D95D39]">
                        {t('sandbox.step1Badge', 'Step 1: Real Human Lesson')}
                      </span>
                      <h4 className="text-sm font-bold text-[#1C1917]">
                        {activeScenario.teacherName} ({activeScenario.teacherTitle})
                      </h4>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#E8A838]/15 text-[#1C1917] border border-[#E8A838]/30">
                    {activeScenario.city}
                  </span>
                </div>

                {/* Spoken phrase box */}
                <div className="mt-5 p-4 rounded-2xl bg-white border border-[#E6DFD5] shadow-warm-sm">
                  <div className="flex items-center justify-between text-xs text-[#57534E] mb-2 font-medium">
                    <span>Phonetic Transliteration (No Script)</span>
                    <span className="text-[#D95D39] font-bold">{activeScenario.language}</span>
                  </div>
                  <p className="text-base sm:text-lg font-bold text-[#1C1917] leading-snug">
                    {activeScenario.spokenPhrase}
                  </p>
                  <p className="text-xs text-[#57534E] mt-2 italic">
                    Meaning: {activeScenario.englishMeaning}
                  </p>
                </div>

                {/* Local nuance callout */}
                <div className="mt-4 p-3 rounded-xl bg-[#F3EFEA] border border-[#E6DFD5] text-xs text-[#1C1917]">
                  <p className="font-medium">{activeScenario.slangNuance}</p>
                </div>
              </div>

              {/* Audio Listen Button */}
              <div className="mt-6 pt-4 border-t border-[#E6DFD5] flex items-center justify-between">
                <button
                  onClick={handlePlayAudio}
                  disabled={isPlaying}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D95D39] text-white text-xs font-bold shadow-warm-sm hover:bg-[#C04B29] transition-all cursor-pointer active:scale-95 disabled:opacity-60"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {isPlaying
                      ? t('sandbox.playing', 'Speaking...')
                      : t('sandbox.listenSpoken', 'Listen to Spoken Audio')}
                  </span>
                </button>
                <span className="text-[11px] text-[#57534E] hidden sm:inline">
                  ⚡ 0 alphabets memorized
                </span>
              </div>
            </div>

            {/* Step 2: Post-Session AI Voice Companion */}
            <div className="lg:col-span-6 bg-[#182C46] rounded-2xl p-6 border border-[#26446B] text-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#26446B]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#E8A838]/20 text-[#E8A838] flex items-center justify-center font-bold">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8A838]">
                        {t('sandbox.step2Badge', 'Step 2: AI Voice Companion')}
                      </span>
                      <h4 className="text-sm font-bold text-white">
                        AI Voice Mithra (Session Memory)
                      </h4>
                    </div>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Trained on Lesson
                  </span>
                </div>

                {/* AI transcript intelligence box */}
                <div className="mt-5 p-4 rounded-2xl bg-[#0F1E31] border border-[#26446B] shadow-sm">
                  <div className="flex items-center gap-2 text-xs text-[#E8A838] mb-1.5 font-bold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Session Transcript Analyzed</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {activeScenario.aiAnalysis}
                  </p>
                </div>

                {/* Interactive Drill Prompt */}
                <div className="mt-4 p-4 rounded-2xl bg-[#1E3A5F]/60 border border-[#26446B]">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                    Voice Practice Drill
                  </span>
                  <p className="text-xs text-emerald-300 font-medium leading-relaxed">
                    {activeScenario.aiDrillExercise}
                  </p>
                </div>
              </div>

              {/* AI loop summary */}
              <div className="mt-6 pt-4 border-t border-[#26446B] flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Retain 80% more than audio apps alone</span>
                </div>
                <span className="text-[10px] text-slate-400">Coming in Phase 6</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
