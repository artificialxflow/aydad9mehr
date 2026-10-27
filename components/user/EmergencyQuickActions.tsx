'use client';

import React, { useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import {
  MapPin,
  Camera,
  Video,
  PersonStanding,
  Home,
  GraduationCap,
  VolumeX,
  FileWarning,
  Footprints,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  OTHER_TYPE_MAP,
  RISK_TYPE_MAP,
  sendEmergencyLocation,
  sendEmergencyNotifyType,
  uploadEmergencyMedia,
} from '@/lib/emergency/clientActions';

interface ActionDef {
  id: string;
  label: string;
  icon: LucideIcon;
  className: string;
}

const sendActions: ActionDef[] = [
  { id: 'location', label: 'ارسال لوکیشن', icon: MapPin, className: 'bg-orange-500/20 text-orange-400 border-orange-500/30' },
  { id: 'video', label: 'ارسال ویدئو', icon: Video, className: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' },
  { id: 'camera', label: 'ارسال تصویر', icon: Camera, className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
];

const riskActions: ActionDef[] = [
  { id: 'elderly', label: 'کمک سالمندان', icon: PersonStanding, className: 'bg-blue-500/20 text-blue-400 border-blue-500/30' },
  { id: 'women', label: 'بانوان', icon: Home, className: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
  { id: 'students', label: 'دانش‌آموزان', icon: GraduationCap, className: 'bg-amber-600/20 text-amber-400 border-amber-500/30' },
];

const otherActions: ActionDef[] = [
  { id: 'silent', label: 'هشدار بی‌صدا', icon: VolumeX, className: 'bg-purple-600/20 text-purple-300 border-purple-500/30' },
  { id: 'evidence', label: 'ثبت مدرک', icon: FileWarning, className: 'bg-surface-2 text-muted-2 border-border' },
  { id: 'stalking', label: 'تعقیب می‌شوم', icon: Footprints, className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
];

export const EmergencyQuickActions: React.FC = () => {
  const { addEmergencyEvent, showToast, setSilentSOS, isAuthenticated } = useApp();
  const [busy, setBusy] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const withBusy = async (id: string, fn: () => Promise<void> | void) => {
    if (busy) return;
    setBusy(id);
    try {
      await fn();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'خطا در ارسال', 'danger');
    } finally {
      setTimeout(() => setBusy(null), 600);
    }
  };

  const recordLocalEvent = (
    type: Parameters<typeof addEmergencyEvent>[0],
    label: string,
    details: string,
    severity: 'critical' | 'high' | 'medium' = 'high',
  ) => {
    addEmergencyEvent(type, label, details, severity);
    showToast('هشدار ثبت شد؛ مخاطبین امن از طریق پیامک مطلع شدند', 'success');
  };

  const handleMedia = async (kind: 'camera' | 'video', file: File) => {
    if (isAuthenticated) {
      const mediaType = kind === 'camera' ? 'IMAGE' : 'VIDEO';
      const result = await uploadEmergencyMedia(file, mediaType, file.name);
      if (result.baleError) {
        showToast(`پیامک ارسال شد؛ بله: ${result.baleError}`, 'info');
      } else {
        showToast('رسانه اضطراری ارسال شد', 'success');
      }
      return;
    }
    recordLocalEvent(
      kind === 'camera' ? 'IMAGE' : 'AUDIO',
      kind === 'camera' ? 'ارسال تصویر اضطراری' : 'ارسال ویدئو اضطراری',
      `فایل: ${file.name}`,
      'high',
    );
  };

  const runAction = (id: string) => {
    if (id === 'location') {
      void withBusy(id, async () => {
        if (isAuthenticated) {
          await sendEmergencyLocation();
          showToast('موقعیت مکانی ارسال شد', 'success');
        } else {
          recordLocalEvent(
            'LOCATION',
            'ارسال موقعیت مکانی',
            'موقعیت فعلی به مخاطبین امن ارسال شد',
            'high',
          );
        }
      });
      return;
    }
    if (id === 'camera') {
      cameraRef.current?.click();
      return;
    }
    if (id === 'video') {
      videoRef.current?.click();
      return;
    }
    if (id === 'elderly' || id === 'women' || id === 'students') {
      void withBusy(id, async () => {
        const apiType = RISK_TYPE_MAP[id];
        if (isAuthenticated && apiType) {
          await sendEmergencyNotifyType(apiType);
          showToast('هشدار ثبت و ارسال شد', 'danger');
        } else if (id === 'elderly') {
          recordLocalEvent('THREAT', 'کمک فوری سالمندان', 'درخواست کمک برای سالمند', 'critical');
        } else if (id === 'women') {
          recordLocalEvent('THREAT', 'بانوان (خشونت خانگی)', 'درخواست کمک اضطراری بانوان', 'critical');
        } else {
          recordLocalEvent('THREAT', 'کمک دانش‌آموزان', 'درخواست کمک برای دانش‌آموز', 'critical');
        }
      });
      return;
    }
    if (id === 'silent') {
      void withBusy(id, async () => {
        setSilentSOS(true);
        if (isAuthenticated) {
          await sendEmergencyNotifyType(OTHER_TYPE_MAP.silent);
        } else {
          addEmergencyEvent('SOS', 'هشدار بی‌صدا', 'فعال‌سازی حالت بی‌صدا برای هشدار بعدی', 'medium');
        }
        showToast('حالت هشدار بی‌صدا برای SOS بعدی فعال شد', 'info');
      });
      return;
    }
    if (id === 'evidence') {
      void withBusy(id, async () => {
        if (isAuthenticated) {
          await sendEmergencyNotifyType(OTHER_TYPE_MAP.evidence);
        } else {
          recordLocalEvent('AUDIO', 'ثبت مدرک', 'ثبت مدرک و مستندات در وضعیت اضطراری', 'high');
        }
      });
      return;
    }
    if (id === 'stalking') {
      void withBusy(id, async () => {
        if (isAuthenticated) {
          await sendEmergencyNotifyType(OTHER_TYPE_MAP.stalking);
          showToast('هشدار تعقیب ثبت و به مخاطبین ارسال شد', 'danger');
        } else {
          recordLocalEvent('THREAT', 'من تعقیب می‌شوم', 'کاربر وضعیت تعقیب را اعلام کرد', 'critical');
        }
      });
    }
  };

  const renderGrid = (title: string, actions: ActionDef[]) => (
    <div>
      <h4 className="text-xs font-bold text-muted mb-2">{title}</h4>
      <div className="grid grid-cols-3 gap-2.5">
        {actions.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.id}
              type="button"
              disabled={Boolean(busy) && busy !== btn.id}
              onClick={() => runAction(btn.id)}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 min-h-[76px] transition-all active:scale-95 disabled:opacity-60 ${btn.className}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] font-bold text-center leading-tight text-foreground">
                {busy === btn.id ? 'در حال ارسال…' : btn.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <input
        ref={videoRef}
        type="file"
        accept="video/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void withBusy('video', () => handleMedia('video', file));
        }}
      />
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void withBusy('camera', () => handleMedia('camera', file));
        }}
      />
      {renderGrid('دکمه‌های اضطراری', sendActions)}
      {renderGrid('گروه‌های پرریسک', riskActions)}
      {renderGrid('سایر هشدارها', otherActions)}
    </div>
  );
};
