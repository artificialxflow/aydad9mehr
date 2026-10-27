'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authPaths } from '@/lib/navigation';
import { requestOtp, verifyOtp } from '@/lib/auth/client';
import { useFinishAuth } from '@/components/auth/useFinishAuth';

const inputClass =
  'w-full bg-background border border-border rounded-2xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-fuchsia-400/70';

const showDevQuickLogin = process.env.NODE_ENV === 'development';

type Step = 'phone' | 'code';

export function AuthLoginForm() {
  const finishAuth = useFinishAuth();
  const { showToast } = useApp();
  const [step, setStep] = useState<Step>('phone');
  const [loginPhone, setLoginPhone] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const phone = loginPhone.trim();
    if (!phone) {
      showToast('شماره موبایل را وارد کنید', 'danger');
      return;
    }
    setLoading(true);
    try {
      await requestOtp(phone);
      showToast('کد تأیید ارسال شد', 'success');
      setStep('code');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ارسال کد', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await verifyOtp(loginPhone.trim(), otpCode.trim(), displayName.trim() || undefined);
      showToast(`خوش آمدید، ${user.name}`, 'success');
      finishAuth(user);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در تأیید کد', 'danger');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'code') {
    return (
      <form onSubmit={handleVerify} className="space-y-4">
        <p className="text-xs text-muted-2 leading-6">
          کد ارسال‌شده به <span className="font-mono text-foreground">{loginPhone}</span> را وارد کنید.
        </p>
        <div>
          <label className="text-xs text-muted-2 block mb-1.5 font-medium">کد تأیید</label>
          <input
            type="text"
            inputMode="numeric"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="۵ رقمی"
            dir="ltr"
            className={`${inputClass} font-mono text-center tracking-widest text-base`}
            required
            autoComplete="one-time-code"
          />
        </div>
        <div>
          <label className="text-xs text-muted-2 block mb-1.5 font-medium">نام (اگر بار اول است)</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="مثال: رویا رضایی"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white text-sm font-bold disabled:opacity-60 flex items-center justify-center gap-2"
        >
          <span>{loading ? 'در حال بررسی…' : 'ورود'}</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          className="w-full text-xs text-muted hover:text-foreground"
          onClick={() => setStep('phone')}
        >
          تغییر شماره موبایل
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestOtp} className="space-y-4">
      <div>
        <label className="text-xs text-muted-2 block mb-1.5 font-medium">شماره موبایل</label>
        <input
          type="tel"
          value={loginPhone}
          onChange={(e) => setLoginPhone(e.target.value)}
          placeholder="0912xxxxxxx"
          dir="ltr"
          className={`${inputClass} font-mono text-left`}
          required
          autoComplete="tel"
        />
        <p className="text-[10px] text-muted mt-1.5 leading-5">
          کد یک‌بارمصرف پیامک می‌شود. اولین ورود، ثبت‌نام شهروند است.
        </p>
      </div>

      {showDevQuickLogin && (
        <div className="p-3 rounded-2xl bg-background border border-dashed border-amber-500/30 text-xs">
          <span className="text-amber-200/90 block mb-2 font-medium">دمو توسعه (فقط local)</span>
          <p className="text-[10px] text-muted leading-5">
            با <code className="text-amber-200">ENABLE_DEV_BYPASS=true</code> از کد master در env استفاده کنید.
          </p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white text-sm font-bold disabled:opacity-60 flex items-center justify-center gap-2"
      >
        <span>{loading ? 'در حال ارسال…' : 'دریافت کد'}</span>
        <ChevronLeft className="w-4 h-4" />
      </button>

      <p className="text-center text-xs text-muted pt-1">
        وکیل یا فریلنسر حقوقی هستید؟{' '}
        <Link href={authPaths.lawyerRegister} className="text-blue-300 font-bold hover:text-blue-200">
          درخواست عضویت
        </Link>
      </p>
    </form>
  );
}
