'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { Car, ChevronDown, AlertTriangle, ShieldAlert } from 'lucide-react';

export const CarDangerCard: React.FC = () => {
  const { isCarDangerActive, reportCarDanger, toggleCarDanger } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`w-full p-4 rounded-2xl border flex items-center justify-between text-right transition-colors ${
          isCarDangerActive
            ? 'bg-red-950/30 border-red-500/40'
            : 'bg-surface border-border hover:bg-surface-2'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-red-600/20 text-red-400 flex items-center justify-center">
            <Car className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">خطر در خودرو</h4>
            <p className="text-xs text-muted mt-0.5">
              {isCarDangerActive ? 'وضعیت اضطراری فعال است' : 'تصادف یا تهدید در تاکسی / خودرو'}
            </p>
          </div>
        </div>
        <ChevronDown className={`w-5 h-5 text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-20 left-0 right-0 mt-2 p-2 rounded-2xl bg-elevated border border-border shadow-xl space-y-1.5">
          <button
            type="button"
            onClick={() => {
              reportCarDanger('accident');
              setOpen(false);
            }}
            className="w-full flex items-center gap-2 p-3 rounded-xl hover:bg-surface text-right text-xs font-bold text-foreground"
          >
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            گزارش تصادف / سانحه
          </button>
          <button
            type="button"
            onClick={() => {
              reportCarDanger('threat');
              setOpen(false);
            }}
            className="w-full flex items-center gap-2 p-3 rounded-xl hover:bg-surface text-right text-xs font-bold text-foreground"
          >
            <ShieldAlert className="w-4 h-4 text-red-400" />
            گزارش تهدید در خودرو
          </button>
          {isCarDangerActive && (
            <button
              type="button"
              onClick={() => {
                toggleCarDanger();
                setOpen(false);
              }}
              className="w-full p-3 rounded-xl text-xs font-bold text-muted hover:bg-surface"
            >
              غیرفعال کردن وضعیت خودرو
            </button>
          )}
        </div>
      )}
    </div>
  );
};
