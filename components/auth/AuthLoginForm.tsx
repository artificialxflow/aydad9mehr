'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authPaths } from '@/lib/navigation';
import type { User } from '@/types';
import { useFinishAuth } from '@/components/auth/useFinishAuth';

const inputClass =
  'w-full bg-background border border-border rounded-2xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-fuchsia-400/70';

const showDevQuickLogin = process.env.NODE_ENV === 'development';

export function AuthLoginForm() {
  const finishAuth = useFinishAuth();
  const { users, setCurrentUser, addUser, showToast } = useApp();
  const [loginPhone, setLoginPhone] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = loginPhone.trim();
    if (!phone) {
      showToast('شماره موبایل را وارد کنید', 'danger');
      return;
    }

    const existing = users.find((u) => u.phone === phone);
    if (existing) {
      setCurrentUser(existing);
      showToast(`خوش آمدید، ${existing.name}`, 'success');
      finishAuth(existing.role);
      return;
    }

    const name = displayName.trim() || 'کاربر جدید';
    const newUser: User = {
      id: `u-${Date.now()}`,
      name,
      phone,
      role: 'citizen',
      createdAt: 'امروز',
      isVerified: true,
    };
    addUser(newUser);
    setCurrentUser(newUser);
    showToast('حساب شما ایجاد شد. خوش آمدید.', 'success');
    finishAuth('citizen');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
          اولین ورود با این شماره، ثبت‌نام شهروند است. کد تأیید (OTP) در نسخه بعدی فعال می‌شود.
        </p>
      </div>

      <div>
        <label className="text-xs text-muted-2 block mb-1.5 font-medium">نام (فقط بار اول)</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="مثال: رویا رضایی"
          className={inputClass}
        />
      </div>

      {showDevQuickLogin && (
        <div className="p-3 rounded-2xl bg-background border border-dashed border-amber-500/30 text-xs">
          <span className="text-amber-200/90 block mb-2 font-medium">دمو توسعه (فقط local)</span>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
            <button
              type="button"
              onClick={() => setLoginPhone('09303209196')}
              className="p-2 rounded-xl bg-purple-500/10 text-purple-300 border border-purple-500/20"
            >
              شهروند
            </button>
            <button
              type="button"
              onClick={() => setLoginPhone('09123542940')}
              className="p-2 rounded-xl bg-blue-500/10 text-blue-300 border border-blue-500/20"
            >
              وکیل
            </button>
            <button
              type="button"
              onClick={() => setLoginPhone('09126723365')}
              className="p-2 rounded-xl bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
            >
              مدیر
            </button>
          </div>
        </div>
      )}

      <button
        type="submit"
        className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white text-sm font-bold shadow-[0_12px_40px_rgba(192,38,211,0.3)] hover:brightness-110 transition flex items-center justify-center gap-2"
      >
        <span>ادامه</span>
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
