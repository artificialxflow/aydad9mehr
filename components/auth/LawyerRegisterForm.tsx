'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authPaths } from '@/lib/navigation';
import type { User } from '@/types';
import { useFinishAuth } from '@/components/auth/useFinishAuth';

const inputClass =
  'w-full bg-background border border-border rounded-2xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-blue-400/70';

export function LawyerRegisterForm() {
  const finishAuth = useFinishAuth();
  const { users, addUser, setCurrentUser, registerSpecialist, showToast } = useApp();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [barId, setBarId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !barId.trim()) {
      showToast('نام، موبایل و شماره پروانه را وارد کنید', 'danger');
      return;
    }

    if (users.some((u) => u.phone === phone.trim())) {
      showToast('این شماره قبلاً ثبت شده؛ از ورود استفاده کنید', 'danger');
      return;
    }

    registerSpecialist({
      name: name.trim(),
      phone: phone.trim(),
      barLicenseNumber: barId.trim(),
    });

    const newLawyerUser: User = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      role: 'lawyer',
      createdAt: 'امروز',
      isVerified: false,
    };
    addUser(newLawyerUser);
    setCurrentUser(newLawyerUser);
    finishAuth('lawyer');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <p className="text-[11px] text-blue-200/90 leading-5 p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20">
        تعرفه، تخصص و مدارک را بعداً در پنل وکیل تکمیل می‌کنید.
      </p>

      <div>
        <label className="text-xs text-muted-2 block mb-1.5 font-medium">نام و نام خانوادگی</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
          required
        />
      </div>
      <div>
        <label className="text-xs text-muted-2 block mb-1.5 font-medium">شماره موبایل</label>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0912xxxxxxx"
          dir="ltr"
          className={`${inputClass} font-mono text-left`}
          required
        />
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
        className="w-full h-12 rounded-full bg-gradient-to-l from-blue-700 to-indigo-500 text-white text-sm font-bold shadow-[0_12px_40px_rgba(37,99,235,0.3)] hover:brightness-110 transition flex items-center justify-center gap-2"
      >
        <span>ارسال درخواست</span>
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
