'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Globe, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { SUPPORTED_LANGUAGES } from '@/config/languages';

export function LanguagePillsSection() {
  const { language, setLanguage, t } = useLanguage();

  return (
    <section id="languages" className="py-20 bg-[#F3EFEA]/40 border-t border-[#E6DFD5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF8F5] border border-[#E6DFD5] text-xs font-bold text-[#D95D39] uppercase tracking-wider mb-4 shadow-warm-sm">
            <Globe className="w-3.5 h-3.5" />
            22 Indian Languages + English
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
            {t('splash.exploreLanguages', 'Explore 22 Indian Languages')}
          </h2>
          <p className="mt-3 text-base text-[#57534E]">
            Click any language below to experience instant UI localization and view its native script.
          </p>
        </div>

        {/* Interactive Pill Grid */}
        <div className="flex flex-wrap justify-center gap-3 max-w-5xl mx-auto">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = language === lang.code;
            return (
              <motion.button
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className={`group px-4 py-2.5 rounded-2xl border text-left transition-all flex items-center gap-2.5 cursor-pointer shadow-warm-sm ${
                  isSelected
                    ? 'bg-[#D95D39] text-white border-[#D95D39] shadow-warm-md'
                    : 'bg-[#FAF8F5] text-[#1C1917] border-[#E6DFD5] hover:border-[#D95D39]/50 hover:bg-white'
                }`}
              >
                <span className="font-bold text-sm tracking-wide">
                  {lang.nativeName}
                </span>
                <span
                  className={`text-xs ${
                    isSelected ? 'text-white/80' : 'text-[#57534E]'
                  }`}
                >
                  ({lang.name})
                </span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-white shrink-0 animate-pulse" />
                )}
              </motion.button>
            );
          })}
        </div>

        <div className="mt-12 text-center">
          <p className="text-xs text-[#57534E]">
            Looking for a specific regional dialect or slang? TalkMithra teachers specialize in local colloquial nuances.
          </p>
        </div>
      </div>
    </section>
  );
}
