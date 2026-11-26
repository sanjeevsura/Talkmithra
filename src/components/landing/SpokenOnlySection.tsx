'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Headphones, Smile, CheckCircle2, XCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function SpokenOnlySection() {
  const { t } = useLanguage();

  return (
    <section id="spoken-only" className="py-20 bg-[#F3EFEA]/70 border-y border-[#E6DFD5] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E8A838]/15 text-[#D95D39] border border-[#E8A838]/30 text-xs font-bold uppercase tracking-wider mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            {t('spokenOnly.badge', 'Core Differentiator')}
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1917] tracking-tight">
            {t('spokenOnly.title', 'Spoken & Listening Only Pathway')}
          </h2>

          <p className="mt-4 text-base sm:text-lg text-[#57534E] leading-relaxed">
            {t(
              'spokenOnly.subtitle',
              'Why struggle with 50+ complex alphabets when your true goal is simply to speak with your friends, colleagues, in-laws, or neighbors?'
            )}
          </p>
        </div>

        {/* 3 Main Highlights Cards */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <motion.div
            whileHover={{ y: -5 }}
            className="p-8 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center mb-6">
                <span className="font-bold text-lg font-mono">Aa</span>
              </div>
              <h3 className="text-xl font-bold text-[#1C1917]">
                {t('spokenOnly.feature1Title', 'Phonetic Transliteration')}
              </h3>
              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'spokenOnly.feature1Desc',
                  "Read Telugu, Tamil, Hindi, or Kannada written in simple English letters (e.g., 'Ela unnaru?' or 'Vanakkam'). No deciphering curly curves or vowel markers."
                )}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] text-xs font-semibold text-[#D95D39]">
              100% Romanized Spoken Text
            </div>
          </motion.div>

          {/* Card 2 */}
          <motion.div
            whileHover={{ y: -5 }}
            className="p-8 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center mb-6">
                <Headphones className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1C1917]">
                {t('spokenOnly.feature2Title', 'Real Voice Practice')}
              </h3>
              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'spokenOnly.feature2Desc',
                  'Engage in 1-on-1 voice conversations designed around real-life situations: ordering food, bargaining at markets, casual chats, and office discussions.'
                )}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] text-xs font-semibold text-[#1E3A5F]">
              Human-to-Human Audio Calls
            </div>
          </motion.div>

          {/* Card 3 */}
          <motion.div
            whileHover={{ y: -5 }}
            className="p-8 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-md flex flex-col justify-between"
          >
            <div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center mb-6">
                <Smile className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-[#1C1917]">
                {t('spokenOnly.feature3Title', 'Zero Script Anxiety')}
              </h3>
              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'spokenOnly.feature3Desc',
                  'Gain speaking confidence and natural listening comprehension without the frustration of memorizing 50+ script characters or formal textbook rules.'
                )}
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-[#E6DFD5] text-xs font-semibold text-emerald-700">
              Confidence from Day 1
            </div>
          </motion.div>
        </div>

        {/* Comparison Callout */}
        <div className="mt-14 p-8 rounded-3xl bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-sm">
          <h3 className="text-center font-bold text-lg text-[#1C1917] mb-6">
            Compare The Experience
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Old Way */}
            <div className="p-5 rounded-2xl bg-[#F3EFEA] border border-[#E6DFD5] flex items-start gap-4 opacity-75">
              <XCircle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-[#1C1917]">Traditional Language Apps</h4>
                <p className="text-xs text-[#57534E] mt-1">
                  Forced alphabet tracing, robotic computerized voices, disconnected flashcards, and 3 months before you can say a single complete sentence.
                </p>
              </div>
            </div>

            {/* TalkMithra Way */}
            <div className="p-5 rounded-2xl bg-[#D95D39]/10 border border-[#D95D39]/30 flex items-start gap-4">
              <CheckCircle2 className="w-6 h-6 text-[#D95D39] shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-sm text-[#1C1917]">The TalkMithra Way</h4>
                <p className="text-xs text-[#1C1917] mt-1 font-medium">
                  Real human native speakers, spoken phonetic guides, custom conversational roleplays, and genuine cultural warmth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
