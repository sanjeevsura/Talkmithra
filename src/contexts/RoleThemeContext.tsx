'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from './AuthContext';
import { Sparkles, GraduationCap, BookOpen, ShieldCheck } from 'lucide-react';

export type RoleAura = 'learner' | 'teacher' | 'admin' | 'neutral';

interface RoleThemeContextType {
  roleAura: RoleAura;
  setManualAura?: (aura: RoleAura) => void;
  brandPrimary: string;
  brandSecondary: string;
  badgeLabel: string;
}

const RoleThemeContext = createContext<RoleThemeContextType>({
  roleAura: 'neutral',
  brandPrimary: '#D95D39',
  brandSecondary: '#E8A838',
  badgeLabel: 'TalkMithra Platform',
});

function RoleThemeInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { profile } = useAuth();
  const [roleAura, setRoleAura] = useState<RoleAura>('neutral');

  useEffect(() => {
    if (!pathname) return;
    if (pathname.includes('/dashboard/teacher')) {
      setRoleAura('teacher');
    } else if (pathname.includes('/dashboard/learner')) {
      setRoleAura('learner');
    } else if (pathname.includes('/admin-vault')) {
      setRoleAura('admin');
    } else if (profile?.role === 'teacher') {
      setRoleAura('teacher');
    } else if (profile?.role === 'learner') {
      setRoleAura('learner');
    } else {
      setRoleAura('neutral');
    }
  }, [pathname, profile?.role]);

  // Dynamic Aura Theme Tokens
  const themeValues = {
    learner: {
      brandPrimary: '#D95D39',     // Terracotta Coral
      brandSecondary: '#E8A838',   // Marigold Amber
      badgeLabel: 'Learner Mode',
    },
    teacher: {
      brandPrimary: '#1E3A5F',     // Deep Peacock Indigo
      brandSecondary: '#2A6F68',   // Sage Teal
      badgeLabel: 'Teacher Mode',
    },
    admin: {
      brandPrimary: '#F59E0B',     // Amber
      brandSecondary: '#1E3A5F',   // Peacock
      badgeLabel: 'Admin Vault',
    },
    neutral: {
      brandPrimary: '#D95D39',
      brandSecondary: '#E8A838',
      badgeLabel: 'TalkMithra',
    },
  }[roleAura];

  return (
    <RoleThemeContext.Provider
      value={{
        roleAura,
        ...themeValues,
      }}
    >
      <div
        data-role-aura={roleAura}
        className={`min-h-screen transition-colors duration-500 ${
          roleAura === 'teacher'
            ? 'bg-[#F4F2EE] text-[#1C1917]'
            : roleAura === 'admin'
            ? 'bg-[#112338] text-white'
            : 'bg-[#FAF8F5] text-[#1C1917]'
        }`}
      >
        {children}
      </div>
    </RoleThemeContext.Provider>
  );
}

export function RoleThemeProvider({ children }: { children: ReactNode }) {
  return (
    <React.Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] text-[#1C1917]">{children}</div>}>
      <RoleThemeInner>{children}</RoleThemeInner>
    </React.Suspense>
  );
}

export function useRoleTheme() {
  return useContext(RoleThemeContext);
}

export function RoleAuraBadge() {
  const { roleAura, badgeLabel } = useRoleTheme();

  if (roleAura === 'neutral') return null;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all shadow-sm ${
        roleAura === 'learner'
          ? 'bg-[#D95D39]/15 text-[#D95D39] border border-[#D95D39]/30'
          : roleAura === 'teacher'
          ? 'bg-[#1E3A5F]/15 text-[#1E3A5F] border border-[#1E3A5F]/30'
          : 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
      }`}
    >
      {roleAura === 'learner' ? (
        <BookOpen className="w-3.5 h-3.5" />
      ) : roleAura === 'teacher' ? (
        <GraduationCap className="w-3.5 h-3.5" />
      ) : (
        <ShieldCheck className="w-3.5 h-3.5" />
      )}
      <span>{badgeLabel}</span>
    </div>
  );
}
