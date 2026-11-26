'use client';

import React from 'react';
import Link from 'next/link';
import { MessageSquareText, Heart } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#FAF8F5] border-t border-[#E6DFD5] py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#D95D39] to-[#E8A838] p-[1.5px] flex items-center justify-center">
                <div className="w-full h-full bg-[#FAF8F5] rounded-[9px] flex items-center justify-center text-[#D95D39]">
                  <MessageSquareText className="w-4 h-4 stroke-[2.2]" />
                </div>
              </div>
              <span className="font-extrabold text-lg tracking-tight text-[#1C1917]">
                Talk<span className="text-[#D95D39]">Mithra</span>
              </span>
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed max-w-md">
              {t(
                'brand.subTagline',
                'Connect with real native speakers to practice everyday conversational Indian languages at your own pace.'
              )}
            </p>

            <div className="text-[11px] text-[#57534E] flex items-center gap-1.5 pt-2">
              <span>Made with</span>
              <Heart className="w-3.5 h-3.5 text-[#D95D39] fill-[#D95D39]" />
              <span>for India&apos;s rich linguistic heritage.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1C1917] mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-xs text-[#57534E]">
              <li>
                <a href="#spoken-only" className="hover:text-[#D95D39] transition-colors">
                  {t('nav.spokenOnly', 'Spoken-Only Track')}
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-[#D95D39] transition-colors">
                  {t('nav.howItWorks', 'How It Works')}
                </a>
              </li>
              <li>
                <a href="#languages" className="hover:text-[#D95D39] transition-colors">
                  {t('nav.languages', '22 Indian Languages')}
                </a>
              </li>
              <li>
                <Link href="/auth?mode=signup" className="hover:text-[#D95D39] transition-colors">
                  {t('nav.getStarted', 'Join as Learner or Teacher')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Tracks */}
          <div>
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#1C1917] mb-4">
              Popular Tracks
            </h4>
            <ul className="space-y-2.5 text-xs text-[#57534E]">
              <li>Spoken Telugu (తెలుగు)</li>
              <li>Spoken Hindi (हिन्दी)</li>
              <li>Spoken Tamil (தமிழ்)</li>
              <li>Spoken Kannada (ಕನ್ನಡ)</li>
              <li>Spoken Malayalam (മലയാളം)</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-[#E6DFD5] flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#57534E]">
          <p>© 2026 TalkMithra Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-[#1C1917] transition-colors cursor-pointer">
              Privacy Policy
            </span>
            <span className="hover:text-[#1C1917] transition-colors cursor-pointer">
              Terms of Service
            </span>
            <span className="hover:text-[#1C1917] transition-colors cursor-pointer">
              Community Guidelines
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
