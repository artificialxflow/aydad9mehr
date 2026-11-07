'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { roleHomePath, citizenPaths } from '@/lib/navigation';
import type { UserRole, TrustedContact } from '@/types';
import { useApp } from '@/context/AppContext';
import { formatFaCount, formatFaPhone } from '@/lib/format/fa';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { UserAvatar } from '@/components/common/UserAvatar';
import { TrustedContactFormModal } from '@/components/user/TrustedContactFormModal';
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
  Pencil,
  SunMoon,
  FileWarning,
} from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';
import { CitizenEnamadFooter } from '@/components/common/CitizenEnamadFooter';
import { isValidBaleChatId } from '@/lib/constants/bale';
import { alertTrustedContactApi } from '@/lib/trusted-contacts/client';
import { broadcastTestAlertToAllContacts } from '@/lib/emergency/clientActions';
import { fetchMyEvidence, type UserEvidenceItem } from '@/lib/evidence/client';

type ContactModalState =
  | { kind: 'closed' }
  | { kind: 'add' }
  | { kind: 'edit'; contact: TrustedContact; focusBale?: boolean };

export const ProfileAndContactsScreen: React.FC = () => {
  const router = useRouter();
  const {
    currentUser,
    currentRole,
    setCurrentRole,
    trustedContacts,
    addTrustedContact,
    updateTrustedContact,
    deleteTrustedContact,
    toggleContactSOS,
    setPersonalInfoModalOpen,
    setSecuritySettingsModalOpen,
    setHelpSupportModalOpen,
    showToast,
    authHydrated,
    isAuthenticated,
  } = useApp();

  const switchRole = (role: UserRole) => {
    if (role === currentRole) return;
    setCurrentRole(role);
    router.push(roleHomePath(role));
  };

  const [showContactsManager, setShowContactsManager] = useState(true);
  const [contactModal, setContactModal] = useState<ContactModalState>({ kind: 'closed' });
  const [alertBusyId, setAlertBusyId] = useState<string | null>(null);
  const [alertAllBusy, setAlertAllBusy] = useState(false);
  const [evidenceItems, setEvidenceItems] = useState<UserEvidenceItem[]>([]);
  const [evidenceLoading, setEvidenceLoading] = useState(false);

  useEffect(() => {
    if (authHydrated && trustedContacts.length === 0) {
      setShowContactsManager(true);
    }
  }, [authHydrated, trustedContacts.length]);

  useEffect(() => {
    if (!authHydrated || !isAuthenticated) {
      setEvidenceItems([]);
      return;
    }
    setEvidenceLoading(true);
    void fetchMyEvidence()
      .then(setEvidenceItems)
      .catch(() => setEvidenceItems([]))
      .finally(() => setEvidenceLoading(false));
  }, [authHydrated, isAuthenticated]);

  const openAddContact = () => setContactModal({ kind: 'add' });
  const openEditContact = (contact: TrustedContact, focusBale = false) =>
    setContactModal({ kind: 'edit', contact, focusBale });
  const closeContactModal = () => setContactModal({ kind: 'closed' });

  const handleAlertContact = (contactId: string, name: string) => {
    if (!window.confirm(`هشدار آزمایشی به «${name}» ارسال شود؟`)) return;
    setAlertBusyId(contactId);
    void alertTrustedContactApi(contactId)
      .then(() => showToast('هشدار برای مخاطب ارسال شد', 'success'))
      .catch((err: Error) => showToast(err.message, 'danger'))
      .finally(() => setAlertBusyId(null));
  };

  const handleAlertAllContacts = () => {
    const active = trustedContacts.filter((c) => c.receiveSOS);
    if (active.length === 0) {
      showToast('حداقل یک مخاطب با دریافت SOS فعال کنید', 'info');
      return;
    }
    if (!window.confirm(`هشدار آزمایشی به ${active.length} مخاطب فعال ارسال شود؟`)) return;
    setAlertAllBusy(true);
    void broadcastTestAlertToAllContacts()
      .then((res) =>
        showToast(
          `هشدار به ${res.notificationsSent} از ${res.notificationsTotal} مخاطب ارسال شد`,
          'success',
        ),
      )
      .catch((err: Error) => showToast(err.message, 'danger'))
      .finally(() => setAlertAllBusy(false));
  };

  const contactsExpandedBlock = (
    <div className="p-3.5 rounded-2xl bg-elevated border border-purple-500/20 space-y-2.5 min-w-0">
      <div className="flex items-center justify-between gap-2 min-w-0">
        <span className="text-[11px] text-muted font-bold min-w-0">فهرست دریافت‌کنندگان پیامک اضطراری:</span>
        <button
          type="button"
          onClick={openAddContact}
          className="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-[10px] font-bold flex items-center gap-1 shrink-0"
        >
          <AppIcon icon={Plus} size="xs" />
          <span>افزودن</span>
        </button>
      </div>

      {trustedContacts.some((c) => c.receiveSOS) && (
        <button
          type="button"
          disabled={alertAllBusy}
          onClick={handleAlertAllContacts}
          className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 py-2 text-[10px] font-bold text-amber-300 disabled:opacity-50"
        >
          <AppIcon icon={Bell} size="xs" />
          {alertAllBusy ? 'در حال ارسال به همه…' : 'هشدار آزمایشی به همه مخاطبین فعال'}
        </button>
      )}

      {trustedContacts.length === 0 && (
        <p className="text-[11px] text-amber-400/95 leading-relaxed rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          حداقل یک مخاطب با شماره موبایل اضافه کنید. برای پیام بله، شناسه عددی را از بازو بگیرید (راهنما داخل
          فرم افزودن/ویرایش).
        </p>
      )}

      {trustedContacts.map((c) => (
        <div
          key={c.id}
          className="p-2.5 rounded-xl bg-surface border border-border flex flex-col gap-2 text-xs min-w-0"
        >
          <div className="flex items-start justify-between gap-2 min-w-0">
            <div className="min-w-0">
              <span className="text-foreground font-bold block truncate">
                {c.name} ({c.relationship})
              </span>
              <span className="text-muted tabular-nums text-[10px] block" dir="ltr">
                {formatFaPhone(c.phone)}
              </span>
              {c.baleChatId && isValidBaleChatId(c.baleChatId) ? (
                <span className="text-[10px] text-sky-400 mt-0.5 inline-block">بله فعال</span>
              ) : (
                <button
                  type="button"
                  onClick={() => openEditContact(c, true)}
                  className="text-[10px] text-amber-500/95 mt-0.5 inline-block underline-offset-2 hover:underline text-right"
                >
                  بدون شناسه بله — افزودن شناسه
                </button>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => openEditContact(c)}
                className="p-1.5 rounded-lg text-muted hover:text-purple-400 hover:bg-purple-500/10"
                aria-label={`ویرایش ${c.name}`}
              >
                <AppIcon icon={Pencil} size="xs" />
              </button>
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
                aria-label={`حذف ${c.name}`}
              >
                <AppIcon icon={Trash2} size="xs" />
              </button>
            </div>
          </div>
          {c.receiveSOS && (
            <button
              type="button"
              disabled={alertBusyId === c.id}
              onClick={() => handleAlertContact(c.id, c.name)}
              className="flex items-center justify-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/10 py-1.5 text-[10px] font-bold text-amber-400 disabled:opacity-50 w-full min-w-0"
            >
              <AppIcon icon={Bell} size="xs" />
              {alertBusyId === c.id ? 'در حال ارسال...' : 'ارسال هشدار آزمایشی'}
            </button>
          )}
        </div>
      ))}
    </div>
  );

  if (!authHydrated) {
    return (
      <div
        className="space-y-4 pb-28 md:pb-12 max-w-md mx-auto px-3.5 pt-2 text-right min-w-0 min-h-[60vh]"
        aria-busy="true"
        aria-live="polite"
      >
        <div className="flex items-center justify-between pb-1">
          <div className="w-9 h-9 rounded-2xl bg-foreground/5" />
          <div className="h-4 w-24 rounded bg-foreground/10" />
          <div className="w-9" />
        </div>
        <div className="flex flex-col items-center py-4 gap-3">
          <div className="w-20 h-20 rounded-full bg-foreground/10" />
          <div className="h-4 w-32 rounded bg-foreground/10" />
          <div className="h-3 w-28 rounded bg-foreground/5" />
        </div>
        <p className="text-xs text-muted text-center pt-2">در حال بارگذاری پروفایل...</p>
      </div>
    );
  }

  const modalOpen = contactModal.kind !== 'closed';
  const modalMode = contactModal.kind === 'edit' ? 'edit' : 'add';
  const modalInitial = contactModal.kind === 'edit' ? contactModal.contact : null;
  const modalFocusBale = contactModal.kind === 'edit' ? contactModal.focusBale : false;

  return (
    <div className="space-y-4 pb-28 md:pb-12 max-w-md mx-auto px-3.5 pt-2 text-right min-w-0">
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

      <div className="space-y-2 min-w-0">
        <button
          type="button"
          onClick={() => setShowContactsManager(!showContactsManager)}
          className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-colors text-right min-w-0 ${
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

      <div className="bg-surface rounded-3xl p-4 border border-border text-right min-w-0 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
            <AppIcon icon={FileWarning} size="sm" />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-foreground">مدارک ذخیره‌شده</h3>
            <p className="text-[10px] text-muted">فقط برای شما — بدون ارسال به مخاطبین</p>
          </div>
        </div>
        {evidenceLoading && (
          <p className="text-[11px] text-muted px-1">در حال بارگذاری مدارک…</p>
        )}
        {!evidenceLoading && evidenceItems.length === 0 && (
          <p className="text-[11px] text-muted-2 leading-relaxed px-1">
            هنوز مدرکی ندارید. از خانه، دکمه «ثبت مدرک» را بزنید.
          </p>
        )}
        {!evidenceLoading &&
          evidenceItems.slice(0, 8).map((item) => (
            <a
              key={item.id}
              href={item.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-elevated px-3 py-2.5 min-w-0 hover:border-purple-500/40 transition-colors"
            >
              <div className="min-w-0 text-right">
                <span className="text-[11px] font-bold text-foreground block truncate">
                  {item.fileName}
                </span>
                <span className="text-[10px] text-muted block">
                  {item.kind === 'IMAGE'
                    ? 'تصویر'
                    : item.kind === 'VIDEO'
                      ? 'ویدئو'
                      : 'سند'}{' '}
                  · {new Date(item.createdAt).toLocaleDateString('fa-IR')}
                </span>
              </div>
              <span className="text-[10px] text-purple-300 font-bold shrink-0">مشاهده</span>
            </a>
          ))}
      </div>

      <div className="bg-surface rounded-3xl p-5 border border-purple-500/25 shadow-xl relative overflow-hidden flex items-center justify-between min-w-0">
        <div className="text-right min-w-0">
          <span className="text-xs text-muted font-medium block">امتیاز امنیت</span>
          <div className="flex items-baseline gap-1 my-1">
            <span className="text-3xl font-black text-foreground tabular-nums">۸۷</span>
            <span className="text-xs text-muted tabular-nums">/ ۱۰۰</span>
          </div>
          <p className="text-[11px] text-purple-300">با رعایت نکات ایمنی، امتیاز خود را افزایش دهید</p>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500/80 flex items-center justify-center text-white shadow-lg shadow-purple-900/40 flex-shrink-0">
          <AppIcon icon={Shield} size="lg" className="text-white" />
        </div>
      </div>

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

        <button
          type="button"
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

      <div className="pt-2">
        <span className="text-[10px] text-muted block mb-1.5 font-medium">جابجایی بین نقش‌های سامانه:</span>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <button
            type="button"
            onClick={() => switchRole('citizen')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'citizen' ? 'bg-purple-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            شهروند
          </button>
          <button
            type="button"
            onClick={() => switchRole('lawyer')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'lawyer' ? 'bg-blue-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            وکیل
          </button>
          <button
            type="button"
            onClick={() => switchRole('admin')}
            className={`py-2 px-1 rounded-xl transition-all font-bold ${
              currentRole === 'admin' ? 'bg-emerald-600 text-white shadow-md' : 'bg-surface text-muted'
            }`}
          >
            پنل مدیریت
          </button>
        </div>
      </div>

      <CitizenEnamadFooter />

      <TrustedContactFormModal
        open={modalOpen}
        mode={modalMode}
        initial={modalInitial}
        existingCount={trustedContacts.length}
        focusBaleField={!!modalFocusBale}
        onClose={closeContactModal}
        onSave={addTrustedContact}
        onUpdate={(id, patch) => updateTrustedContact(id, patch)}
        showToast={showToast}
      />
    </div>
  );
};
