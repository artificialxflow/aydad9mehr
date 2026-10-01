'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { roleHomePath } from '@/lib/navigation';
import type { User, UserRole } from '@/types';
import {
  X,
  User as UserIcon,
  Scale,
  Shield,
  Upload,
  ChevronLeft,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const router = useRouter();
  const {
    authModalOpen,
    authModalInitialTab,
    closeAuthModal,
    setCurrentUser,
    setCurrentRole,
    registerSpecialist,
    users,
    addUser,
    setIsAuthenticated,
    showToast,
  } = useApp();

  const finishAuth = (role: UserRole) => {
    setIsAuthenticated(true);
    setCurrentRole(role);
    router.push(roleHomePath(role));
    closeAuthModal();
  };

  const [authTab, setAuthTab] = useState<'login' | 'register_citizen' | 'register_lawyer'>('login');

  const [loginPhone, setLoginPhone] = useState('09303209196');

  const [citName, setCitName] = useState('');
  const [citPhone, setCitPhone] = useState('');
  const [citContact, setCitContact] = useState('');

  const [lawName, setLawName] = useState('');
  const [lawPhone, setLawPhone] = useState('');
  const [lawBarId, setLawBarId] = useState('');
  const [lawTitle, setLawTitle] = useState('وکیل پایه یک دادگستری');
  const [lawFee, setLawFee] = useState(350000);
  const [lawExperience, setLawExperience] = useState(5);
  const [lawBio, setLawBio] = useState('');
  const [lawSpecialties, setLawSpecialties] = useState<string[]>(['جرایم علیه اشخاص', 'خشونت خانگی']);

  useEffect(() => {
    if (authModalInitialTab) {
      setAuthTab(authModalInitialTab);
    }
  }, [authModalInitialTab]);

  if (!authModalOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = users.find((u) => u.phone === loginPhone.trim());
    if (existing) {
      setCurrentUser(existing);
      showToast(`خوش آمدید، ${existing.name}`, 'success');
      finishAuth(existing.role);
    } else {
      const newUser: User = {
        id: `u-${Date.now()}`,
        name: 'کاربر جدید',
        phone: loginPhone,
        role: 'citizen',
        createdAt: 'امروز',
        isVerified: true,
      };
      addUser(newUser);
      setCurrentUser(newUser);
      showToast('ورود با موفقیت انجام شد', 'success');
      finishAuth('citizen');
    }
  };

  const handleRegisterCitizen = (e: React.FormEvent) => {
    e.preventDefault();
    if (!citName.trim() || !citPhone.trim()) {
      showToast('لطفاً نام و شماره تلفن را وارد کنید', 'danger');
      return;
    }

    if (users.some((u) => u.phone === citPhone.trim())) {
      showToast('این شماره قبلاً ثبت شده؛ از تب ورود استفاده کنید', 'danger');
      return;
    }

    const newUser: User = {
      id: `u-${Date.now()}`,
      name: citName,
      phone: citPhone,
      role: 'citizen',
      createdAt: 'امروز',
      emergencyContactsCount: citContact ? 1 : 0,
      eventsCount: 0,
      isVerified: true,
    };
    addUser(newUser);
    setCurrentUser(newUser);
    showToast(`ثبت‌نام شهروندی انجام شد. خوش آمدید ${citName}`, 'success');
    finishAuth('citizen');
  };

  const handleRegisterLawyer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lawName.trim() || !lawPhone.trim() || !lawBarId.trim()) {
      showToast('لطفاً نام، موبایل و شماره پروانه را وارد کنید', 'danger');
      return;
    }

    if (users.some((u) => u.phone === lawPhone.trim())) {
      showToast('این شماره قبلاً ثبت شده؛ از تب ورود استفاده کنید', 'danger');
      return;
    }

    registerSpecialist({
      name: lawName,
      title: `${lawTitle} — متخصص ${lawSpecialties.join(' و ')}`,
      phone: lawPhone,
      barLicenseNumber: lawBarId,
      consultationFee: Number(lawFee),
      hourlyRate: Number(lawFee) * 2,
      experienceYears: Number(lawExperience),
      bio: lawBio || 'وکیل پایه یک آماده دفاع و مشاوره تخصصی.',
      specialties: lawSpecialties,
    });

    const newLawyerUser: User = {
      id: `u-${Date.now()}`,
      name: lawName,
      phone: lawPhone,
      role: 'lawyer',
      createdAt: 'امروز',
      isVerified: false,
    };
    addUser(newLawyerUser);
    setCurrentUser(newLawyerUser);
    showToast('مدارک ارسال شد؛ پس از تأیید ادمین فعال می‌شوید', 'success');
    finishAuth('lawyer');
  };

  const toggleSpecialty = (spec: string) => {
    if (lawSpecialties.includes(spec)) {
      setLawSpecialties(lawSpecialties.filter((s) => s !== spec));
    } else {
      setLawSpecialties([...lawSpecialties, spec]);
    }
  };

  const inputClass =
    'w-full bg-background border border-border rounded-2xl px-3 py-2.5 text-xs text-foreground focus:outline-none focus:border-fuchsia-400/70';

  return (
    <div className="fixed inset-0 z-50 bg-overlay backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-surface rounded-[1.75rem] p-5 sm:p-6 max-w-lg w-full border border-purple-500/25 text-right animate-in fade-in zoom-in-95 my-auto max-h-[92vh] overflow-y-auto shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-fuchsia-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-900/40">
              <Shield className="w-5 h-5 text-foreground" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">ورود و عضویت در آیداد</h3>
              <p className="text-xs text-muted-2">شهروند یا وکیل فریلنسر — بدون ثبت‌نام مدیر</p>
            </div>
          </div>
          <button onClick={closeAuthModal} className="text-muted hover:text-foreground p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 bg-background rounded-2xl mb-4 border border-border text-xs">
          <button
            onClick={() => setAuthTab('login')}
            className={`py-2.5 rounded-xl font-bold transition-all text-center ${
              authTab === 'login'
                ? 'bg-gradient-to-l from-purple-700 to-pink-500 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            ورود
          </button>
          <button
            onClick={() => setAuthTab('register_citizen')}
            className={`py-2.5 rounded-xl font-bold transition-all text-center ${
              authTab === 'register_citizen'
                ? 'bg-gradient-to-l from-purple-700 to-pink-500 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            شهروند
          </button>
          <button
            onClick={() => setAuthTab('register_lawyer')}
            className={`py-2.5 rounded-xl font-bold transition-all text-center ${
              authTab === 'register_lawyer'
                ? 'bg-gradient-to-l from-blue-700 to-indigo-500 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            فریلنسر
          </button>
        </div>

        {authTab === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs text-muted-2 block mb-1.5 font-medium">شماره تلفن همراه</label>
              <input
                type="tel"
                value={loginPhone}
                onChange={(e) => setLoginPhone(e.target.value)}
                placeholder="0912xxxxxxx"
                dir="ltr"
                className={`${inputClass} font-mono text-left`}
                required
              />
            </div>

            <div className="p-3 rounded-2xl bg-background border border-border text-xs">
              <span className="text-muted block mb-2 font-medium">ورود سریع آزمایشی:</span>
              <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                <button
                  type="button"
                  onClick={() => setLoginPhone('09303209196')}
                  className="p-2 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/20"
                >
                  شهروند
                </button>
                <button
                  type="button"
                  onClick={() => setLoginPhone('09123542940')}
                  className="p-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 border border-blue-500/20"
                >
                  فریلنسر
                </button>
                <button
                  type="button"
                  onClick={() => setLoginPhone('09126723365')}
                  className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/20"
                >
                  مدیر (دمو)
                </button>
              </div>
              <p className="text-[10px] text-muted mt-2 leading-5">
                ثبت‌نام مدیر وجود ندارد؛ نقش مدیر فقط از پنل ادمین قابل اعطا است.
              </p>
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white text-sm font-bold shadow-[0_12px_40px_rgba(192,38,211,0.3)] hover:brightness-110 transition flex items-center justify-center gap-2"
            >
              <span>ورود به سامانه</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </form>
        )}

        {authTab === 'register_citizen' && (
          <form onSubmit={handleRegisterCitizen} className="space-y-3.5">
            <div className="flex items-center gap-2 text-purple-300 text-xs font-bold mb-1">
              <UserIcon className="w-4 h-4" />
              <span>ثبت‌نام شهروند</span>
            </div>
            <div>
              <label className="text-xs text-muted-2 block mb-1 font-medium">نام و نام خانوادگی</label>
              <input
                type="text"
                value={citName}
                onChange={(e) => setCitName(e.target.value)}
                placeholder="مثال: رویا رضایی"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-2 block mb-1 font-medium">شماره موبایل</label>
              <input
                type="tel"
                value={citPhone}
                onChange={(e) => setCitPhone(e.target.value)}
                placeholder="0912xxxxxxx"
                dir="ltr"
                className={`${inputClass} font-mono text-left`}
                required
              />
            </div>
            <div>
              <label className="text-xs text-muted-2 block mb-1 font-medium">مخاطب اضطراری (اختیاری)</label>
              <input
                type="tel"
                value={citContact}
                onChange={(e) => setCitContact(e.target.value)}
                placeholder="0912xxxxxxx"
                dir="ltr"
                className={`${inputClass} font-mono text-left`}
              />
            </div>
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-200 leading-5">
              با ثبت‌نام به SOS، نقشه امن، مشاوره حقوقی و دستیار هوشمند دسترسی پیدا می‌کنید.
            </div>
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white text-sm font-bold shadow-[0_12px_40px_rgba(192,38,211,0.3)] hover:brightness-110 transition"
            >
              تکمیل ثبت‌نام شهروند
            </button>
          </form>
        )}

        {authTab === 'register_lawyer' && (
          <form onSubmit={handleRegisterLawyer} className="space-y-3.5">
            <div className="flex items-center gap-2 text-blue-300 text-xs font-bold mb-1">
              <Scale className="w-4 h-4" />
              <span>ثبت‌نام وکیل / فریلنسر</span>
            </div>
            <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] text-blue-200 leading-5">
              پس از بررسی مدارک توسط ادمین، حساب فریلنسری شما فعال می‌شود.
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">نام و نام خانوادگی</label>
                <input
                  type="text"
                  value={lawName}
                  onChange={(e) => setLawName(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">موبایل</label>
                <input
                  type="tel"
                  value={lawPhone}
                  onChange={(e) => setLawPhone(e.target.value)}
                  dir="ltr"
                  className={`${inputClass} font-mono text-left`}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">شماره پروانه</label>
                <input
                  type="text"
                  value={lawBarId}
                  onChange={(e) => setLawBarId(e.target.value)}
                  className={`${inputClass} font-mono`}
                  required
                />
              </div>
              <div>
                <label className="text-xs text-muted-2 block mb-1 font-medium">تعرفه مشاوره (تومان)</label>
                <input
                  type="number"
                  value={lawFee}
                  onChange={(e) => setLawFee(Number(e.target.value))}
                  step="50000"
                  className={`${inputClass} font-mono`}
                  required
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-2 block mb-1.5 font-medium">زمینه‌های تخصصی</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  'جرایم علیه اشخاص',
                  'خشونت خانگی',
                  'حقوق خانواده و مهریه',
                  'جرایم سایبری و فتا',
                  'تنظیم دادخواست و لایحه',
                  'قراردادهای کار',
                  'روانشناسی بحران',
                ].map((spec) => {
                  const isSelected = lawSpecialties.includes(spec);
                  return (
                    <button
                      type="button"
                      key={spec}
                      onClick={() => toggleSpecialty(spec)}
                      className={`text-[11px] px-2.5 py-1 rounded-lg border transition-colors ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-400'
                          : 'bg-background text-muted border-border'
                      }`}
                    >
                      {spec}
                    </button>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-2 block mb-1 font-medium">خلاصه رزومه</label>
              <textarea
                value={lawBio}
                onChange={(e) => setLawBio(e.target.value)}
                rows={2}
                className={inputClass}
              />
            </div>
            <div className="p-3 rounded-2xl bg-background border border-dashed border-border-strong text-center">
              <Upload className="w-5 h-5 text-blue-400 mx-auto mb-1" />
              <span className="text-xs text-muted-2 block">بارگذاری تصویر پروانه یا کارت ملی</span>
              <span className="text-[10px] text-muted block mt-0.5">PDF، JPG یا PNG</span>
            </div>
            <button
              type="submit"
              className="w-full h-12 rounded-full bg-gradient-to-l from-blue-700 to-indigo-500 text-white text-sm font-bold shadow-[0_12px_40px_rgba(37,99,235,0.3)] hover:brightness-110 transition"
            >
              ارسال مدارک و عضویت در پنل وکلا
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
