'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, Mail, AlertTriangle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ProfileService } from '@/services/profile.service';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const { t } = useLanguage();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // If already an authorized admin, route to vault
  useEffect(() => {
    if (user && profile?.role === 'admin') {
      router.push('/admin-vault');
    }
  }, [user, profile, router]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setIsLoading(false);
        return;
      }

      if (data.user) {
        // Query true role from profiles table
        const userProfile = await ProfileService.getProfile(supabase, data.user.id);

        if (userProfile?.role !== 'admin') {
          // Zero trust: User is authenticated but NOT an admin
          await supabase.auth.signOut();
          setErrorMessage(
            t(
              'admin.notAdminError',
              'Access Denied: Your account does not have administrator privileges.'
            )
          );
          setIsLoading(false);
          return;
        }

        await refreshProfile();
        router.push('/admin-vault');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Administrative authentication failed.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#112338] text-white flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Background Security Grid Effect */}
      <div className="absolute inset-0 bg-[radial-gradient(#1E3A5F_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Emblem */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#1E3A5F] border border-[#2E4E77] flex items-center justify-center text-amber-400 shadow-lg mb-4">
            <ShieldCheck className="w-8 h-8 stroke-[2.2]" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            {t('admin.title', 'TalkMithra Security Vault')}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {t('admin.subtitle', 'Database-Enforced Administrative Governance')}
          </p>
        </div>

        {/* Security Warning Card */}
        <div className="mb-6 p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-300 text-xs">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            {t('admin.securityNotice', 'Restricted Area. Authorized TalkMithra personnel only.')}
          </span>
        </div>

        {/* Form Card */}
        <div className="bg-[#182C46] p-8 rounded-3xl border border-[#26446B] shadow-2xl">
          {errorMessage && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </motion.div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('admin.adminEmailPlaceholder', 'admin@talkmithra.com')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#0F1E31] border border-[#26446B] text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-[#0F1E31] border border-[#26446B] text-white text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 py-3 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm shadow-md hover:from-amber-400 hover:to-amber-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isLoading ? 'Verifying Credentials...' : t('admin.adminLogin', 'Admin Sign In')}</span>
              {!isLoading && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#26446B] text-center">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-slate-200 transition-colors"
            >
              Return to Public Platform
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
