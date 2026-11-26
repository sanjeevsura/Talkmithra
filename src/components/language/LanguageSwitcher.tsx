'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Search, X, Check, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { SUPPORTED_LANGUAGES, LanguageConfig } from '@/config/languages';

export function LanguageSwitcher() {
  const { language, setLanguage, currentConfig, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter languages based on search query
  const filteredLanguages = useMemo(() => {
    if (!searchQuery.trim()) return SUPPORTED_LANGUAGES;
    const query = searchQuery.toLowerCase().trim();
    return SUPPORTED_LANGUAGES.filter(
      (lang) =>
        lang.name.toLowerCase().includes(query) ||
        lang.nativeName.toLowerCase().includes(query) ||
        lang.script.toLowerCase().includes(query) ||
        lang.code.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const coreLanguages = useMemo(
    () => filteredLanguages.filter((l) => l.isCore),
    [filteredLanguages]
  );
  const otherLanguages = useMemo(
    () => filteredLanguages.filter((l) => !l.isCore),
    [filteredLanguages]
  );

  const handleSelect = (lang: LanguageConfig) => {
    setLanguage(lang.code);
    setIsOpen(false);
    setSearchQuery('');
  };

  return (
    <>
      {/* Floating Top-Right Action Pill */}
      <div className="fixed top-5 right-5 z-50">
        <motion.button
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          aria-label="Change Language"
          className="group flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#FAF8F5]/90 backdrop-blur-md border border-[#E6DFD5] shadow-warm-md hover:border-[#D95D39]/50 transition-all text-[#1C1917] cursor-pointer"
        >
          <div className="w-6 h-6 rounded-full bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center">
            <Globe className="w-3.5 h-3.5" />
          </div>

          <div className="flex items-center gap-1.5 font-medium text-xs tracking-wide">
            <span className="font-semibold text-[#D95D39]">🌐 अ / A</span>
            <span className="text-[#E6DFD5]">|</span>
            <span className="text-[#1C1917] font-semibold">{currentConfig.nativeName}</span>
          </div>

          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
        </motion.button>
      </div>

      {/* Language Selection Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Backdrop Blur */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-[#1C1917]/40 backdrop-blur-sm"
            />

            {/* Modal Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative w-full max-w-2xl bg-[#FAF8F5] rounded-3xl border border-[#E6DFD5] shadow-warm-lg overflow-hidden flex flex-col max-h-[85vh] z-10"
            >
              {/* Header */}
              <div className="p-6 pb-4 border-b border-[#E6DFD5] bg-[#F3EFEA]/50">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center shadow-sm">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[#1C1917]">
                        {t('languageModal.title', 'Select Interface Language')}
                      </h2>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        {t('languageModal.subtitle', "India's 22 Scheduled Languages + English")}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 rounded-xl text-[#57534E] hover:text-[#1C1917] hover:bg-[#E6DFD5]/60 transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Search Bar */}
                <div className="mt-4 relative">
                  <Search className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t('languageModal.searchPlaceholder', 'Search language or script (e.g. Telugu, हिन्दी, தமிழ்)...')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-[#1C1917] placeholder:text-[#57534E]/60 text-sm focus:outline-none focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/20 transition-all"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#57534E] hover:text-[#1C1917]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Language List / Grid */}
              <div className="p-6 overflow-y-auto space-y-6">
                {/* Core / Primary Languages (100% Complete) */}
                {coreLanguages.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Sparkles className="w-4 h-4 text-[#D95D39]" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E]">
                        {t('languageModal.coreSection', 'Fully Supported Languages')} (100%)
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {coreLanguages.map((lang) => {
                        const isSelected = language === lang.code;
                        return (
                          <motion.button
                            key={lang.code}
                            onClick={() => handleSelect(lang)}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            className={`p-3.5 rounded-2xl text-left border transition-all flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? 'bg-[#D95D39]/10 border-[#D95D39] shadow-warm-sm ring-1 ring-[#D95D39]'
                                : 'bg-white border-[#E6DFD5] hover:border-[#D95D39]/50 hover:bg-[#F3EFEA]/40'
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-bold text-base text-[#1C1917]">
                                {lang.nativeName}
                              </span>
                              <span className="text-xs text-[#57534E] font-medium">
                                {lang.name} • {lang.script}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              {isSelected ? (
                                <div className="w-6 h-6 rounded-full bg-[#D95D39] text-white flex items-center justify-center">
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </div>
                              ) : (
                                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                  100%
                                </span>
                              )}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* All Other 22 Scheduled Indian Languages */}
                {otherLanguages.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#57534E] mb-3">
                      {t('languageModal.allSection', 'Scheduled Indian Languages')}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {otherLanguages.map((lang) => {
                        const isSelected = language === lang.code;
                        return (
                          <motion.button
                            key={lang.code}
                            onClick={() => handleSelect(lang)}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            className={`p-3 rounded-2xl text-left border transition-all flex items-center justify-between cursor-pointer ${
                              isSelected
                                ? 'bg-[#D95D39]/10 border-[#D95D39] shadow-warm-sm ring-1 ring-[#D95D39]'
                                : 'bg-white border-[#E6DFD5] hover:border-[#D95D39]/50 hover:bg-[#F3EFEA]/40'
                            }`}
                          >
                            <div className="flex flex-col">
                              <span className="font-semibold text-sm text-[#1C1917]">
                                {lang.nativeName}
                              </span>
                              <span className="text-xs text-[#57534E]">
                                {lang.name}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5">
                              {isSelected ? (
                                <div className="w-5 h-5 rounded-full bg-[#D95D39] text-white flex items-center justify-center">
                                  <Check className="w-3 h-3 stroke-[3]" />
                                </div>
                              ) : (
                                <span className="text-[10px] text-[#57534E] bg-[#F3EFEA] px-2 py-0.5 rounded-full border border-[#E6DFD5]">
                                  {lang.completeness}%
                                </span>
                              )}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {filteredLanguages.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-sm text-[#57534E]">
                      No languages matched &quot;{searchQuery}&quot;.
                    </p>
                  </div>
                )}
              </div>

              {/* Footer info pill */}
              <div className="px-6 py-3 bg-[#F3EFEA] border-t border-[#E6DFD5] flex items-center justify-between text-[11px] text-[#57534E]">
                <span>⚡ {t('languageModal.instantUpdate', 'Updates interface instantly without page reload')}</span>
                <span className="font-semibold text-[#1C1917]">{currentConfig.name} active</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
