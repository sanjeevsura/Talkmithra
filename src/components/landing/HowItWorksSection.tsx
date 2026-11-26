'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Languages, Users, MessageSquareQuote } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function HowItWorksSection() {
  const { t } = useLanguage();

  const steps = [
    {
      number: '01',
      icon: Languages,
      titleKey: 'howItWorks.step1Title',
      descKey: 'howItWorks.step1Desc',
      fallbackTitle: '1. Pick Language & Goal',
      fallbackDesc: "Select your native language and the Indian language you want to learn. Opt for 'Spoken-Only' if you don't need the script.",
      accent: 'text-[#D95D39]',
      bg: 'bg-[#D95D39]/10',
    },
    {
      number: '02',
      icon: Users,
      titleKey: 'howItWorks.step2Title',
      descKey: 'howItWorks.step2Desc',
      fallbackTitle: '2. Connect with a Mithra',
      fallbackDesc: 'Find verified native speakers matched to your dialect, conversation style, and learning pace.',
      accent: 'text-[#1E3A5F]',
      bg: 'bg-[#1E3A5F]/10',
    },
    {
      number: '03',
      icon: MessageSquareQuote,
      titleKey: 'howItWorks.step3Title',
      descKey: 'howItWorks.step3Desc',
      fallbackTitle: '3. Speak Naturally',
      fallbackDesc: 'Practice through voice calls, everyday topic prompts, and personalized feedback that builds instant fluency.',
      accent: 'text-[#E8A838]',
      bg: 'bg-[#E8A838]/15',
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#1C1917] tracking-tight">
            {t('howItWorks.title', 'How TalkMithra Works')}
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#57534E]">
            {t('howItWorks.subtitle', 'Three simple steps to fluency through genuine human conversation')}
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4 }}
                className="relative p-8 rounded-3xl bg-[#F3EFEA]/60 border border-[#E6DFD5] shadow-warm-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-14 h-14 rounded-2xl ${step.bg} ${step.accent} flex items-center justify-center shadow-sm`}>
                      <Icon className="w-7 h-7" />
                    </div>
                    <span className="text-3xl font-extrabold text-[#E6DFD5] font-mono">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#1C1917]">
                    {t(step.titleKey, step.fallbackTitle)}
                  </h3>

                  <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                    {t(step.descKey, step.fallbackDesc)}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-[#E6DFD5]/80 text-xs font-semibold text-[#1C1917]">
                  Step {idx + 1} of 3
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
