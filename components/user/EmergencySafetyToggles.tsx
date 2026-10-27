'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { Share2, Mic, Smartphone } from 'lucide-react';

export const EmergencySafetyToggles: React.FC = () => {
  const {
    isLiveLocationActive,
    toggleLiveLocation,
    isRecordingSecretAudio,
    toggleSecretAudio,
    setSecuritySettingsModalOpen,
  } = useApp();

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={toggleLiveLocation}
        className={`w-full p-4 rounded-2xl border flex items-center justify-between text-right transition-colors ${
          isLiveLocationActive ? 'bg-emerald-950/20 border-emerald-500/40' : 'bg-surface border-border'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
              isLiveLocationActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-600/10 text-emerald-300'
            }`}
          >
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">موقعیت‌یابی زنده</h4>
            <p className="text-xs text-muted mt-0.5">
              {isLiveLocationActive ? 'فعال — موقعیت با مخاطبین به‌اشتراک گذاشته می‌شود' : 'غیرفعال'}
            </p>
          </div>
        </div>
        <div
          className={`w-11 h-6 rounded-full p-0.5 flex items-center transition-colors ${
            isLiveLocationActive ? 'bg-emerald-600 justify-start' : 'bg-surface-2 justify-end'
          }`}
        >
          <div className="w-5 h-5 rounded-full bg-white shadow-sm" />
        </div>
      </button>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={toggleSecretAudio}
          className={`p-3.5 rounded-2xl border text-right flex flex-col gap-2 ${
            isRecordingSecretAudio ? 'bg-purple-950/30 border-purple-500/40' : 'bg-surface border-border'
          }`}
        >
          <Mic className={`w-5 h-5 ${isRecordingSecretAudio ? 'text-purple-400 animate-pulse' : 'text-muted'}`} />
          <span className="text-xs font-bold text-foreground">ضبط مخفی صدا</span>
          <span className="text-[10px] text-muted">{isRecordingSecretAudio ? 'در حال ضبط…' : 'خاموش'}</span>
        </button>

        <button
          type="button"
          onClick={() => setSecuritySettingsModalOpen(true)}
          className="p-3.5 rounded-2xl border bg-surface border-border text-right flex flex-col gap-2"
        >
          <Smartphone className="w-5 h-5 text-blue-400" />
          <span className="text-xs font-bold text-foreground">سنسور و تنظیمات</span>
          <span className="text-[10px] text-muted">لرزش، بی‌صدا، ضبط SOS</span>
        </button>
      </div>
    </div>
  );
};
