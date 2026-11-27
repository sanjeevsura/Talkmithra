'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Volume2, Sparkles, Mic, MessageCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { FloatingLanguageParticles } from './FloatingLanguageParticles';

export function HeroSection() {
  const { t, currentConfig } = useLanguage();
  const heroRef = useRef<HTMLDivElement>(null);

  return (
    <section ref={heroRef} className="relative overflow-hidden pt-12 pb-20 md:pt-16 md:pb-28">
      {/* Signature Multilingual Floating Words & Cursor Physics */}
      <FloatingLanguageParticles containerRef={heroRef} />

      {/* Subtle warm decorative ambient blurs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-[#D95D39]/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-96 h-96 bg-[#E8A838]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Core Messaging */}
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="lg:col-span-7 flex flex-col items-start text-left"
          >
            {/* Cultural greeting & Spoken-First Pill */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-sm mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#D95D39]" />
              <span className="text-xs font-semibold text-[#1C1917]">
                {currentConfig.sampleGreeting}
              </span>
              <span className="text-xs text-[#E6DFD5]">•</span>
              <span className="text-xs font-bold text-[#D95D39]">
                {t('splash.badge', 'No Alphabet Required • 100% Conversational')}
              </span>
            </motion.div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1C1917] leading-[1.15]">
              {t('splash.headingMain', 'Speak Any Indian Language')}{' '}
              <span className="text-[#D95D39] block mt-1">
                {t('splash.headingAccent', 'Without Learning the Script')}
              </span>
            </h1>

            {/* Tagline & Subtext */}
            <p className="mt-6 text-lg sm:text-xl text-[#57534E] leading-relaxed max-w-2xl font-normal">
              {t(
                'splash.description',
                'Skip memorizing 50+ script characters and rigid grammar charts. Connect with verified native speakers, practice via voice conversations, and start speaking from Day 1 using simple phonetic transliteration.'
              )}
            </p>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <Link
                href="/auth?mode=signup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-[#D95D39] text-white font-bold text-base shadow-warm-md hover:bg-[#C04B29] hover:shadow-warm-lg transition-all active:scale-95 cursor-pointer"
              >
                <span>{t('splash.getStarted', 'Start Speaking Today')}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              <a
                href="#spoken-only"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-[#F3EFEA] text-[#1C1917] font-semibold text-base border border-[#E6DFD5] hover:bg-[#FAF8F5] hover:border-[#D95D39]/50 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#E8A838]" />
                <span>{t('nav.spokenOnly', 'See How It Works')}</span>
              </a>
            </div>

            {/* Social Proof / Trust Badges */}
            <div className="mt-10 pt-8 border-t border-[#E6DFD5] w-full grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-extrabold text-[#1C1917]">22+</p>
                <p className="text-xs font-medium text-[#57534E]">
                  {t('splash.exploreLanguages', 'Indian Languages')}
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#D95D39]">0</p>
                <p className="text-xs font-medium text-[#57534E]">
                  Alphabets Required
                </p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[#1E3A5F]">1-on-1</p>
                <p className="text-xs font-medium text-[#57534E]">
                  Native Conversations
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Tactile Conversation Simulator Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2, ease: 'easeOut' }}
            className="lg:col-span-5 relative"
          >
            <div className="relative mx-auto w-full max-w-md bg-[#FAF8F5] rounded-3xl border border-[#E6DFD5] p-6 shadow-warm-lg">
              {/* Card Header */}
              <div className="flex items-center justify-between pb-4 border-b border-[#E6DFD5]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold text-sm">
                    SR
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-[#1C1917] flex items-center gap-1.5">
                      Suresh Rao (Telugu Mithra)
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    </h3>
                    <p className="text-xs text-[#57534E]">Spoken Telugu • Everyday Situations</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold border border-emerald-200">
                  Live Voice
                </span>
              </div>

              {/* Conversation Messages with Phonetic Transliteration */}
              <div className="py-5 space-y-4">
                {/* Teacher message */}
                <div className="flex flex-col items-start max-w-[85%]">
                  <div className="p-3.5 rounded-2xl rounded-tl-sm bg-[#F3EFEA] border border-[#E6DFD5] text-left">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#D95D39] mb-1">
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>Phonetic Audio</span>
                    </div>
                    <p className="font-bold text-base text-[#1C1917]">&quot;Namaskaram! Meeru ela unnaru?&quot;</p>
                    <p className="text-xs text-[#57534E] mt-0.5">Hello! How are you?</p>
                  </div>
                  <span className="text-[10px] text-[#57534E] mt-1 ml-1">Native Teacher • 10:14 AM</span>
                </div>

                {/* Learner message */}
                <div className="flex flex-col items-end self-end max-w-[85%] ml-auto">
                  <div className="p-3.5 rounded-2xl rounded-tr-sm bg-[#D95D39] text-white text-left shadow-sm">
                    <p className="font-bold text-base">&quot;Nenu chala bagunnanu! Meeru?&quot;</p>
                    <p className="text-xs text-white/80 mt-0.5">I am doing very well! And you?</p>
                  </div>
                  <span className="text-[10px] text-[#57534E] mt-1 mr-1">You (Learner) • 10:15 AM</span>
                </div>

                {/* Instant Feedback Pill */}
                <div className="p-3 rounded-2xl bg-[#E8A838]/15 border border-[#E8A838]/30 flex items-center gap-3">
                  <div className="w-7 h-7 rounded-xl bg-[#E8A838] text-white flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-[#1C1917] font-medium leading-snug">
                    <strong className="text-[#D95D39]">No script memorized!</strong> You just spoke natural conversational Telugu using plain phonetic English.
                  </p>
                </div>
              </div>

              {/* Action bar in preview */}
              <div className="pt-3 border-t border-[#E6DFD5] flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <Mic className="w-4 h-4 text-[#D95D39]" />
                  <span>Voice Call Mode Active</span>
                </div>
                <Link
                  href="/auth?mode=signup"
                  className="text-xs font-bold text-[#D95D39] hover:text-[#C04B29] flex items-center gap-1"
                >
                  Join Session <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
