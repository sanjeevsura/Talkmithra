'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquareText, Sparkles, HeartHandshake } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { FloatingLanguageParticles } from '@/components/landing/FloatingLanguageParticles';

export function SplashScreen() {
  const [isVisible, setIsVisible] = useState(true);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const { t } = useLanguage();

  const quotes = [
    t(
      'splash.quote1',
      'A language lives in human laughter, warmth, and culture—not in algorithms alone. Learn from people, practice with technology.'
    ),
    t(
      'splash.quote2',
      'AI can drill your pronunciation, but only another human can teach you the soul of a language.'
    ),
    t(
      'splash.quote3',
      'Real fluency is feeling understood by a real person. Connect first, master forever.'
    ),
  ];

  useEffect(() => {
    // Pick quote randomly on load
    const randomIndex = Math.floor(Math.random() * quotes.length);
    setQuoteIndex(randomIndex);

    // Auto-dissolve automatically after 2.8 seconds (2800ms) - strictly NO skip button
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, [quotes.length]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#FAF8F5] px-6 text-center select-none overflow-hidden"
        >
          {/* Ambient Multilingual Floating Particles */}
          <FloatingLanguageParticles interactive={false} className="opacity-50" />
          <motion.div
            initial={{ scale: 0.85, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 1.05, opacity: 0, y: -10 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center max-w-lg"
          >
            {/* Animated Emblem with cultural gradient */}
            <motion.div
              initial={{ rotate: -15, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ duration: 0.8, type: 'spring', bounce: 0.4 }}
              className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-[#D95D39] via-[#E8A838] to-[#1E3A5F] p-[2.5px] shadow-warm-lg mb-6 flex items-center justify-center"
            >
              <div className="w-full h-full bg-[#FAF8F5] rounded-[22px] flex items-center justify-center text-[#D95D39]">
                <MessageSquareText className="w-10 h-10 stroke-[2.2]" />
              </div>
            </motion.div>

            {/* Brand Title */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="text-3xl sm:text-4xl font-black text-[#1C1917] tracking-tight"
            >
              Talk<span className="text-[#D95D39]">Mithra</span>
            </motion.h1>

            {/* Subtitle Badge */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8A838]/20 text-[#D95D39] border border-[#E8A838]/40 text-xs font-bold uppercase tracking-wider"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Human Conversations • No Alphabet Required</span>
            </motion.div>

            {/* Rotating Inspirational Quote */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.5 }}
              className="mt-6 p-4 rounded-2xl bg-[#F3EFEA] border border-[#E6DFD5] shadow-warm-sm"
            >
              <p className="text-xs sm:text-sm text-[#1C1917] font-medium italic leading-relaxed">
                &ldquo;{quotes[quoteIndex]}&rdquo;
              </p>
            </motion.div>

            {/* Auto progress bar - 2.8s */}
            <div className="mt-8 w-48 h-1 rounded-full bg-[#E6DFD5] overflow-hidden">
              <motion.div
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2.8, ease: 'linear' }}
                className="h-full bg-gradient-to-r from-[#D95D39] to-[#E8A838]"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
