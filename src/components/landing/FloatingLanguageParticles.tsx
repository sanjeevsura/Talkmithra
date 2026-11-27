'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Volume2, Sparkles } from 'lucide-react';

export interface LanguageWordParticle {
  id: string;
  word: string;
  phonetic: string;
  language: string;
  meaning: string;
  langCode: string;
  color: string; // Tailwind/HEX
  bgLight: string;
  borderColor: string;
  glowColor: string;
  // Position hints (percentage based)
  xPct: number;
  yPct: number;
  // Ambient float variations
  floatDelay: number;
  floatDuration: number;
  floatY: number;
  // Display tier for responsive filtering
  mobileVisible?: boolean;
}

export const CULTURAL_LANGUAGE_WORDS: LanguageWordParticle[] = [
  {
    id: 'word-te',
    word: 'నమస్కారం',
    phonetic: 'Namaskaram',
    language: 'Telugu',
    meaning: 'Hello / Greetings',
    langCode: 'te-IN',
    color: '#D95D39', // Terracotta Coral
    bgLight: 'rgba(217, 93, 57, 0.08)',
    borderColor: 'rgba(217, 93, 57, 0.25)',
    glowColor: 'rgba(217, 93, 57, 0.35)',
    xPct: 6,
    yPct: 14,
    floatDelay: 0,
    floatDuration: 6.5,
    floatY: -14,
    mobileVisible: true,
  },
  {
    id: 'word-hi',
    word: 'नमस्ते',
    phonetic: 'Namaste',
    language: 'Hindi',
    meaning: 'Greetings / Respect',
    langCode: 'hi-IN',
    color: '#D97706', // Marigold Amber
    bgLight: 'rgba(217, 119, 6, 0.08)',
    borderColor: 'rgba(217, 119, 6, 0.25)',
    glowColor: 'rgba(217, 119, 6, 0.35)',
    xPct: 88,
    yPct: 12,
    floatDelay: 0.8,
    floatDuration: 7.2,
    floatY: -16,
    mobileVisible: true,
  },
  {
    id: 'word-ta',
    word: 'வணக்கம்',
    phonetic: 'Vanakkam',
    language: 'Tamil',
    meaning: 'Greetings / Welcome',
    langCode: 'ta-IN',
    color: '#1E3A5F', // Deep Peacock Indigo
    bgLight: 'rgba(30, 58, 95, 0.08)',
    borderColor: 'rgba(30, 58, 95, 0.25)',
    glowColor: 'rgba(30, 58, 95, 0.35)',
    xPct: 84,
    yPct: 78,
    floatDelay: 1.4,
    floatDuration: 8.0,
    floatY: -12,
    mobileVisible: true,
  },
  {
    id: 'word-kn',
    word: 'ನಮಸ್ಕಾರ',
    phonetic: 'Namaskara',
    language: 'Kannada',
    meaning: 'Hello / Salutations',
    langCode: 'kn-IN',
    color: '#047857', // Emerald Forest
    bgLight: 'rgba(4, 120, 87, 0.08)',
    borderColor: 'rgba(4, 120, 87, 0.25)',
    glowColor: 'rgba(4, 120, 87, 0.35)',
    xPct: 10,
    yPct: 82,
    floatDelay: 2.0,
    floatDuration: 6.8,
    floatY: -15,
    mobileVisible: true,
  },
  {
    id: 'word-ml',
    word: 'നമസ്കാരം',
    phonetic: 'Namaskaram',
    language: 'Malayalam',
    meaning: 'Greetings',
    langCode: 'ml-IN',
    color: '#6D28D9', // Royal Plum
    bgLight: 'rgba(109, 40, 217, 0.08)',
    borderColor: 'rgba(109, 40, 217, 0.25)',
    glowColor: 'rgba(109, 40, 217, 0.35)',
    xPct: 2,
    yPct: 48,
    floatDelay: 0.5,
    floatDuration: 7.5,
    floatY: -18,
    mobileVisible: false,
  },
  {
    id: 'word-bn',
    word: 'নমস্কার',
    phonetic: 'Nomoshkar',
    language: 'Bengali',
    meaning: 'Hello / Warm greetings',
    langCode: 'bn-IN',
    color: '#BE123C', // Crimson Rose
    bgLight: 'rgba(190, 18, 60, 0.08)',
    borderColor: 'rgba(190, 18, 60, 0.25)',
    glowColor: 'rgba(190, 18, 60, 0.35)',
    xPct: 92,
    yPct: 45,
    floatDelay: 1.2,
    floatDuration: 7.0,
    floatY: -14,
    mobileVisible: false,
  },
  {
    id: 'word-pa',
    word: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
    phonetic: 'Sat Sri Akaal',
    language: 'Punjabi',
    meaning: 'Truth is the Timeless One',
    langCode: 'pa-IN',
    color: '#B45309', // Saffron Gold
    bgLight: 'rgba(180, 83, 9, 0.08)',
    borderColor: 'rgba(180, 83, 9, 0.25)',
    glowColor: 'rgba(180, 83, 9, 0.35)',
    xPct: 48,
    yPct: 6,
    floatDelay: 2.5,
    floatDuration: 8.5,
    floatY: -10,
    mobileVisible: false,
  },
  {
    id: 'word-gu',
    word: 'કેમ છો',
    phonetic: 'Kem Cho',
    language: 'Gujarati',
    meaning: 'How are you?',
    langCode: 'gu-IN',
    color: '#0F766E', // Teal Cyan
    bgLight: 'rgba(15, 118, 110, 0.08)',
    borderColor: 'rgba(15, 118, 110, 0.25)',
    glowColor: 'rgba(15, 118, 110, 0.35)',
    xPct: 52,
    yPct: 92,
    floatDelay: 1.7,
    floatDuration: 7.8,
    floatY: -12,
    mobileVisible: false,
  },
  {
    id: 'word-ur',
    word: 'آداب',
    phonetic: 'Aadaab',
    language: 'Urdu',
    meaning: 'Respectful Greeting',
    langCode: 'ur-IN',
    color: '#1D4ED8', // Sapphire Blue
    bgLight: 'rgba(29, 78, 216, 0.08)',
    borderColor: 'rgba(29, 78, 216, 0.25)',
    glowColor: 'rgba(29, 78, 216, 0.35)',
    xPct: 24,
    yPct: 94,
    floatDelay: 2.2,
    floatDuration: 6.9,
    floatY: -15,
    mobileVisible: false,
  },
  {
    id: 'word-mr',
    word: 'नमस्कार',
    phonetic: 'Namaskar',
    language: 'Marathi',
    meaning: 'Respectful Salutation',
    langCode: 'mr-IN',
    color: '#C2410C', // Burnt Orange
    bgLight: 'rgba(194, 65, 12, 0.08)',
    borderColor: 'rgba(194, 65, 12, 0.25)',
    glowColor: 'rgba(194, 65, 12, 0.35)',
    xPct: 74,
    yPct: 93,
    floatDelay: 0.9,
    floatDuration: 8.2,
    floatY: -13,
    mobileVisible: false,
  },
];

