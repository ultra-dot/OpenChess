import React, { useEffect, useState } from 'react';
import { Check, Cloud, KeyRound, LogIn, Mail, X } from 'lucide-react';
import type { AppLanguage } from '../types/chess';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { logger } from '../lib/logger';
import { OpenChessLogo } from './OpenChessLogo';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'signin' | 'recovery';
  onClose: () => void;
  language?: AppLanguage;
}

type AuthTab = 'signin' | 'signup' | 'forgot' | 'recovery';

function sanitizeAuthError(rawMessage: string | undefined, isEn: boolean): string {
  const msg = (rawMessage || '').toLowerCase();
  if (msg.includes('invalid login') || msg.includes('invalid credentials')) {
    return isEn ? 'Incorrect email or password.' : 'Email atau password salah.';
  }
  if (msg.includes('email not confirmed')) {
    return isEn
      ? 'Please confirm your email address before signing in.'
      : 'Konfirmasi email kamu terlebih dahulu sebelum masuk.';
  }
  if (msg.includes('already registered') || msg.includes('already exists')) {
    return isEn
      ? 'An account with this email already exists. Try signing in.'
      : 'Akun dengan email ini sudah terdaftar. Silakan masuk.';
  }
  if (msg.includes('rate limit') || msg.includes('too many')) {
    return isEn
      ? 'Too many attempts. Please wait a moment and try again.'
      : 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  if (msg.includes('same password') || msg.includes('different from the old')) {
    return isEn
      ? 'New password must be different from your current password.'
      : 'Password baru harus berbeda dari password sebelumnya.';
  }
  if (msg.includes('password')) {
    return isEn
      ? 'Password must be at least 6 characters long.'
      : 'Password minimal harus 6 karakter.';
  }
  return isEn
    ? 'Unable to complete authentication right now. Please try again.'
    : 'Tidak dapat memproses autentikasi saat ini. Silakan coba lagi.';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  initialMode = 'signin',
  onClose,
  language = 'en',
}) => {
  const isEn = language === 'en';
  const t = (id: string, en: string) => (isEn ? en : id);

  const [tab, setTab] = useState<AuthTab>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTab(initialMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setPassword('');
    setConfirmPassword('');
    if (!isSupabaseConfigured) {
      logger.debug('Auth', 'Cloud auth is disabled because environment variables are not set.');
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, initialMode, onClose]);

  if (!open) return null;

  const getCleanRedirectUrl = () => {
    try {
      return `${window.location.origin}${window.location.pathname}`;
    } catch {
      return window.location.origin;
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setErrorMsg(null);
    setInfoMsg(null);

    if (tab === 'forgot') {
      const cleanEmail = email.trim();
      if (!cleanEmail) {
        setErrorMsg(t('Masukkan alamat email kamu.', 'Enter your email address.'));
        return;
      }
      setLoading(true);
      try {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: getCleanRedirectUrl(),
        });
        if (error) {
          logger.warn('Auth', 'Password reset request failed', { code: error.code });
          setErrorMsg(sanitizeAuthError(error.message, isEn));
        } else {
          setInfoMsg(
            t(
              'Link reset password sudah dikirim ke email kamu.',
              'A password reset link has been sent to your email.'
            )
          );
        }
      } catch (err) {
        logger.error('Auth', 'Unexpected password reset error', err);
        setErrorMsg(sanitizeAuthError(undefined, isEn));
      } finally {
        setLoading(false);
      }
      return;
    }

    if (tab === 'recovery') {
      if (password.length < 6) {
        setErrorMsg(t('Password minimal 6 karakter.', 'Password must be at least 6 characters.'));
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg(t('Konfirmasi password tidak cocok.', 'Passwords do not match.'));
        return;
      }
      setLoading(true);
      try {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) {
          logger.warn('Auth', 'Password update failed', { code: error.code });
          setErrorMsg(sanitizeAuthError(error.message, isEn));
        } else {
          setInfoMsg(t('Password berhasil diperbarui!', 'Password updated successfully!'));
          window.setTimeout(() => onClose(), 1100);
        }
      } catch (err) {
        logger.error('Auth', 'Unexpected password update error', err);
        setErrorMsg(sanitizeAuthError(undefined, isEn));
      } finally {
        setLoading(false);
      }
      return;
    }

    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 6) {
      setErrorMsg(
        t(
          'Masukkan email yang valid dan password minimal 6 karakter.',
          'Enter a valid email and a password of at least 6 characters.'
        )
      );
      return;
    }

    setLoading(true);
    try {
      if (tab === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          logger.warn('Auth', 'Sign-in failed', { code: error.code });
          setErrorMsg(sanitizeAuthError(error.message, isEn));
        } else {
          onClose();
        }
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: getCleanRedirectUrl(),
          },
        });
        if (error) {
          logger.warn('Auth', 'Sign-up failed', { code: error.code });
          setErrorMsg(sanitizeAuthError(error.message, isEn));
        } else if (data.session) {
          onClose();
        } else {
          setInfoMsg(
            t(
              'Akun dibuat! Cek kotak masuk email kamu untuk konfirmasi pendaftaran.',
              'Account created! Check your email inbox to confirm your registration.'
            )
          );
        }
      }
    } catch (err) {
      logger.error('Auth', 'Unexpected authentication error', err);
      setErrorMsg(sanitizeAuthError(undefined, isEn));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    if (!supabase) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: getCleanRedirectUrl() },
      });
      if (error) {
        logger.warn('Auth', 'OAuth redirect failed', { code: error.code });
        setErrorMsg(sanitizeAuthError(error.message, isEn));
        setLoading(false);
      }
    } catch (err) {
      logger.error('Auth', 'Unexpected OAuth error', err);
      setErrorMsg(sanitizeAuthError(undefined, isEn));
      setLoading(false);
    }
  };

  const modalTitle =
    tab === 'recovery'
      ? t('Atur Password Baru', 'Set New Password')
      : tab === 'forgot'
      ? t('Reset Password', 'Reset Password')
      : tab === 'signup'
      ? t('Buat Akun OpenChess', 'Create OpenChess Account')
      : t('Masuk ke OpenChess', 'Sign in to OpenChess');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-[#141417] border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <OpenChessLogo className="w-6 h-6 shrink-0" />
            <h2 className="font-nunito text-lg font-extrabold text-white">{modalTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            aria-label={t('Tutup', 'Close')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {(tab === 'signin' || tab === 'signup') && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#101013] border border-zinc-800/80 text-xs text-zinc-400 leading-relaxed">
            <Cloud className="w-4 h-4 text-[#81b64c] shrink-0 mt-0.5" />
            <span>
              {t(
                'Progres latihan, streak, bab buku, dan course kustom lokalmu akan otomatis digabungkan dan sinkron di semua perangkat.',
                'Your local training progress, streak, book chapters, and custom courses will automatically merge and sync across devices.'
              )}
            </span>
          </div>
        )}

        {!isSupabaseConfigured ? (
          <div className="rounded-xl bg-[#101013] border border-zinc-800 p-4 space-y-3 text-xs text-zinc-300">
            <p className="font-nunito font-extrabold text-sm text-white">
              {t('Sinkronisasi cloud sedang tidak tersedia', 'Cloud sign-in is currently unavailable')}
            </p>
            <p className="text-zinc-400 leading-relaxed">
              {t(
                'Kamu tetap bisa memakai seluruh fitur OpenChess tanpa akun — semua progres latihan tersimpan aman di perangkat ini.',
                'You can still use all OpenChess features without an account — your training progress is safely saved on this device.'
              )}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="cr-soft-btn w-full h-9 rounded-xl font-nunito font-bold text-xs"
            >
              {t('Lanjut sebagai Tamu', 'Continue as Guest')}
            </button>
          </div>
        ) : tab === 'recovery' ? (
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                {t('Password Baru', 'New Password')}
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0e0e11] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                {t('Konfirmasi Password', 'Confirm Password')}
              </label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-10 px-3 rounded-xl bg-[#0e0e11] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
              />
            </div>

            {errorMsg && <p className="text-xs text-red-400 font-medium">{errorMsg}</p>}
            {infoMsg && (
              <p className="text-xs text-emerald-400 font-medium flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-sm transition disabled:opacity-50"
            >
              {loading ? t('Menyimpan...', 'Saving...') : t('Simpan Password', 'Save Password')}
            </button>
          </form>
        ) : tab === 'forgot' ? (
          <form onSubmit={handleEmailAuth} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0e0e11] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs text-red-400 font-medium">{errorMsg}</p>}
            {infoMsg && (
              <p className="text-xs text-emerald-400 font-medium flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-sm transition disabled:opacity-50"
            >
              {loading
                ? t('Mengirim...', 'Sending...')
                : t('Kirim Link Reset', 'Send Reset Link')}
            </button>

            <button
              type="button"
              onClick={() => {
                setTab('signin');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className="w-full text-xs text-zinc-400 hover:text-white transition py-1"
            >
              {t('← Kembali ke Masuk', '← Back to Sign In')}
            </button>
          </form>
        ) : (
          <>
            {/* Sign In / Sign Up Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#0e0e11] border border-zinc-800/80">
              <button
                type="button"
                onClick={() => {
                  setTab('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`h-8 rounded-lg font-nunito font-bold text-xs transition ${
                  tab === 'signin' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t('Masuk', 'Sign In')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`h-8 rounded-lg font-nunito font-bold text-xs transition ${
                  tab === 'signup' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {t('Daftar', 'Sign Up')}
              </button>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleAuth}
              className="cr-soft-btn w-full h-10 rounded-xl font-nunito font-bold text-xs flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4 text-zinc-300" />
              {t('Lanjut dengan Google', 'Continue with Google')}
            </button>

            <div className="flex items-center gap-3 text-[11px] text-zinc-500">
              <div className="flex-1 h-px bg-zinc-800" />
              <span>{t('atau dengan email', 'or with email')}</span>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#0e0e11] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Password
                  </label>
                  {tab === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab('forgot');
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className="text-[11px] text-zinc-400 hover:text-white transition"
                    >
                      {t('Lupa password?', 'Forgot password?')}
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={tab === 'signin' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-10 px-3 rounded-xl bg-[#0e0e11] border border-zinc-800 text-sm text-white placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
                />
              </div>

              {errorMsg && <p className="text-xs text-red-400 font-medium">{errorMsg}</p>}
              {infoMsg && (
                <p className="text-xs text-emerald-400 font-medium flex items-start gap-1.5">
                  <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{infoMsg}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-xl bg-[#81b64c] hover:bg-[#73a443] text-zinc-950 font-nunito font-black text-sm transition disabled:opacity-50"
              >
                {loading
                  ? t('Memproses...', 'Please wait...')
                  : tab === 'signin'
                  ? t('Masuk', 'Sign In')
                  : t('Buat Akun', 'Create Account')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
