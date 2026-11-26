'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquareText,
  Mail,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  BookOpen,
  GraduationCap,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { ProfileService } from '@/services/profile.service';
import { UserRole } from '@/types/database.types';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t, language } = useLanguage();
  const { user, profile, refreshProfile } = useAuth();
  const supabase = createClient();

  // Mode: signup or login
  const initialMode = searchParams.get('mode') === 'login' ? 'login' : 'signup';
  const initialRole = (searchParams.get('role') as UserRole) || 'learner';

  const [mode, setMode] = useState<'signup' | 'login'>(initialMode);
  const [role, setRole] = useState<'learner' | 'teacher'>(
    initialRole === 'teacher' ? 'teacher' : 'learner'
  );

  // Form inputs
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);

  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');

  // Password strength calculation
  const passwordStrength = React.useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 6) score += 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  // If already logged in, route to appropriate dashboard
  useEffect(() => {
    if (user && profile) {
      const destination = ProfileService.getRoleRoute(profile.role);
      router.push(destination);
    }
  }, [user, profile, router]);

  // Handle Form Submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setErrorMessage('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMessage(t('auth.passwordTooShort', 'Password must be at least 6 characters.'));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMessage(t('auth.passwordMismatch', 'Passwords do not match.'));
        return;
      }
      if (!termsAccepted) {
        setErrorMessage('Please accept the Terms of Service & Privacy Policy to proceed.');
        return;
      }

      setIsLoading(true);
      try {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
              ui_language: language,
              intended_role: role, // Whitelisted by DB trigger to 'learner' or 'teacher'
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          setIsLoading(false);
          return;
        }

        setSuccessMessage(t('auth.authSuccess', 'Account created successfully! Redirecting...'));

        if (data.user) {
          // Poll briefly for profile trigger
          setTimeout(async () => {
            await refreshProfile();
            const destination = ProfileService.getRoleRoute(role);
            router.push(destination);
          }, 1200);
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Registration failed. Please try again.');
        setIsLoading(false);
      }
    } else {
      // Login Flow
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

        setSuccessMessage(t('auth.loginSuccess', 'Logged in successfully! Redirecting...'));

        if (data.user) {
          // Fetch true role from profiles table
          const userProfile = await ProfileService.getProfile(supabase, data.user.id);
          const destination = ProfileService.getRoleRoute(userProfile?.role);
          await refreshProfile();
          router.push(destination);
        }
      } catch (err: any) {
        setErrorMessage(err?.message || 'Login failed. Please check your credentials.');
        setIsLoading(false);
      }
    }
  };

  // Handle Forgot Password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim(), {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        setSuccessMessage('Password reset link sent to your email.');
        setShowForgotPassword(false);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Could not send reset link.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Brand Header */}
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#D95D39] to-[#E8A838] p-[1.5px] flex items-center justify-center">
              <div className="w-full h-full bg-[#FAF8F5] rounded-[13px] flex items-center justify-center text-[#D95D39]">
                <MessageSquareText className="w-5 h-5 stroke-[2.2]" />
              </div>
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#1C1917]">
              Talk<span className="text-[#D95D39]">Mithra</span>
            </span>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-[#57534E] hover:text-[#1C1917] transition-colors"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Main Split Screen Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[#E6DFD5] bg-white shadow-warm-lg overflow-hidden">
          {/* Left Side: Cultural Storytelling & Value Props */}
          <div className="lg:col-span-5 bg-[#F3EFEA] p-8 sm:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E6DFD5] relative overflow-hidden">
            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E8A838]/20 text-[#D95D39] border border-[#E8A838]/30 text-xs font-bold uppercase tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5" />
                Spoken & Listening First
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1C1917] tracking-tight leading-snug">
                {t('auth.welcome', 'Welcome to TalkMithra')}
              </h2>

              <p className="mt-3 text-sm text-[#57534E] leading-relaxed">
                {t(
                  'auth.subtitle',
                  'Connect with verified speakers to practice real-world conversation without the anxiety of script memorization.'
                )}
              </p>

              {/* Quote / Testimonial Card */}
              <div className="mt-8 p-5 rounded-2xl bg-[#FAF8F5] border border-[#E6DFD5] shadow-warm-sm">
                <p className="text-xs italic text-[#1C1917] leading-relaxed">
                  &quot;I learned to speak conversational Telugu in 4 weeks for my wedding. I never memorized a single letter of the script — we just spoke using phonetic English and voice calls!&quot;
                </p>
                <div className="mt-3 flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#D95D39] text-white flex items-center justify-center font-bold text-xs">
                    P
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#1C1917]">Pooja M.</p>
                    <p className="text-[10px] text-[#57534E]">Learner • Bangalore</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom trust badges */}
            <div className="mt-8 pt-6 border-t border-[#E6DFD5] relative z-10 flex items-center gap-6 text-xs text-[#57534E]">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Verified Speakers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MessageSquareText className="w-4 h-4 text-[#D95D39]" />
                <span>100% Spoken Focus</span>
              </div>
            </div>
          </div>

          {/* Right Side: Interactive Auth Form Card */}
          <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center bg-[#FAF8F5]">
            {/* Mode Switcher Tabs */}
            <div className="flex rounded-2xl bg-[#F3EFEA] p-1.5 border border-[#E6DFD5] mb-8">
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-white text-[#D95D39] shadow-warm-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {t('auth.tabSignUp', 'Sign Up')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#D95D39] shadow-warm-sm'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {t('auth.tabLogin', 'Log In')}
              </button>
            </div>

            {/* Error & Success Toasts */}
            {errorMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </motion.div>
            )}

            {successMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </motion.div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Cards on Sign Up */}
              {mode === 'signup' && (
                <div className="space-y-2 mb-4">
                  <label className="text-xs font-bold text-[#1C1917] block">
                    {t('auth.iWantTo', 'I am joining to...')}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {/* Learner Card */}
                    <button
                      type="button"
                      onClick={() => setRole('learner')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                        role === 'learner'
                          ? 'bg-[#D95D39]/10 border-[#D95D39] ring-2 ring-[#D95D39]/20'
                          : 'bg-white border-[#E6DFD5] hover:border-[#D95D39]/40'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          role === 'learner'
                            ? 'bg-[#D95D39] text-white'
                            : 'bg-[#F3EFEA] text-[#57534E]'
                        }`}
                      >
                        <BookOpen className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1C1917]">
                          {t('auth.learn', 'Learn a Language')}
                        </p>
                        <p className="text-[10px] text-[#57534E]">
                          Practice real conversations
                        </p>
                      </div>
                    </button>

                    {/* Teacher Card */}
                    <button
                      type="button"
                      onClick={() => setRole('teacher')}
                      className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex items-center gap-3 ${
                        role === 'teacher'
                          ? 'bg-[#1E3A5F]/10 border-[#1E3A5F] ring-2 ring-[#1E3A5F]/20'
                          : 'bg-white border-[#E6DFD5] hover:border-[#1E3A5F]/40'
                      }`}
                    >
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          role === 'teacher'
                            ? 'bg-[#1E3A5F] text-white'
                            : 'bg-[#F3EFEA] text-[#57534E]'
                        }`}
                      >
                        <GraduationCap className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#1C1917]">
                          {t('auth.teach', 'Teach & Help Others')}
                        </p>
                        <p className="text-[10px] text-[#57534E]">
                          Guide learners in your mother tongue
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* Full Name (Sign Up only) */}
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                    {t('auth.fullName', 'Full Name')}
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={t('auth.fullNamePlaceholder', 'Enter your full name')}
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-[#1C1917] text-sm focus:outline-none focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/20"
                    />
                  </div>
                </div>
              )}

              {/* Email */}
              <div>
                <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                  {t('auth.email', 'Email Address')}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t('auth.emailPlaceholder', 'name@example.com')}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-[#1C1917] text-sm focus:outline-none focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/20"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#1C1917]">
                    {t('auth.password', 'Password')}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword(true)}
                      className="text-xs text-[#D95D39] hover:underline"
                    >
                      {t('auth.forgotPassword', 'Forgot Password?')}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('auth.passwordPlaceholder', 'Minimum 6 characters')}
                    className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-[#1C1917] text-sm focus:outline-none focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password strength bar on signup */}
                {mode === 'signup' && password.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5">
                    <div className="flex-1 h-1.5 rounded-full bg-[#E6DFD5] overflow-hidden flex">
                      <div
                        className={`h-full transition-all duration-300 ${
                          passwordStrength <= 1
                            ? 'w-1/4 bg-rose-500'
                            : passwordStrength === 2
                            ? 'w-2/4 bg-amber-500'
                            : passwordStrength === 3
                            ? 'w-3/4 bg-emerald-500'
                            : 'w-full bg-emerald-600'
                        }`}
                      />
                    </div>
                    <span className="text-[10px] text-[#57534E]">
                      {passwordStrength <= 1
                        ? 'Weak'
                        : passwordStrength === 2
                        ? 'Fair'
                        : passwordStrength === 3
                        ? 'Good'
                        : 'Strong'}
                    </span>
                  </div>
                )}
              </div>

              {/* Confirm Password (Sign Up only) */}
              {mode === 'signup' && (
                <div>
                  <label className="text-xs font-bold text-[#1C1917] block mb-1.5">
                    {t('auth.confirmPassword', 'Confirm Password')}
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#57534E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t('auth.confirmPasswordPlaceholder', 'Re-enter your password')}
                      className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-[#1C1917] text-sm focus:outline-none focus:border-[#D95D39] focus:ring-2 focus:ring-[#D95D39]/20"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917]"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Terms Checkbox (Sign Up only) */}
              {mode === 'signup' && (
                <div className="flex items-start gap-2.5 pt-1">
                  <input
                    type="checkbox"
                    id="terms"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 w-4 h-4 rounded text-[#D95D39] focus:ring-[#D95D39] border-[#E6DFD5] cursor-pointer"
                  />
                  <label htmlFor="terms" className="text-xs text-[#57534E] leading-normal cursor-pointer">
                    {t('auth.terms', 'I agree to the Terms of Service & Privacy Policy.')}
                  </label>
                </div>
              )}

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full mt-4 py-3.5 px-6 rounded-2xl bg-[#D95D39] text-white font-bold text-sm shadow-warm-md hover:bg-[#C04B29] transition-all disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {isLoading
                    ? t('auth.loading', 'Processing...')
                    : mode === 'signup'
                    ? t('auth.signUp', 'Create Account')
                    : t('auth.login', 'Log In')}
                </span>
                {!isLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Toggle link */}
            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'signup' ? 'login' : 'signup');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                }}
                className="text-xs text-[#57534E] hover:text-[#D95D39] font-medium"
              >
                {mode === 'signup'
                  ? t('auth.switchToLogin', 'Already have an account? Log In')
                  : t('auth.switchToSignUp', 'New to TalkMithra? Create Account')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      <AnimatePresence>
        {showForgotPassword && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForgotPassword(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-md bg-[#FAF8F5] p-6 rounded-3xl border border-[#E6DFD5] shadow-warm-lg z-10"
            >
              <h3 className="text-lg font-bold text-[#1C1917]">
                {t('auth.resetPassword', 'Reset Password')}
              </h3>
              <p className="text-xs text-[#57534E] mt-1">
                Enter your email address and we will send you a password reset link.
              </p>

              <form onSubmit={handleForgotPassword} className="mt-4 space-y-3">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-4 py-2.5 rounded-2xl bg-white border border-[#E6DFD5] text-sm text-[#1C1917] focus:outline-none focus:border-[#D95D39]"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#1C1917]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-4 py-2 rounded-xl bg-[#D95D39] text-white text-xs font-bold hover:bg-[#C04B29]"
                  >
                    Send Reset Link
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center">Loading...</div>}>
      <AuthContent />
    </Suspense>
  );
}
