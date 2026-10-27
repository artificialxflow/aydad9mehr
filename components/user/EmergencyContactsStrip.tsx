'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { Shield, MessageSquare, Phone, Users, Scale } from 'lucide-react';

export const EmergencyContactsStrip: React.FC = () => {
  const router = useRouter();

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
        () => send('هشدار اضطراری')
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
      label: 'مخاطبین امن',
      icon: Users,
      className: 'bg-gray-500 text-white',
      onClick: () => router.push('/profile'),
    },
    {
      id: 'consult',
      label: 'مشاوره حقوقی',
      icon: Scale,
      className: 'bg-blue-500 text-white',
      onClick: () => router.push('/services'),
    },
  ];

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-bold text-muted">تماس‌های فوری</h4>
      <div className="grid grid-cols-3 gap-2">
        {items.slice(0, 3).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`${item.className} min-h-[72px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-md active:scale-95 transition-transform`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {items.slice(3).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.onClick}
              className={`${item.className} min-h-[64px] rounded-xl p-2 flex flex-col items-center justify-center gap-1 shadow-md active:scale-95 transition-transform`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[9px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
