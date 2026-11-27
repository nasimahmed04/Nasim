import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Eye,
  EyeOff,
  AlertTriangle,
  ArrowLeft,
  ShieldCheck,
  UserCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { Language } from '../types/travel';

interface PortalLoginModalProps {
  isOpen: boolean;
  initialMode?: 'admin' | 'member';
  onClose: () => void;
  onLogin: (mode: 'admin' | 'member', identifier: string, pin: string) => Promise<void>;
  lang: Language;
}

const normalizeDigits = (val: string): string =>
  val.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

export const PortalLoginModal: React.FC<PortalLoginModalProps> = ({
  isOpen,
  initialMode = 'member',
  onClose,
  onLogin,
  lang,
}) => {
  const isBn = lang === 'bn';
  const [mode, setMode] = useState<'admin' | 'member'>(initialMode);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const idInputRef = useRef<HTMLInputElement>(null);
  const passInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setIdentifier('');
    setPassword('');
    setShowPassword(false);
    setErrorMsg(null);
    const timer = window.setTimeout(() => {
      idInputRef.current?.focus();
    }, 50);
    return () => window.clearTimeout(timer);
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const cleanPassLength = password.trim().length;
  const isPasswordValid = cleanPassLength >= 4;

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeDigits(e.target.value).slice(0, 30);
    setPassword(normalized);
    if (errorMsg) setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    const cleanPass = normalizeDigits(password).trim();

    if (!cleanId) {
      setErrorMsg(
        isBn
          ? 'অনুগ্রহ করে সঠিক Username / ID লিখুন।'
          : 'Please enter your Username / ID.'
      );
      idInputRef.current?.focus();
      return;
    }

    if (!cleanPass || cleanPass.length < 4) {
      setErrorMsg(
        isBn
          ? 'অনুগ্রহ করে কমপক্ষে ৪ অক্ষরের পাসওয়ার্ড / পিন লিখুন।'
          : 'Please enter at least a 4-character Password / PIN.'
      );
      passInputRef.current?.focus();
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);
    try {
      await onLogin(mode, cleanId, cleanPass);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : isBn
            ? 'ভুল আইডি অথবা পাসওয়ার্ড! অনুগ্রহ করে আবার চেষ্টা করুন।'
            : 'Invalid ID or password.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={isBn ? 'টোটো পোর্টাল লগইন' : 'Toto Portal Login'}
    >
      {/* Outer Animated Login Box */}
      <div
        className="relative w-full max-w-[350px] pt-9 pb-7 px-6 sm:px-7 border-[5px] border-[#34333d] rounded-[24px] bg-[#302f39] shadow-[0_18px_40px_rgba(0,0,0,0.45)] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Two Moving Neon Border Dashes */}
        <svg
          className="pointer-events-none absolute -inset-[5px] w-[calc(100%+10px)] h-[calc(100%+10px)] overflow-visible"
          viewBox="0 0 340 470"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Red Moving Dash */}
          <path
            d="M28 3 H312 Q337 3 337 28 V442 Q337 467 312 467 H28 Q3 467 3 442 V28 Q3 3 28 3"
            fill="none"
            stroke="#ff285b"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="340 1256"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="0"
              to="-1596"
              dur="12s"
              repeatCount="indefinite"
            />
          </path>

          {/* Cyan Moving Dash */}
          <path
            d="M28 3 H312 Q337 3 337 28 V442 Q337 467 312 467 H28 Q3 467 3 442 V28 Q3 3 28 3"
            fill="none"
            stroke="#38eaff"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray="340 1256"
          >
            <animate
              attributeName="stroke-dashoffset"
              from="-798"
              to="-2394"
              dur="12s"
              repeatCount="indefinite"
            />
          </path>
        </svg>

        {/* Login Inner Card */}
        <div className="relative bg-[#24232d] border-2 border-[#111118] rounded-[14px] px-5 pt-4 pb-7 shadow-[inset_0_0_12px_rgba(0,0,0,0.55)]">
          {/* Top Modal Navigation Bar (Back + Close) */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#302f39] hover:bg-[#3b3a47] text-[#d6d4e4] hover:text-white text-[11px] font-bold border border-white/10 transition-colors cursor-pointer"
              aria-label={isBn ? 'ব্যাক' : 'Back'}
            >
              <ArrowLeft className="w-3 h-3" />
              <span>{isBn ? 'ব্যাক' : 'Back'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-[#302f39] hover:bg-[#ff285b] text-[#d6d4e4] hover:text-white flex items-center justify-center border border-white/10 transition-colors cursor-pointer"
              aria-label={isBn ? 'বন্ধ করুন' : 'Close'}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Heading */}
          <h2 className="text-[#f5f4fa] text-center text-[24px] font-bold tracking-[5px] mb-2 select-none">
            <span className="text-[#f04483]">⇥</span> LOGIN{' '}
            <span className="text-[#f04483]">♥</span>
          </h2>

          <p className="text-center text-[11px] text-[#aaaaaa] mb-4">
            {mode === 'admin'
              ? isBn
                ? 'অ্যাডমিন প্যানেল প্রবেশ'
                : 'Admin Panel Access'
              : isBn
                ? 'মেম্বার / কর্মী পোর্টাল প্রবেশ'
                : 'Member / Staff Access'}
          </p>

          {/* Compact Role Switcher */}
          <div className="grid grid-cols-2 gap-1.5 bg-[#1a1922] border border-[#111118] rounded-full p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('member');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                mode === 'member'
                  ? 'bg-[#f04483] text-white shadow-xs'
                  : 'text-[#aaaaaa] hover:text-white'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{isBn ? 'মেম্বার / কর্মী' : 'Member'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('admin');
                setErrorMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                mode === 'admin'
                  ? 'bg-[#83e8f2] text-[#14212a] shadow-xs'
                  : 'text-[#aaaaaa] hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{isBn ? 'অ্যাডমিন' : 'Admin'}</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {/* Username / ID Input */}
            <input
              ref={idInputRef}
              type="text"
              id="toto-login-username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder={
                mode === 'admin'
                  ? isBn
                    ? 'Admin ID লিখুন'
                    : 'Admin ID'
                  : isBn
                    ? 'Username / ID (যেমন: MEM-01)'
                    : 'Username / ID'
              }
              autoComplete="username"
              className="w-full h-[44px] border-2 border-[#eeeeee] rounded-[28px] bg-transparent text-white px-5 mb-[18px] outline-none text-[14px] placeholder-[#aaaaaa] transition-all duration-200 focus:border-[#32e879] focus:text-[#65f5a0] focus:shadow-[0_0_8px_rgba(50,232,121,0.44)]"
            />

            {/* Password / PIN Input */}
            <div className="relative mb-[18px]">
              <input
                ref={passInputRef}
                type={showPassword ? 'text' : 'password'}
                id="toto-login-password"
                value={password}
                onChange={handlePasswordChange}
                placeholder={isBn ? 'Password / PIN' : 'Password / PIN'}
                inputMode="numeric"
                maxLength={30}
                autoComplete="current-password"
                className={`w-full h-[44px] border-2 rounded-[28px] bg-transparent pl-5 pr-11 outline-none text-[14px] font-mono-numbers placeholder-[#aaaaaa] transition-all duration-200 ${
                  isPasswordValid
                    ? 'border-[#32e879] text-[#65f5a0] shadow-[0_0_8px_rgba(50,232,121,0.44)]'
                    : 'border-[#eeeeee] text-white focus:border-[#ffb6d2] focus:text-[#ffd2e3] focus:shadow-[0_0_8px_rgba(255,182,210,0.5)]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className={`absolute right-3.5 top-1/2 -translate-y-1/2 p-1 transition-colors cursor-pointer ${
                  isPasswordValid
                    ? 'text-[#65f5a0] hover:text-white'
                    : 'text-[#aaaaaa] hover:text-[#ffb6d2]'
                }`}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Sign In Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[45px] border-none rounded-[28px] bg-[#83e8f2] hover:bg-[#65dce9] active:scale-[0.99] text-[#14212a] text-[16px] font-bold mt-[3px] cursor-pointer transition-all disabled:opacity-65 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 shadow-[0_4px_14px_rgba(131,232,242,0.22)]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{isBn ? 'যাচাই হচ্ছে...' : 'Signing in...'}</span>
                </>
              ) : (
                <span>{isBn ? 'Sign in' : 'Sign in'}</span>
              )}
            </button>

            {/* Status / Validation Feedback */}
            <div className="text-[12px] text-center mt-3 min-h-[18px] flex items-center justify-center gap-1.5">
              {errorMsg ? (
                <span className="text-[#ff6b93] font-semibold inline-flex items-center gap-1 leading-snug">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </span>
              ) : cleanPassLength === 0 ? (
                <span className="text-[#aaaaaa]">
                  {isBn ? '৪ সংখ্যার Password লিখুন' : 'Enter Password / PIN'}
                </span>
              ) : !isPasswordValid ? (
                <span className="text-[#ffb6d2]">
                  {isBn
                    ? `কমপক্ষে ৪টি সংখ্যা লিখুন (${cleanPassLength}/4)`
                    : `Minimum 4 digits/chars (${cleanPassLength}/4)`}
                </span>
              ) : (
                <span className="text-[#65f5a0] font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {isBn ? 'পাসওয়ার্ড প্রস্তুত ✓' : 'Password ready ✓'}
                  </span>
                </span>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
