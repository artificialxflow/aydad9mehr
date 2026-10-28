'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { roleHomePath, citizenPaths } from '@/lib/navigation';
import type { UserRole } from '@/types';
import { useApp } from '@/context/AppContext';
import { formatFaCount, formatFaPhone } from '@/lib/format/fa';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
  ChevronLeft,
  ChevronRight,
  Shield,
  Settings,
  Users,
  Clock,
  HelpCircle,
  Plus,
  Trash2,
  Bell,
  Bot,
  SunMoon,
} from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';
import { BALE_BOT_WEB_URL, isValidBaleChatId } from '@/lib/constants/bale';
import { alertTrustedContactApi } from '@/lib/trusted-contacts/client';
import { MAX_TRUSTED_CONTACTS } from '@/lib/constants/trustedContacts';

export const ProfileAndContactsScreen: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    currentRole,
    setCurrentRole,
    trustedContacts,
    addTrustedContact,
    deleteTrustedContact,
    toggleContactSOS,
    setPersonalInfoModalOpen,
    setSecuritySettingsModalOpen,
    setHelpSupportModalOpen,
    showToast,
    authHydrated,
  } = useApp();

  const switchRole = (role: UserRole) => {
    if (role === currentRole) return;
    setCurrentRole(role);
    router.push(roleHomePath(role));
  };

  const [showContactsManager, setShowContactsManager] = useState(true);
  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactRel, setNewContactRel] = useState<'مادر' | 'پدر' | 'همسر' | 'خواهر' | 'برادر' | 'دوست' | 'وکیل'>('مادر');
  const [newContactReceiveSOS, setNewContactReceiveSOS] = useState(true);
  const [newContactBaleId, setNewContactBaleId] = useState('');
  const [alertBusyId, setAlertBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (authHydrated && trustedContacts.length === 0) {
      setShowContactsManager(true);
    }
  }, [authHydrated, trustedContacts.length]);

  const handleAlertContact = (contactId: string, name: string) => {
    if (!window.confirm(`هشدار آزمایشی به «${name}» ارسال شود؟`)) return;
    setAlertBusyId(contactId);
    void alertTrustedContactApi(contactId)
      .then(() => showToast('هشدار برای مخاطب ارسال شد', 'success'))
      .catch((err: Error) => showToast(err.message, 'danger'))
      .finally(() => setAlertBusyId(null));
  };

  const contactsExpandedBlock = (
    <div className="p-3.5 rounded-2xl bg-elevated border border-purple-500/20 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-muted font-bold">فهرست دریافت‌کنندگان پیامک اضطراری:</span>
        <button
          type="button"
          onClick={() => setShowAddContactModal(true)}
          className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          <span>افزودن</span>
        </button>
      </div>

      {trustedContacts.length === 0 && (
        <p className="text-[11px] text-amber-400/95 leading-relaxed rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          حداقل یک مخاطب با شماره موبایل اضافه کنید. برای پیام بله، شناسه عددی چت را از بازو بگیرید (راهنما
          پایین فرم افزودن).
        </p>
      )}

      {trustedContacts.map((c) => (
        <div
          key={c.id}
          className="p-2.5 rounded-xl bg-surface border border-border flex flex-col gap-2 text-xs"
        >
          <div className="flex items-center justify-between">
            <div>
              <span className="text-foreground font-bold">
                {c.name} ({c.relationship})
              </span>
              <span className="text-muted tabular-nums text-[10px] block" dir="ltr">
                {formatFaPhone(c.phone)}
              </span>
              {c.baleChatId && isValidBaleChatId(c.baleChatId) ? (
                <span className="text-[10px] text-sky-400 mt-0.5 inline-block">بله فعال</span>
              ) : (
                <span className="text-[10px] text-amber-500/90 mt-0.5 inline-block">بدون شناسه بله</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleContactSOS(c.id)}
                className={`px-2 py-0.5 rounded text-[10px] ${
                  c.receiveSOS ? 'bg-emerald-500/20 text-emerald-400' : 'bg-surface-2 text-muted'
                }`}
              >
                {c.receiveSOS ? 'دریافت SOS' : 'غیرفعال'}
              </button>
              <button
                type="button"
                onClick={() => deleteTrustedContact(c.id)}
                className="p-1 text-muted hover:text-red-400"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {c.receiveSOS && (
            <button
              type="button"
              disabled={alertBusyId === c.id}
              onClick={() => handleAlertContact(c.id, c.name)}
              className="flex items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 py-1.5 text-[10px] font-bold text-amber-400 disabled:opacity-50"
            >
              <Bell className="w-3 h-3" />
              {alertBusyId === c.id ? 'در حال ارسال...' : 'ارسال هشدار آزمایشی'}
            </button>
          )}
        </div>
      ))}
    </div>
  );

  const handleSaveContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim() || !newContactPhone.trim()) {
      showToast('لطفاً نام و شماره تلفن را وارد کنید', 'danger');
      return;
    }
    const baleTrim = newContactBaleId.trim();
    if (baleTrim && !isValidBaleChatId(baleTrim)) {
      showToast('شناسه بله باید فقط عدد (۵ تا ۱۵ رقم) باشد', 'danger');
      return;
    }
    if (trustedContacts.length >= MAX_TRUSTED_CONTACTS) {
      showToast(`حداکثر ${MAX_TRUSTED_CONTACTS} مخاطب امن مجاز است`, 'danger');
      return;
    }

    addTrustedContact({
      name: newContactName,
      relationship: newContactRel,
      phone: newContactPhone,
      baleChatId: baleTrim || null,
      priority: trustedContacts.length + 1,
      receiveSOS: newContactReceiveSOS,
    });

    setNewContactName('');
    setNewContactPhone('');
    setNewContactBaleId('');
    setShowAddContactModal(false);
  };

  if (!authHydrated) {
    return (
      <div className="pb-28 md:pb-12 max-w-md mx-auto px-3.5 pt-8 text-center">
        <p className="text-xs text-muted" aria-live="polite">در حال بارگذاری پروفایل...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-28 md:pb-12 max-w-md mx-auto px-3.5 pt-2 text-right">
      {/* Header matching Screen 9 */}
      <div className="flex items-center justify-between pb-1">
        <button
          type="button"
          onClick={() => router.push(citizenPaths.home)}
          className="w-9 h-9 rounded-2xl bg-foreground/5 hover:bg-foreground/10 flex items-center justify-center text-muted-2 transition-colors"
          aria-label="بازگشت به خانه"
        >
          <AppIcon icon={ChevronRight} size="sm" />
        </button>
        <h2 className="text-base font-bold text-foreground">پروفایل من</h2>
        <div className="w-9" />
      </div>

      <button
        type="button"
        onClick={() => setPersonalInfoModalOpen(true)}
        className="flex flex-col items-center justify-center py-2 text-center w-full"
      >
        <div className="relative w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-purple-600 via-pink-500 to-purple-400 shadow-xl shadow-purple-950/50 mb-2">
          <UserAvatar
            name={currentUser.name}
            src={currentUser.avatar}
            className="w-full h-full rounded-full"
            fallbackClassName="w-full h-full rounded-full flex items-center justify-center bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white text-2xl font-black"
          />
        </div>
        <h3 className="text-base font-black text-foreground">{currentUser.name}</h3>
        <p className="text-[10px] text-purple-300 mt-0.5">برای ویرایش نام و شماره ضربه بزنید</p>
      </button>

      {/* ۱. مخاطبین اضطراری — اولویت */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowContactsManager(!showContactsManager)}
          className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-colors text-right ${
            trustedContacts.length === 0
              ? 'bg-amber-500/10 border-amber-500/40 hover:bg-amber-500/15'
              : 'bg-surface hover:bg-surface-2 border-border'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-pink-600/20 text-pink-400 flex items-center justify-center shrink-0">
              <AppIcon icon={Users} size="md" />
            </div>
            <div className="min-w-0 text-right">
              <span className="text-xs font-bold text-foreground block">مخاطبین اضطراری</span>
              <span className="text-[10px] text-purple-300 tabular-nums mt-0.5 block">
                {formatFaCount(trustedContacts.length)} مخاطب معتمد
              </span>
            </div>
          </div>
          <AppIcon
            icon={ChevronLeft}
            size="sm"
            className={`text-muted transition-transform shrink-0 ${showContactsManager ? '-rotate-90' : ''}`}
          />
        </button>

        {showContactsManager && contactsExpandedBlock}
      </div>

      {/* Safety Score Card */}
      <div className="bg-surface rounded-3xl p-5 border border-purple-500/25 shadow-xl relative overflow-hidden flex items-center justify-between">
        <div className="text-right">
          <span className="text-xs text-muted font-medium block">امتیاز امنیت</span>
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-3xl font-black text-foreground tabular-nums">۸۷</span>
            <span className="text-xs text-muted tabular-nums">/ ۱۰۰</span>
          </div>
          <p className="text-[11px] text-purple-300">با رعایت نکات ایمنی، امتیاز خود را افزایش دهید</p>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500/80 flex items-center justify-center text-white shadow-lg shadow-purple-900/40 flex-shrink-0">
          <Shield className="w-7 h-7" />
        </div>
      </div>

      {/* Settings Menu Rows */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setSecuritySettingsModalOpen(true)}
          className="w-full p-4 rounded-2xl bg-surface hover:bg-surface-2 border border-border flex items-center justify-between transition-colors text-right"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <AppIcon icon={Settings} size="md" />
            </div>
            <span className="text-xs font-bold text-foreground">تنظیمات امنیتی</span>
          </div>
          <AppIcon icon={ChevronLeft} size="sm" className="text-muted" />
        </button>

        {/* 4. تاریخچه فعالیت‌ها */}
        <button
          onClick={() => showToast('تاریخچه ثبت SOS و اشتراک موقعیت ثبت شده است', 'info')}
          className="w-full p-4 rounded-2xl bg-surface hover:bg-surface-2 border border-border flex items-center justify-between transition-colors text-right"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
              <AppIcon icon={Clock} size="md" />
            </div>
            <span className="text-xs font-bold text-foreground">تاریخچه فعالیت‌ها</span>
          </div>
          <AppIcon icon={ChevronLeft} size="sm" className="text-muted" />
        </button>

        {/* 5. پشتیبانی و راهنما */}
        <button
          type="button"
          onClick={() => setHelpSupportModalOpen(true)}
          className="w-full p-4 rounded-2xl bg-surface hover:bg-surface-2 border border-border flex items-center justify-between transition-colors text-right"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-600/20 text-teal-400 flex items-center justify-center">
              <AppIcon icon={HelpCircle} size="md" />
            </div>
            <span className="text-xs font-bold text-foreground">پشتیبانی و راهنما</span>
          </div>
          <AppIcon icon={ChevronLeft} size="sm" className="text-muted" />
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-surface border border-border flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center">
            <AppIcon icon={SunMoon} size="md" />
          </div>
          <div className="text-right">
            <span className="text-xs font-bold text-foreground block">حالت نمایش</span>
            <span className="text-[10px] text-muted">روشن / تاریک — پیش‌فرض شب</span>
          </div>
        </div>
        <ThemeToggle />
      </div>

      {/* Role Switching Shortcut for easy testing */}
      <div className="pt-2">
        <span className="text-[10px] text-muted block mb-1.5 font-medium">جابجایی بین نقش‌های سامانه:</span>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <button
            onClick={() => switchRole('citizen')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'citizen' ? 'bg-purple-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            شهروند
          </button>
          <button
            onClick={() => switchRole('lawyer')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'lawyer' ? 'bg-blue-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            وکیل فریلنسر
          </button>
          <button
            onClick={() => switchRole('admin')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'admin' ? 'bg-emerald-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            پنل مدیریت
          </button>
        </div>
      </div>

      {/* Add Contact Modal */}
      {showAddContactModal && (
        <div className="fixed inset-0 z-50 bg-elevated/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-3xl p-5 max-w-sm w-full border border-purple-500/30 text-right animate-in fade-in">
            <h3 className="text-sm font-bold text-foreground mb-3">افزودن مخاطب اضطراری جدید</h3>
            <form onSubmit={handleSaveContact} className="space-y-3">
              <div>
                <label className="text-xs text-muted block mb-1">نام مخاطب:</label>
                <input
                  type="text"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="مثال: مادر، همسر..."
                  className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-muted block mb-1">نسبت:</label>
                <select
                  value={newContactRel}
                  onChange={(e) => setNewContactRel(e.target.value as any)}
                  className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground"
                >
                  <option value="مادر">مادر</option>
                  <option value="پدر">پدر</option>
                  <option value="همسر">همسر</option>
                  <option value="خواهر">خواهر</option>
                  <option value="دوست">دوست صمیمی</option>
                  <option value="وکیل">وکیل</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-muted block mb-1">شماره موبایل:</label>
                <input
                  type="tel"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="0912xxxxxxx"
                  dir="ltr"
                  className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground font-mono text-left"
                  required
                />
              </div>

              <div>
                <label className="text-xs text-muted block mb-1">شناسه چت بله (اختیاری):</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newContactBaleId}
                    onChange={(e) => setNewContactBaleId(e.target.value)}
                    placeholder="مثلاً 1914054293"
                    dir="ltr"
                    className="flex-1 bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground text-left tabular-nums"
                  />
                  <a
                    href={BALE_BOT_WEB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 flex items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/10 px-2.5 py-2 text-[10px] font-bold text-sky-400"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    بازو
                  </a>
                </div>
                <div className="mt-2 rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-[10px] leading-relaxed text-muted-2 space-y-1.5">
                  <p>پیامک و بله جدا هستند. برای پیام در بله، مخاطب بازو را استارت کند و عدد chat را اینجا ذخیره کنید.</p>
                  <ol className="list-decimal pr-4 space-y-0.5">
                    <li>بازوی آیداد در بله (دکمه بالا یا لینک داخل SMS)</li>
                    <li>شروع یا /start</li>
                    <li>عدد ارسالی بازو را در این فیلد بنویسید</li>
                  </ol>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
                >
                  ذخیره
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddContactModal(false)}
                  className="px-3 py-2.5 bg-surface-2 text-muted-2 rounded-xl text-xs"
                >
                  انصراف
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