interface FloatingLanguageParticlesProps {
  containerRef?: React.RefObject<HTMLDivElement | null>;
  interactive?: boolean;
  className?: string;
}

export function FloatingLanguageParticles({
  containerRef,
  interactive = true,
  className = '',
}: FloatingLanguageParticlesProps) {
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [isClient, setIsClient] = useState(false);

  // Mouse tracking via Framer Motion
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for magnetic physics
  const springX = useSpring(mouseX, { stiffness: 90, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 90, damping: 20 });

  useEffect(() => {
    setIsClient(true);

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      if (containerRef?.current) {
        const rect = containerRef.current.getBoundingClientRect();
        mouseX.set(e.clientX - rect.left);
        mouseY.set(e.clientY - rect.top);
      } else {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [containerRef, interactive, mouseX, mouseY]);

  // Click to pronounce aloud via SpeechSynthesis
  const speakWord = (particle: LanguageWordParticle) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();
    setSpeakingId(particle.id);

    const utterance = new SpeechSynthesisUtterance(particle.word);
    utterance.lang = particle.langCode;
    utterance.rate = 0.9;

    // Fallback voice search for Indian regional cadence
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(
      (v) =>
        v.lang === particle.langCode ||
        v.lang.startsWith(particle.langCode.split('-')[0]) ||
        v.lang === 'en-IN'
    );
    if (match) utterance.voice = match;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    window.speechSynthesis.speak(utterance);
  };

  if (!isClient) return null;

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      {CULTURAL_LANGUAGE_WORDS.map((particle) => (
        <WordParticleBadge
          key={particle.id}
          particle={particle}
          springX={springX}
          springY={springY}
          isActive={activeWordId === particle.id}
          isSpeaking={speakingId === particle.id}
          onHoverStart={() => setActiveWordId(particle.id)}
          onHoverEnd={() => setActiveWordId(null)}
          onClick={() => speakWord(particle)}
        />
      ))}
    </div>
  );
}

