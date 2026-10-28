'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { ShieldAlert, CheckCircle2, Signal, BatteryFull } from 'lucide-react';
import { AppImage } from '@/components/common/AppImage';
import { formatFaNumber } from '@/lib/format/fa';
import { AppIcon } from '@/components/ui/AppIcon';

const HOLD_MS = 3000;
const TICK_MS = 100;

export const CitizenSOSHero: React.FC = () => {
  const {
    sosPhase,
    beginSOSHold,
    cancelSOSHold,
    commitSOS,
    cancelSOS,
    showToast,
  } = useApp();

  const [isHolding, setIsHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [countdown, setCountdown] = useState(3);
  const [gpsLabel, setGpsLabel] = useState('در حال بررسی…');
  const [batteryPercent, setBatteryPercent] = useState(85);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const holdProgressRef = useRef(0);

  const isDispatched = sosPhase === 'dispatched';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('geolocation' in navigator)) {
      setGpsLabel('نامشخص');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      () => setGpsLabel('فعال'),
      () => setGpsLabel('غیرفعال'),
      { timeout: 4000, maximumAge: 60000 }
    );
  }, []);

  useEffect(() => {
    const nav = navigator as Navigator & {
      getBattery?: () => Promise<{ level: number }>;
    };
    nav.getBattery?.().then((b) => setBatteryPercent(Math.round(b.level * 100))).catch(() => {});
  }, []);

  const clearTimers = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  };

  const endHold = () => {
    if (isDispatched) return;
    if (holdProgressRef.current >= 90) {
      clearTimers();
      setIsHolding(false);
      return;
    }
    const releasedEarly = holdProgressRef.current < 90;
    setIsHolding(false);
    setProgress(0);
    holdProgressRef.current = 0;
    setCountdown(3);
    clearTimers();
    cancelSOSHold();
    if (releasedEarly) {
      showToast('برای ارسال SOS دکمه را ۳ ثانیه نگه دارید', 'info');
    }
  };

  const startHold = () => {
    if (isDispatched) return;

    beginSOSHold();
    setIsHolding(true);
    setProgress(0);
    holdProgressRef.current = 0;
    setCountdown(3);

    countdownRef.current = setInterval(() => {
      setCountdown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);

    const step = 100 / (HOLD_MS / TICK_MS);
    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        holdProgressRef.current = next;
        if (next >= 100) {
          clearTimers();
          setIsHolding(false);
          commitSOS();
          return 100;
        }
        return next;
      });
    }, TICK_MS);
  };

  useEffect(() => () => clearTimers(), []);

  return (
    <div className="relative rounded-[32px] overflow-hidden border border-purple-500/20 shadow-2xl bg-surface p-5 text-right">
      <div className="flex items-center justify-between text-[10px] text-muted mb-3 px-0.5">
        <div className="flex items-center gap-1.5">
          <AppIcon icon={Signal} size="xs" className={gpsLabel === 'فعال' ? 'text-emerald-400' : 'text-muted'} />
          <span>GPS: {gpsLabel}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span>باطری: {formatFaNumber(batteryPercent)}٪</span>
          <AppIcon icon={BatteryFull} size="xs" className="text-emerald-400" />
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-l from-elevated via-surface/90 to-transparent z-10 pointer-events-none" />
      <AppImage
        src="/images/aydad_woman_hero_1790625713591.jpg"
        alt=""
        className="absolute left-0 top-0 bottom-0 max-w-[40%] w-full object-cover object-center opacity-40 mix-blend-luminosity filter contrast-125 pointer-events-none"
        fallbackSrc="/images/default-avatar.svg"
      />

      <div className="relative z-20">
        {isDispatched ? (
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <AppIcon icon={CheckCircle2} size="lg" className="text-emerald-400 flex-shrink-0 w-8 h-8" />
              <div>
                <h2 className="text-lg font-black text-foreground">درخواست امداد ارسال شد</h2>
                <p className="text-xs text-muted mt-1">موقعیت و هشدار به مخاطبین امن مخابره شد</p>
              </div>
            </div>
            <button
              type="button"
              onClick={cancelSOS}
              className="w-full py-2.5 rounded-2xl bg-surface-2 hover:bg-elevated text-xs font-bold text-foreground transition-colors border border-border"
            >
              پایان وضعیت اضطراری
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="max-w-[210px]">
              <span className="text-[11px] font-bold text-red-400 bg-red-500/10 px-2.5 py-0.5 rounded-full border border-red-500/20 inline-block mb-1.5">
                وضعیت اضطراری
              </span>
              <h2 className="text-xl font-black text-foreground leading-tight">کمک فوری در مواقع خطر</h2>
              <p className="text-xs text-muted mt-1 font-medium">
                {isHolding
                  ? countdown > 0
                    ? `نگه دارید… ${formatFaNumber(countdown)} ثانیه`
                    : 'در حال ارسال…'
                  : 'با یک لمس طولانی، هشدار فوری ارسال می‌شود'}
              </p>
            </div>

            <button
              type="button"
              className="relative w-20 h-20 rounded-full bg-gradient-to-tr from-[#FF003D] via-[#FF2E55] to-[#FF5B5B] shadow-[0_0_30px_rgba(255,0,61,0.6)] flex flex-col items-center justify-center text-white active:scale-90 transition-transform animate-pulse-sos flex-shrink-0 overflow-hidden"
              onMouseDown={startHold}
              onMouseUp={endHold}
              onMouseLeave={endHold}
              onTouchStart={startHold}
              onTouchEnd={endHold}
            >
              {isHolding && (
                <div
                  className="absolute inset-0 bg-white/25 origin-bottom transition-[height]"
                  style={{ height: `${progress}%`, top: 'auto', bottom: 0 }}
                />
              )}
              <AppIcon icon={ShieldAlert} size="md" className="text-white mb-0.5 relative z-10" />
              <span className="text-xs font-black tracking-widest relative z-10">SOS</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
