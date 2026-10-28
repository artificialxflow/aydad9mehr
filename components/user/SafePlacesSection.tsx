'use client';

import React, { useEffect, useState } from 'react';
import {
  Shield,
  Cross,
  Building2,
  HeartHandshake,
  Star,
  PhoneCall,
  ChevronDown,
  MapPin,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { formatFaRating } from '@/lib/format/fa';
import { AppIcon } from '@/components/ui/AppIcon';
import { fetchSafePlaces, toggleSafePlaceFavoriteApi } from '@/lib/part3/client';
import type { SafePlaceUi } from '@/lib/safe-places/mappers';
import { useApp } from '@/context/AppContext';

function iconForCategory(category: string): { icon: LucideIcon; color: string } {
  if (category.includes('پلیس') || category.includes('کلانتری')) {
    return { icon: Shield, color: 'bg-blue-600/20 text-blue-400' };
  }
  if (category.includes('دارو')) {
    return { icon: Cross, color: 'bg-emerald-600/20 text-emerald-400' };
  }
  if (category.includes('بیمار') || category.includes('اورژانس')) {
    return { icon: Building2, color: 'bg-purple-600/20 text-purple-400' };
  }
  return { icon: HeartHandshake, color: 'bg-pink-600/20 text-pink-400' };
}

export const SafePlacesSection: React.FC = () => {
  const { isAuthenticated, showToast } = useApp();
  const [expanded, setExpanded] = useState(true);
  const [selectedMapFilter, setSelectedMapFilter] = useState<'nearby' | 'all'>('nearby');
  const [places, setPlaces] = useState<SafePlaceUi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetchSafePlaces()
      .then(setPlaces)
      .catch(() => setPlaces([]))
      .finally(() => setLoading(false));
  }, []);

  const toggleFavorite = (place: SafePlaceUi) => {
    if (!isAuthenticated) {
      showToast('برای ذخیره علاقه‌مندی وارد حساب شوید', 'info');
      return;
    }
    const next = !place.isFavorite;
    void toggleSafePlaceFavoriteApi(place.id, next)
      .then(() => {
        setPlaces((prev) =>
          prev.map((p) => (p.id === place.id ? { ...p, isFavorite: next } : p)),
        );
      })
      .catch((err: Error) => showToast(err.message, 'danger'));
  };

  const visible =
    selectedMapFilter === 'all' ? places : places.slice(0, 6);

  return (
    <section id="safe-places" className="scroll-mt-4 space-y-3 min-w-0">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between text-right min-w-0"
      >
        <div className="flex items-center gap-2 min-w-0">
          <AppIcon icon={MapPin} size="sm" className="text-purple-400 shrink-0" />
          <h3 className="text-sm font-bold text-foreground truncate">مکان‌های امن نزدیک شما</h3>
        </div>
        <AppIcon
          icon={ChevronDown}
          size="md"
          className={`text-muted transition-transform shrink-0 ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="space-y-3 min-w-0">
          <div className="flex items-center justify-end gap-1.5 p-1 bg-surface rounded-xl border border-border text-xs w-fit mr-0 ml-auto max-w-full">
            <button
              type="button"
              onClick={() => setSelectedMapFilter('nearby')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                selectedMapFilter === 'nearby' ? 'bg-blue-600 text-white shadow-sm' : 'text-muted'
              }`}
            >
              نزدیک من
            </button>
            <button
              type="button"
              onClick={() => setSelectedMapFilter('all')}
              className={`px-3 py-1 rounded-lg font-bold transition-all ${
                selectedMapFilter === 'all' ? 'bg-blue-600 text-white shadow-sm' : 'text-muted'
              }`}
            >
              همه شهرها
            </button>
          </div>

          <div className="relative w-full h-44 rounded-3xl overflow-hidden border border-purple-500/20 bg-elevated shadow-xl">
            <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#8B5CF6_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-6 h-6 rounded-full bg-purple-600 border-2 border-white shadow-[0_0_15px_#8B5CF6] flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
              <span className="text-[9px] font-bold bg-elevated/90 text-foreground px-2 py-0.5 rounded-full border border-purple-500/40 mt-1">
                موقعیت شما
              </span>
            </div>
          </div>

          {loading && (
            <p className="text-[11px] text-muted text-center py-2">در حال بارگذاری مکان‌ها...</p>
          )}

          {!loading && visible.length === 0 && (
            <p className="text-[11px] text-amber-400/90 text-center py-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3">
              هنوز مکانی در پایگاه داده نیست. روی سرور `npm run db:seed-safe-places` را اجرا کنید.
            </p>
          )}

          <div className="space-y-2">
            {visible.map((place) => {
              const { icon: PlaceIcon, color } = iconForCategory(place.category);
              return (
                <div
                  key={place.id}
                  className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between text-right gap-2 min-w-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${color}`}>
                      <AppIcon icon={PlaceIcon} size="md" />
                    </div>
                    <div className="min-w-0">
                      <h5 className="text-xs font-bold text-foreground truncate">{place.name}</h5>
                      <span className="text-[10px] text-muted block truncate">{place.category}</span>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-purple-400 tabular-nums">
                        <AppIcon icon={Star} size="xs" className="fill-amber-400 text-amber-400" />
                        <span>{formatFaRating(place.rating)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(place)}
                      className={`p-2 rounded-xl border ${
                        place.isFavorite
                          ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
                          : 'border-border bg-elevated text-muted'
                      }`}
                      aria-label="علاقه‌مندی"
                    >
                      <AppIcon icon={Star} size="sm" className={place.isFavorite ? 'fill-current' : ''} />
                    </button>
                    {place.phone && (
                      <a
                        href={`tel:${place.phone}`}
                        className="p-2 rounded-xl bg-elevated border border-border text-purple-400"
                        aria-label="تماس"
                      >
                        <AppIcon icon={PhoneCall} size="sm" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
