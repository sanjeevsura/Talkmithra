'use client';

import React from 'react';
import { Navbar } from '@/components/landing/Navbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { InteractiveSandbox } from '@/components/landing/InteractiveSandbox';
import { SpokenOnlySection } from '@/components/landing/SpokenOnlySection';
import { HowItWorksSection } from '@/components/landing/HowItWorksSection';
import { LanguagePillsSection } from '@/components/landing/LanguagePillsSection';
import { RoleCardsSection } from '@/components/landing/RoleCardsSection';
import { Footer } from '@/components/landing/Footer';
import { SplashScreen } from '@/components/shared/SplashScreen';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1917]">
      <SplashScreen />
      <Navbar />
      <HeroSection />
      <InteractiveSandbox />
      <SpokenOnlySection />
      <HowItWorksSection />
      <LanguagePillsSection />
      <RoleCardsSection />
      <Footer />
    </main>
  );
}
