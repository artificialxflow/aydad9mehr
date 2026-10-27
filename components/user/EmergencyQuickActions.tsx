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
  PersonRunning,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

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
  { id: 'stalking', label: 'تعقیب می‌شوم', icon: PersonRunning, className: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
];

export const EmergencyQuickActions: React.FC = () => {
  const { addEmergencyEvent, showToast, setSilentSOS } = useApp();
  const [busy, setBusy] = useState<string | null>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  const withBusy = async (id: string, fn: () => void) => {
    if (busy) return;
    setBusy(id);
    try {
      fn();
    } finally {
      setTimeout(() => setBusy(null), 600);
    }
  };

  const handleMedia = (kind: 'camera' | 'video', file?: File) => {
    if (!file) return;
    addEmergencyEvent(
      kind === 'camera' ? 'IMAGE' : 'AUDIO',
      kind === 'camera' ? 'ارسال تصویر اضطراری' : 'ارسال ویدئو اضطراری',
      `فایل mock: ${file.name}`,
      'high'
    );
    showToast('هشدار ثبت شد؛ مخاطبین امن از طریق پیامک مطلع شدند', 'success');
  };

  const runAction = (id: string) => {
    if (id === 'location') {
      withBusy(id, () => {
        addEmergencyEvent('LOCATION', 'ارسال موقعیت مکانی', 'موقعیت فعلی به مخاطبین امن ارسال شد', 'high');
        showToast('موقعیت مکانی ارسال شد', 'success');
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
    if (id === 'elderly') {
      withBusy(id, () => {
        addEmergencyEvent('THREAT', 'کمک فوری سالمندان', 'درخواست کمک برای سالمند', 'critical');
        showToast('هشدار کمک سالمندان ثبت شد', 'danger');
      });
      return;
    }
    if (id === 'women') {
      withBusy(id, () => {
        addEmergencyEvent('THREAT', 'بانوان (خشونت خانگی)', 'درخواست کمک اضطراری بانوان', 'critical');
        showToast('هشدار بانوان ثبت شد', 'danger');
      });
      return;
    }
    if (id === 'students') {
      withBusy(id, () => {
        addEmergencyEvent('THREAT', 'کمک دانش‌آموزان', 'درخواست کمک برای دانش‌آموز', 'critical');
        showToast('هشدار دانش‌آموزان ثبت شد', 'danger');
      });
      return;
    }
    if (id === 'silent') {
      withBusy(id, () => {
        setSilentSOS(true);
        addEmergencyEvent('SOS', 'هشدار بی‌صدا', 'فعال‌سازی حالت بی‌صدا برای هشدار بعدی', 'medium');
        showToast('حالت هشدار بی‌صدا برای SOS بعدی فعال شد', 'info');
      });
      return;
    }
    if (id === 'evidence') {
      withBusy(id, () => {
        addEmergencyEvent('AUDIO', 'ثبت مدرک', 'ثبت مدرک و مستندات در وضعیت اضطراری', 'high');
        showToast('مدرک در پرونده امنیتی ثبت شد', 'success');
      });
      return;
    }
    if (id === 'stalking') {
      withBusy(id, () => {
        addEmergencyEvent('THREAT', 'من تعقیب می‌شوم', 'کاربر وضعیت تعقیب را اعلام کرد', 'critical');
        showToast('هشدار تعقیب ثبت و به مخاطبین ارسال شد', 'danger');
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
          if (file) withBusy('video', () => handleMedia('video', file));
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
          if (file) withBusy('camera', () => handleMedia('camera', file));
        }}
      />
      {renderGrid('دکمه‌های اضطراری', sendActions)}
      {renderGrid('گروه‌های پرریسک', riskActions)}
      {renderGrid('سایر هشدارها', otherActions)}
    </div>
  );
};
