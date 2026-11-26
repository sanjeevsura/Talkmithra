'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  LogOut,
  Users,
  Award,
  Activity,
  AlertOctagon,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AdminVaultPage() {
  const router = useRouter();
  const { user, profile, isLoading, signOut } = useAuth();
  const { t } = useLanguage();

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push('/admin-vault/login');
      } else if (profile && profile.role !== 'admin') {
        // Not authorized as admin
        router.push('/admin-vault/login');
      }
    }
  }, [user, profile, isLoading, router]);

  if (isLoading || !user || profile?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#112338] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold animate-pulse">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <p className="text-xs text-slate-400">Verifying Zero-Trust Administrative Credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#112338] text-white flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#182C46] border-b border-[#26446B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400/20 text-amber-400 border border-amber-400/40 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-white flex items-center gap-2">
                <span>TalkMithra Security Vault</span>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full font-mono">
                  Superuser
                </span>
              </h1>
              <p className="text-[11px] text-slate-400">Database Role: &apos;admin&apos; (Verified)</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-200">{user.email}</p>
              <p className="text-[10px] text-emerald-400">Session Secure</p>
            </div>

            <button
              onClick={() => signOut()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0F1E31] border border-[#26446B] text-xs font-semibold text-slate-300 hover:text-rose-400 hover:border-rose-400/50 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 rounded-3xl bg-[#182C46] border border-[#26446B] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Total Profiles
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-white">Live DB</p>
            <p className="text-[11px] text-slate-400 mt-1">Learners &amp; Teachers in Supabase</p>
          </div>

          <div className="p-6 rounded-3xl bg-[#182C46] border border-[#26446B] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Pending Approvals
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-amber-400">Queue Ready</p>
            <p className="text-[11px] text-slate-400 mt-1">Teacher verification submissions</p>
          </div>

          <div className="p-6 rounded-3xl bg-[#182C46] border border-[#26446B] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Spoken-Only Track
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-400">100%</p>
            <p className="text-[11px] text-slate-400 mt-1">No-Alphabet transliteration mode</p>
          </div>

          <div className="p-6 rounded-3xl bg-[#182C46] border border-[#26446B] shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                System Status
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-400">Operational</p>
            <p className="text-[11px] text-slate-400 mt-1">RLS &amp; Anti-Spoofing Triggers Active</p>
          </div>
        </div>

        {/* Teacher Verification Queue */}
        <div className="p-6 rounded-3xl bg-[#182C46] border border-[#26446B] shadow-lg">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#26446B]">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-amber-400" />
                Teacher Verification Review Queue
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Review proofs, spoken-only suitability, and approve teaching credentials.
              </p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 border border-amber-400/30">
              Zero-Trust Verification
            </span>
          </div>

          <div className="rounded-2xl border border-[#26446B] bg-[#0F1E31] overflow-hidden">
            <div className="p-4 border-b border-[#26446B] flex items-center justify-between text-xs text-slate-400 font-bold uppercase tracking-wider">
              <span>Candidate</span>
              <span>Target Language</span>
              <span>Spoken Track Ready</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            <div className="p-4 flex items-center justify-between text-xs border-b border-[#26446B]/50 hover:bg-[#182C46]/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold">
                  SR
                </div>
                <div>
                  <p className="font-bold text-white">Suresh Rao</p>
                  <p className="text-[10px] text-slate-400">suresh.rao@example.com</p>
                </div>
              </div>
              <span className="font-semibold text-slate-200">Telugu (తెలుగు)</span>
              <span className="text-emerald-400 font-semibold">Yes (Phonetic friendly)</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px]">
                Pending Review
              </span>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">
                  Approve
                </button>
                <button className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs cursor-pointer">
                  Reject
                </button>
              </div>
            </div>

            <div className="p-4 flex items-center justify-between text-xs hover:bg-[#182C46]/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#1E3A5F] text-white flex items-center justify-center font-bold">
                  AK
                </div>
                <div>
                  <p className="font-bold text-white">Ananya Kumar</p>
                  <p className="text-[10px] text-slate-400">ananya.k@example.com</p>
                </div>
              </div>
              <span className="font-semibold text-slate-200">Tamil (தமிழ்)</span>
              <span className="text-emerald-400 font-semibold">Yes (Phonetic friendly)</span>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[10px]">
                Pending Review
              </span>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs cursor-pointer">
                  Approve
                </button>
                <button className="px-3 py-1.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white font-semibold text-xs cursor-pointer">
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Security Audit Banner */}
        <div className="p-6 rounded-3xl bg-[#0F1E31] border border-[#26446B] flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-3">
            <AlertOctagon className="w-5 h-5 text-amber-400" />
            <span>Anti-spoofing trigger is active on auth.users: Users cannot elevate their own role to &apos;admin&apos;.</span>
          </div>
          <span className="font-mono text-emerald-400">RLS: ENFORCED</span>
        </div>
      </main>
    </div>
  );
}
