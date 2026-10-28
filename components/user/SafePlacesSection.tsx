'use client';

import React, { useState } from 'react';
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

const safePlacesList: {
  id: string;
  name: string;
  category: string;
  distance: string;
  rating: number;
  phone: string;
  icon: LucideIcon;
  color: string;
}[] = [
  {
    id: 'p-1',
    name: 'ایستگاه پلیس ۱۰۳ ونک',
    category: 'کلانتری و پلیس',
    distance: '۱.۲ کیلومتر',
    rating: 4.9,
    phone: '110',
    icon: Shield,
    color: 'bg-blue-600/20 text-blue-400',
  },
  {
    id: 'p-2',
    name: 'داروخانه شبانه‌روزی میرداماد',
    category: 'داروخانه شبانه‌روزی',
    distance: '۱.۵ کیلومتر',
    rating: 4.8,
    phone: '02122223344',
    icon: Cross,
    color: 'bg-emerald-600/20 text-emerald-400',
  },
  {
    id: 'p-3',
    name: 'مرکز بهداشت و درمان مطهری',
    category: 'بیمارستان و اورژانس',
    distance: '۲.۳ کیلومتر',
    rating: 4.7,
    phone: '115',
    icon: Building2,
    color: 'bg-purple-600/20 text-purple-400',
  },
  {
    id: 'p-4',
    name: 'مجموعه امن و خانه حمایت بانوان',
    category: 'اورژانس اجتماعی بهزیستی',
    distance: '۲.۸ کیلومتر',
    rating: 4.9,
    phone: '123',
    icon: HeartHandshake,
    color: 'bg-pink-600/20 text-pink-400',
  },
];

export const SafePlacesSection: React.FC = () => {
  const [expanded, setExpanded] = useState(true);
  const [selectedMapFilter, setSelectedMapFilter] = useState<'nearby' | 'all'>('nearby');

  return (
    <section id="safe-places" className="scroll-mt-4 space-y-3">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between text-right"
      >
        <div className="flex items-center gap-2">
          <AppIcon icon={MapPin} size="sm" className="text-purple-400" />
          <h3 className="text-sm font-bold text-foreground">مکان‌های امن نزدیک شما</h3>
        </div>
        <AppIcon icon={ChevronDown} size="md" className={`text-muted transition-transform ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="space-y-3">
          <div className="flex items-center justify-end gap-1.5 p-1 bg-surface rounded-xl border border-border text-xs w-fit mr-0 ml-auto">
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

          <div className="space-y-2">
            {safePlacesList.map((place) => {
              const Icon = place.icon;
              return (
                <div
                  key={place.id}
                  className="p-3 rounded-2xl bg-surface border border-border flex items-center justify-between text-right"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${place.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-foreground">{place.name}</h5>
                      <span className="text-[10px] text-muted">{place.category}</span>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-purple-400 tabular-nums">
                        <span>{place.distance}</span>
                        <AppIcon icon={Star} size="xs" className="fill-amber-400 text-amber-400" />
                        <span>{formatFaRating(place.rating)}</span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={`tel:${place.phone}`}
                    className="p-2 rounded-xl bg-elevated border border-border text-purple-400"
                    aria-label="تماس"
                  >
                    <AppIcon icon={PhoneCall} size="sm" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