interface WordParticleBadgeProps {
  particle: LanguageWordParticle;
  springX: any;
  springY: any;
  isActive: boolean;
  isSpeaking: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
}

function WordParticleBadge({
  particle,
  springX,
  springY,
  isActive,
  isSpeaking,
  onHoverStart,
  onHoverEnd,
  onClick,
}: WordParticleBadgeProps) {
  const badgeRef = useRef<HTMLDivElement>(null);

  // Subtle magnetic attraction based on cursor proximity
  const magneticDeltaX = useTransform(springX, (currX: number) => {
    if (!badgeRef.current) return 0;
    const rect = badgeRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const diff = currX - centerX;
    const dist = Math.abs(diff);
    if (dist < 180) {
      // Gentle attraction (max 18px)
      return (diff / 180) * 16;
    }
    return 0;
  });

  const magneticDeltaY = useTransform(springY, (currY: number) => {
    if (!badgeRef.current) return 0;
    const rect = badgeRef.current.getBoundingClientRect();
    const centerY = rect.top + rect.height / 2;
    const diff = currY - centerY;
    const dist = Math.abs(diff);
    if (dist < 180) {
      return (diff / 180) * 16;
    }
    return 0;
  });

  return (
    <motion.div
      ref={badgeRef}
      style={{
        left: `${particle.xPct}%`,
        top: `${particle.yPct}%`,
        x: magneticDeltaX,
        y: magneticDeltaY,
      }}
      className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 ${
        particle.mobileVisible ? 'block' : 'hidden sm:block'
      }`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{
        opacity: [0.8, 1, 0.8],
        scale: isActive ? 1.15 : 1,
      }}
      transition={{
        duration: 3,
        repeat: Infinity,
        repeatType: 'reverse',
        ease: 'easeInOut',
      }}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onClick}
    >
      {/* Ambient Floating Motion Container */}
      <motion.div
        animate={{
          y: [0, particle.floatY, 0],
          rotate: [-1.5, 1.5, -1.5],
        }}
        transition={{
          duration: particle.floatDuration,
          delay: particle.floatDelay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative group"
      >
        {/* Main Pill Badge */}
        <div
          style={{
            backgroundColor: isActive ? '#FFFFFF' : particle.bgLight,
            borderColor: particle.borderColor,
            boxShadow: isActive
              ? `0 12px 28px -6px ${particle.glowColor}, 0 0 1px 1px ${particle.borderColor}`
              : `0 4px 12px -2px ${particle.glowColor}`,
          }}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border backdrop-blur-md transition-all duration-300"
        >
          {/* Audio Wave / Pulse Dot */}
          <span
            style={{ backgroundColor: particle.color }}
            className={`w-2 h-2 rounded-full shrink-0 ${
              isSpeaking ? 'animate-ping' : ''
            }`}
          />

          {/* Native Script Word */}
          <span
            style={{ color: particle.color }}
            className="font-extrabold text-sm sm:text-base tracking-tight leading-none"
          >
            {particle.word}
          </span>

          {/* Speaker Icon indicator on hover */}
          <motion.span
            initial={{ opacity: 0.6 }}
            whileHover={{ scale: 1.2, opacity: 1 }}
            className="text-xs transition-opacity"
            style={{ color: particle.color }}
            title="Click to hear spoken pronunciation"
          >
            <Volume2 className={`w-3.5 h-3.5 ${isSpeaking ? 'animate-bounce' : ''}`} />
          </motion.span>
        </div>

        {/* Hover / Tap Reveal Card: Phonetic Transliteration & Language Tag */}
        {isActive && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute left-1/2 -translate-x-1/2 top-full mt-2.5 z-50 whitespace-nowrap px-3.5 py-2 rounded-2xl bg-[#1C1917] text-white shadow-warm-xl border border-white/10 pointer-events-none"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span style={{ color: particle.color }} className="font-extrabold">
                {particle.phonetic}
              </span>
              <span className="text-white/40">•</span>
              <span className="text-white/90 text-[11px]">{particle.language}</span>
            </div>
            <p className="text-[10px] text-white/60 mt-0.5 font-medium">
              &quot;{particle.meaning}&quot;
            </p>
            <div className="flex items-center gap-1 text-[9px] text-amber-300/80 mt-1">
              <Sparkles className="w-2.5 h-2.5" />
              <span>Click to pronounce</span>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}
