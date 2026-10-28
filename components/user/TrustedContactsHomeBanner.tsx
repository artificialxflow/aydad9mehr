'use client';

import Link from 'next/link';
import { Users, AlertTriangle } from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';

type Props = {
  visible: boolean;
};

/** فقط وقتی کاربر لاگین است و هنوز مخاطب امن ندارد */
export function TrustedContactsHomeBanner({ visible }: Props) {
  if (!visible) return null;

  return (
    <Link
      href="/profile"
      className="block rounded-2xl border-2 border-amber-500/50 bg-amber-500/10 p-4 text-right shadow-lg shadow-amber-950/20 active:scale-[0.99] transition-transform"
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-2xl bg-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
          <AppIcon icon={AlertTriangle} size="md" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-amber-200">مخاطب اضطراری تعریف نکرده‌اید</p>
          <p className="text-[11px] text-amber-100/80 mt-1 leading-relaxed">
            بدون حداقل یک مخاطب امن، SOS فقط در اپ ثبت می‌شود و پیامک/بله به کسی نمی‌رود. همین الان یک نفر را
            اضافه کنید.
          </p>
          <span className="inline-flex items-center gap-1.5 mt-2.5 text-xs font-bold text-amber-300">
            <AppIcon icon={Users} size="sm" />
            افزودن مخاطب در پروفایل
          </span>
        </div>
      </div>
    </Link>
  );
}
