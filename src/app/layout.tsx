import type { Metadata } from 'next';
import {
  Plus_Jakarta_Sans,
  Noto_Sans_Telugu,
  Noto_Sans_Devanagari,
  Noto_Sans_Tamil,
  Noto_Sans_Kannada,
} from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { RoleThemeProvider } from '@/contexts/RoleThemeContext';
import { LanguageSwitcher } from '@/components/language/LanguageSwitcher';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ['telugu'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-telugu',
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-devanagari',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-tamil',
  display: 'swap',
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ['kannada'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-noto-kannada',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'TalkMithra | Spoken Indian Language Learning Through Real Conversations',
  description:
    'Learn any Indian language through real conversations with native speakers — no alphabet or script memorization required. Spoken Telugu, Tamil, Hindi, Kannada, and more.',
  keywords: [
    'Indian language learning',
    'spoken Telugu',
    'spoken Tamil',
    'spoken Hindi',
    'spoken Kannada',
    'no alphabet language learning',
    'language conversation partner',
    'TalkMithra',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`h-full ${plusJakarta.variable} ${notoTelugu.variable} ${notoDevanagari.variable} ${notoTamil.variable} ${notoKannada.variable}`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF8F5] text-[#1C1917] antialiased">
        <LanguageProvider>
          <AuthProvider>
            <RoleThemeProvider>
              {/* Global Floating Language Switcher available across all pages */}
              <LanguageSwitcher />
              {children}
            </RoleThemeProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
