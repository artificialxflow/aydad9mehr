'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Shield, MessageSquare, Phone, Users, Scale } from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';

type Props = {
  trustedContactsCount?: number;
};

export const EmergencyContactsStrip: React.FC<Props> = ({ trustedContactsCount = 0 }) => {
  const router = useRouter();
  const needsContacts = trustedContactsCount === 0;

  const sendPoliceSms = () => {
    const send = (body: string) => {
      window.location.href = `sms:110?body=${encodeURIComponent(body)}`;
    };
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          send(`هشدار اضطراری - موقعیت: https://www.google.com/maps?q=${latitude},${longitude}`);
        },
        () => send('هشدار اضطراری'),
      );
    } else {
      send('هشدار اضطراری');
    }
  };

  const callWithConfirm = (tel: string, label: string) => {
    if (window.confirm(`آیا می‌خواهید با ${label} تماس بگیرید؟`)) {
      window.location.href = `tel:${tel}`;
    }
  };

  const goProfileContacts = () => router.push('/profile');

  const items = [
    {
      id: 'police',
      label: 'تماس ۱۱۰',
      icon: Shield,
      className: 'bg-red-600 text-white',
      onClick: () => callWithConfirm('110', 'پلیس (۱۱۰)'),
    },
    {
      id: 'sms',
      label: 'پیامک ۱۱۰',
      icon: MessageSquare,
      className: 'bg-red-700 text-white',
      onClick: sendPoliceSms,
    },
    {
      id: '125',
      label: 'تماس ۱۲۵',
      icon: Phone,
      className: 'bg-red-600 text-white',
      onClick: () => callWithConfirm('125', 'اورژانس (۱۲۵)'),
    },
    {
      id: 'contacts',
      label: needsContacts ? 'تعریف مخاطب امن' : 'مخاطبین امن',
      icon: Users,
      className: needsContacts
        ? 'bg-amber-500 text-amber-950 ring-2 ring-amber-300/80 col-span-2'
        : 'bg-purple-600 text-white',
      onClick: goProfileContacts,
      wide: needsContacts,
    },
    {
      id: 'consult',
      label: 'مشاوره حقوقی',
      icon: Scale,
      className: 'bg-blue-500 text-white',
      onClick: () => router.push('/services'),
      hideWhenNeedsContacts: true,
    },
  ];

  const primary = items.slice(0, 3);
  const secondary = items.slice(3).filter((item) => !(needsContacts && item.hideWhenNeedsContacts));

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-bold text-muted">تماس‌های فوری و مخاطبین امن</h4>
      <div className="grid grid-cols-3 gap-2">
        {primary.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`${item.className} min-h-[72px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-md active:scale-95 transition-transform`}
            >
              <AppIcon icon={Icon} size="sm" />
              <span className="text-[9px] font-bold text-center leading-tight">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className={`grid gap-2 ${needsContacts ? 'grid-cols-1' : 'grid-cols-2'}`}>
        {secondary.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`${item.className} min-h-[64px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-md active:scale-95 transition-transform ${
                item.wide ? 'min-h-[56px] flex-row gap-2 px-4' : ''
              }`}
            >
              <AppIcon icon={Icon} size="sm" />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
