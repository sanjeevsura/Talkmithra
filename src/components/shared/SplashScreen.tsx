'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquareText, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    // Only show once per session
    try {
      const shown = sessionStorage.getItem('talkmithra_splash_shown');
      if (!shown) {
        setIsVisible(true);
        sessionStorage.setItem('talkmithra_splash_shown', 'true');
        const timer = setTimeout(() => {
          setIsVisible(false);
        }, 2200);
        return () => clearTimeout(timer);
      }
    } catch {
      // sessionStorage not available
    }
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF8F5] px-6 text-center select-none"
        >
          <motion.div
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.05, opacity: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center max-w-md"
          >
            {/* Animated Emblem */}
            <motion.div
              initial={{ rotate: -15, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ duration: 0.7, type: 'spring', bounce: 0.4 }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#D95D39] via-[#E8A838] to-[#D95D39] p-[2.5px] shadow-warm-lg mb-6 flex items-center justify-center"
            >
              <div className="w-full h-full bg-[#FAF8F5] rounded-[22px] flex items-center justify-center text-[#D95D39]">
                <MessageSquareText className="w-10 h-10 stroke-[2.2]" />
              </div>
            </motion.div>

            {/* Brand Title */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight"
            >
              Talk<span className="text-[#D95D39]">Mithra</span>
            </motion.h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35, duration: 0.5 }}
              className="mt-3 text-sm sm:text-base text-[#57534E] font-medium leading-relaxed"
            >
              {t(
                'splash.tagline',
                'Learn any Indian language through real conversations — no alphabet required.'
              )}
            </motion.p>

            {/* Decorative script pill */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.4 }}
              className="mt-6 flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8A838]/15 border border-[#E8A838]/30 text-xs text-[#D95D39] font-bold"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#E8A838]" />
              <span>తెలుగు • हिन्दी • தமிழ் • ಕನ್ನಡ • 22 Languages</span>
            </motion.div>

            {/* Quick Skip Button */}
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              onClick={() => setIsVisible(false)}
              className="mt-8 text-xs text-[#57534E] hover:text-[#1C1917] underline underline-offset-4 cursor-pointer"
            >
              Skip
            </motion.button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
