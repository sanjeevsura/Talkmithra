'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE, LanguageConfig, getLanguageConfig } from '@/config/languages';
import enMessages from '../../messages/en.json';
import teMessages from '../../messages/te.json';
import hiMessages from '../../messages/hi.json';
import taMessages from '../../messages/ta.json';
import knMessages from '../../messages/kn.json';

type Dictionary = Record<string, any>;

const DICTIONARIES: Record<string, Dictionary> = {
  en: enMessages,
  te: teMessages,
  hi: hiMessages,
  ta: taMessages,
  kn: knMessages,
};

interface LanguageContextType {
  language: string;
  setLanguage: (langCode: string) => void;
  currentConfig: LanguageConfig;
  getLanguageConfig: (code: string) => LanguageConfig;
  t: (path: string, fallback?: string) => string;
  isLoaded: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<string>(DEFAULT_LANGUAGE);
  const [isLoaded, setIsLoaded] = useState(false);

  // Initialize from localStorage or cookie on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('talkmithra_lang');
      if (stored && SUPPORTED_LANGUAGES.some((l) => l.code === stored)) {
        setLanguageState(stored);
      } else {
        // Check document.cookie for NEXT_LOCALE
        const match = document.cookie.match(/NEXT_LOCALE=([^;]+)/);
        if (match && match[1] && SUPPORTED_LANGUAGES.some((l) => l.code === match[1])) {
          setLanguageState(match[1]);
        }
      }
    } catch {
      // LocalStorage not available or restricted
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const setLanguage = useCallback((langCode: string) => {
    if (!SUPPORTED_LANGUAGES.some((l) => l.code === langCode)) return;
    setLanguageState(langCode);

    try {
      localStorage.setItem('talkmithra_lang', langCode);
      // Set cookie for 1 year
      document.cookie = `NEXT_LOCALE=${langCode};path=/;max-age=31536000;SameSite=Lax`;
    } catch (e) {
      console.warn('Could not persist language preference:', e);
    }
  }, []);

  const t = useCallback(
    (path: string, fallback?: string): string => {
      const keys = path.split('.');
      const dict = DICTIONARIES[language] || DICTIONARIES[DEFAULT_LANGUAGE];
      const enDict = DICTIONARIES[DEFAULT_LANGUAGE];

      let value: any = dict;
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = value[k];
        } else {
          value = undefined;
          break;
        }
      }

      // If translation missing in current language, fallback to English
      if (value === undefined || value === null) {
        let fallbackVal: any = enDict;
        for (const k of keys) {
          if (fallbackVal && typeof fallbackVal === 'object' && k in fallbackVal) {
            fallbackVal = fallbackVal[k];
          } else {
            fallbackVal = undefined;
            break;
          }
        }
        return typeof fallbackVal === 'string' ? fallbackVal : fallback || path;
      }

      return typeof value === 'string' ? value : fallback || path;
    },
    [language]
  );

  const currentConfig = getLanguageConfig(language);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, currentConfig, getLanguageConfig, t, isLoaded }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
