'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function RoleCardsSection() {
  const { t } = useLanguage();

  return (
    <section className="py-20 bg-[#FAF8F5] border-t border-[#E6DFD5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-tight">
            Choose Your TalkMithra Pathway
          </h2>
          <p className="mt-3 text-base text-[#57534E]">
            Whether you want to speak with confidence or share the beauty of your mother tongue, there is a place for you.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Learner Card */}
          <motion.div
            whileHover={{ y: -6 }}
            className="p-8 rounded-3xl bg-[#F3EFEA] border-2 border-[#E6DFD5] hover:border-[#D95D39] transition-all shadow-warm-md flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#D95D39]/10 text-[#D95D39] flex items-center justify-center">
                  <BookOpen className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#D95D39]/15 text-[#D95D39] text-xs font-bold uppercase tracking-wider">
                  {t('roles.learnerBadge', 'Learner Pathway')}
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-[#1C1917]">
                {t('roles.learnerTitle', 'I want to Learn a Language')}
              </h3>

              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'roles.learnerDesc',
                  'Practice spoken conversation with patient native speakers at your own pace. Choose spoken-only or full script tracks.'
                )}
              </p>

              <ul className="mt-6 space-y-2.5 text-xs text-[#1C1917] font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D95D39]" />
                  Zero script requirement for spoken tracks
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D95D39]" />
                  1-on-1 personalized voice & chat practice
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D95D39]" />
                  Flexible session booking according to your schedule
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6DFD5]">
              <Link
                href="/auth?mode=signup&role=learner"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#D95D39] text-white font-bold text-sm shadow-warm-sm hover:bg-[#C04B29] transition-all cursor-pointer"
              >
                <span>Join as a Learner</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>

          {/* Teacher Card */}
          <motion.div
            whileHover={{ y: -6 }}
            className="p-8 rounded-3xl bg-[#FAF8F5] border-2 border-[#E6DFD5] hover:border-[#1E3A5F] transition-all shadow-warm-md flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-6">
                <div className="w-14 h-14 rounded-2xl bg-[#1E3A5F]/10 text-[#1E3A5F] flex items-center justify-center">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#1E3A5F]/15 text-[#1E3A5F] text-xs font-bold uppercase tracking-wider">
                  {t('roles.teacherBadge', 'Teacher / Mithra Pathway')}
                </span>
              </div>

              <h3 className="text-2xl font-extrabold text-[#1C1917]">
                {t('roles.teacherTitle', 'I want to Teach & Help Others')}
              </h3>

              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'roles.teacherDesc',
                  'Share your mother tongue, guide passionate learners, and earn recognition in our verified conversation network.'
                )}
              </p>

              <ul className="mt-6 space-y-2.5 text-xs text-[#1C1917] font-medium">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F]" />
                  Help learners speaking your mother tongue
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F]" />
                  Verified badge after quick language review
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1E3A5F]" />
                  Set your own availability and conversation topics
                </li>
              </ul>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6DFD5]">
              <Link
                href="/auth?mode=signup&role=teacher"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#1E3A5F] text-white font-bold text-sm shadow-warm-sm hover:bg-[#112338] transition-all cursor-pointer"
              >
                <span>Join as a Teacher</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
