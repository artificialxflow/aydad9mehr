'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authPaths } from '@/lib/navigation';
import { applyConsultant, requestOtp, verifyOtp } from '@/lib/auth/client';
import { useFinishAuth } from '@/components/auth/useFinishAuth';

const inputClass =
  'w-full bg-background border border-border rounded-2xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-blue-400/70';

type Step = 'phone' | 'code' | 'profile';

export function LawyerRegisterForm() {
  const finishAuth = useFinishAuth();
  const { showToast, isAuthenticated, applySessionFromApi, currentUser } = useApp();
  const [step, setStep] = useState<Step>(isAuthenticated ? 'profile' : 'phone');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [otpCode, setOtpCode] = useState('');
  const [name, setName] = useState(currentUser?.name || '');
  const [barId, setBarId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await requestOtp(phone.trim());
      showToast('کد تأیید ارسال شد', 'success');
      setStep('code');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await verifyOtp(phone.trim(), otpCode.trim(), name.trim() || undefined);
      applySessionFromApi(user);
      showToast('موبایل تأیید شد', 'success');
      setStep('profile');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در تأیید', 'danger');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !barId.trim()) {
      showToast('نام و شماره پروانه را وارد کنید', 'danger');
      return;
    }
    setLoading(true);
    try {
      const user = await applyConsultant({
        displayName: name.trim(),
        barLicenseNumber: barId.trim(),
      });
      showToast('درخواست ثبت شد؛ پس از تأیید ادمین فعال می‌شوید', 'success');
      finishAuth(user);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ثبت', 'danger');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'profile') {
    return (
      <form onSubmit={handleApply} className="space-y-4">
        <p className="text-[11px] text-blue-200/90 leading-5 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
          پس از تأیید پروانه، پنل وکیل فعال می‌شود. تعرفه و مدارک را بعداً در پروفایل تکمیل کنید.
        </p>
        <div>
          <label className="text-xs text-muted-2 block mb-1.5 font-medium">نام و نام خانوادگی</label>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} required />
        </div>
        <div>
          <label className="text-xs text-muted-2 block mb-1.5 font-medium">شماره پروانه وکالت</label>
          <input
            type="text"
            value={barId}
            onChange={(e) => setBarId(e.target.value)}
            className={`${inputClass} font-mono`}
            required
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full h-12 rounded-full bg-gradient-to-l from-blue-700 to-indigo-500 text-white text-sm font-bold disabled:opacity-60 flex items-center justify-center gap-2"
        >
          <span>{loading ? 'در حال ثبت…' : 'ارسال درخواست'}</span>
          <ChevronLeft className="w-4 h-4" />
        </button>
        <p className="text-center text-xs text-muted">
          <Link href={authPaths.login} className="text-purple-300 font-bold hover:text-purple-200">
            بازگشت به ورود شهروند
          </Link>
        </p>
      </form>
    );
  }

  if (step === 'code') {
    return (
      <form onSubmit={handleVerify} className="space-y-4">
        <p className="text-xs text-muted-2">کد پیامک‌شده را وارد کنید.</p>
        <input
          type="text"
          inputMode="numeric"
          value={otpCode}
          onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
          className={`${inputClass} font-mono text-center`}
          required
        />
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="نام (اختیاری)"
          className={inputClass}
        />
        <button type="submit" disabled={loading} className="w-full h-12 rounded-full bg-blue-600 text-white font-bold">
          تأیید و ادامه
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleRequestOtp} className="space-y-4">
      <p className="text-xs text-muted-2 leading-6">ابتدا موبایل خود را تأیید کنید.</p>
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="0912xxxxxxx"
        dir="ltr"
        className={`${inputClass} font-mono text-left`}
        required
      />
      <button type="submit" disabled={loading} className="w-full h-12 rounded-full bg-blue-600 text-white font-bold">
        دریافت کد
      </button>
      <p className="text-center text-xs text-muted">
        <Link href={authPaths.login} className="text-purple-300 font-bold">ورود شهروند</Link>
      </p>
    </form>
  );
}
