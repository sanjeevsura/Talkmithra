'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MessageSquareText, Sparkles, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';

export function Navbar() {
  const { t } = useLanguage();
  const { user, profile } = useAuth();

  const getDashboardLink = () => {
    if (profile?.role === 'admin') return '/admin-vault';
    if (profile?.role === 'teacher') return '/dashboard/teacher';
    return '/dashboard/learner';
  };

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-[#FAF8F5]/85 border-b border-[#E6DFD5]/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo & Emblem */}
        <Link href="/" className="flex items-center gap-3 group">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 3 }}
            whileTap={{ scale: 0.95 }}
            className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#D95D39] via-[#E8A838] to-[#D95D39] p-[1.5px] shadow-warm-md flex items-center justify-center"
          >
            <div className="w-full h-full bg-[#FAF8F5] rounded-[14px] flex items-center justify-center text-[#D95D39]">
              <MessageSquareText className="w-5 h-5 stroke-[2.2]" />
            </div>
          </motion.div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-[#1C1917]">
                Talk<span className="text-[#D95D39]">Mithra</span>
              </span>
              <span className="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#E8A838]/15 text-[#D95D39] border border-[#E8A838]/30">
                Spoken First
              </span>
            </div>
            <span className="text-[10px] text-[#57534E] font-medium hidden md:block">
              {t('brand.tagline', 'Learn Indian languages through real conversations')}
            </span>
          </div>
        </Link>

        {/* Navigation Anchors */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#57534E]">
          <a
            href="#interactive-sandbox"
            className="hover:text-[#D95D39] transition-colors py-1 flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E8A838]" />
            {t('nav.interactiveSandbox', 'Live Sandbox')}
          </a>
          <a
            href="#spoken-only"
            className="hover:text-[#D95D39] transition-colors py-1"
          >
            {t('nav.spokenOnly', 'Spoken-Only Track')}
          </a>
          <a
            href="#how-it-works"
            className="hover:text-[#D95D39] transition-colors py-1"
          >
            {t('nav.howItWorks', 'How It Works')}
          </a>
          <a
            href="#languages"
            className="hover:text-[#D95D39] transition-colors py-1"
          >
            {t('nav.languages', 'Languages')}
          </a>
        </nav>

        {/* CTA Actions */}
        <div className="flex items-center gap-3 pr-28 sm:pr-32">
          {user ? (
            <Link
              href={getDashboardLink()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1E3A5F] text-white text-xs sm:text-sm font-semibold shadow-warm-sm hover:bg-[#112338] transition-all cursor-pointer"
            >
              <span>{profile?.full_name ? profile.full_name.split(' ')[0] : 'Dashboard'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth?mode=login"
                className="hidden sm:inline-flex items-center px-4 py-2 text-xs sm:text-sm font-semibold text-[#1C1917] hover:text-[#D95D39] transition-colors"
              >
                {t('nav.login', 'Log In')}
              </Link>

              <Link
                href="/auth?mode=signup"
                className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2.5 rounded-full bg-[#D95D39] text-white text-xs sm:text-sm font-semibold shadow-warm-md hover:bg-[#C04B29] hover:shadow-warm-lg transition-all active:scale-95 cursor-pointer"
              >
                <span>{t('nav.getStarted', 'Get Started')}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
