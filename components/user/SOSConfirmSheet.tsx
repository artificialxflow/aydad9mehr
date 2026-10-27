'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  MapPin,
  Shield,
  PhoneCall,
  Users,
  X,
  Headphones,
} from 'lucide-react';

export const SOSConfirmSheet: React.FC = () => {
  const {
    sosConfirmSheetOpen,
    dismissSosConfirmSheet,
    isSOSActive,
    trustedContacts,
    siteSettings,
    showToast,
    cancelSOS,
  } = useApp();

  if (!isSOSActive || !sosConfirmSheetOpen) return null;

  const notifiedCount = trustedContacts.filter((c) => c.receiveSOS).length;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end pointer-events-none">
      <button
        type="button"
        aria-label="بستن"
        className="absolute inset-0 bg-black/50 pointer-events-auto"
        onClick={dismissSosConfirmSheet}
      />

      <div
        className="relative pointer-events-auto mx-auto w-full max-w-md rounded-t-[28px] bg-surface border border-border border-b-0 shadow-2xl p-5 pb-8 max-h-[70vh] overflow-y-auto text-right animate-in slide-in-from-bottom duration-200"
        role="dialog"
        aria-labelledby="sos-sheet-title"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 id="sos-sheet-title" className="text-base font-black text-foreground">کمک فوری فعال است</h2>
            <p className="text-xs text-muted mt-0.5">اقدامات تکمیلی در صورت نیاز</p>
          </div>
          <button
            type="button"
            onClick={dismissSosConfirmSheet}
            className="w-9 h-9 rounded-xl bg-elevated flex items-center justify-center text-muted hover:text-foreground"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-full bg-elevated rounded-2xl p-3.5 border border-border mb-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-purple-600/20 text-purple-400">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-foreground">ارسال موقعیت مکانی</h4>
              <p className="text-xs text-muted mt-0.5 leading-relaxed">
                موقعیت شما به نزدیک‌ترین مراکز امنیتی و {notifiedCount.toLocaleString('fa-IR')} مخاطب امن
                ارسال می‌شود.
              </p>
              <p className="text-[11px] text-muted-2 mt-2">تهران، خیابان ولیعصر (دقت ۳ متر)</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-4">
          <a
            href={`tel:${siteSettings.policePhone}`}
            className="p-3 rounded-2xl bg-elevated border border-border flex flex-col items-center gap-1.5"
          >
            <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-foreground">پلیس</span>
            <span className="text-[10px] text-muted font-mono">۱۱۰</span>
          </a>

          <button
            type="button"
            onClick={() => showToast('پیام اضطراری به خانواده مخابره شد', 'success')}
            className="p-3 rounded-2xl bg-elevated border border-border flex flex-col items-center gap-1.5"
          >
            <div className="w-10 h-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-foreground">خانواده</span>
          </button>

          <button
            type="button"
            onClick={() => showToast('پشتیبانی ۲۴ ساعته آیداد: ۰۲۱۸۲۸۰۸۰۶۶', 'info')}
            className="p-3 rounded-2xl bg-elevated border border-border flex flex-col items-center gap-1.5"
          >
            <div className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <Headphones className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-bold text-foreground">پشتیبانی</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => showToast('پیام اضطراری به دوستان و وکیل مخابره شد', 'success')}
          className="w-full py-3 rounded-2xl bg-surface-2 border border-border text-xs font-bold text-foreground flex items-center justify-center gap-2 mb-3"
        >
          <PhoneCall className="w-4 h-4 text-purple-400" />
          تماس با دوستان / وکیل مدافع
        </button>

        <button
          type="button"
          onClick={cancelSOS}
          className="w-full py-3 rounded-2xl bg-red-600/90 hover:bg-red-600 text-white text-xs font-bold transition-colors"
        >
          پایان وضعیت اضطراری
        </button>
      </div>
    </div>
  );
};
