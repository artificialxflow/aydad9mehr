import Link from 'next/link';
import { BALE_BOT_WEB_URL } from '@/lib/constants/bale';
import {
  BALE_GUIDE_FOOTNOTE,
  BALE_GUIDE_INTRO,
  BALE_GUIDE_STEPS,
  BALE_FAQ_HOW_SEND_A,
} from '@/lib/copy/baleGuide';
import { citizenPaths } from '@/lib/navigation';
import { EnamadTrustSeal } from '@/components/common/EnamadTrustSeal';
import { Shield, ChevronLeft } from 'lucide-react';

export const metadata = {
  title: 'چگونه کار می‌کند | آیداد',
  description: 'راهنمای مخاطبین امن، بله، SOS و خدمات حقوقی آیداد',
};

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-elevated text-foreground pb-16">
      <header className="sticky top-0 z-30 border-b border-border bg-elevated/95 backdrop-blur px-3.5 py-3">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <Link
            href="/"
            className="p-2 rounded-xl text-muted hover:text-foreground"
            aria-label="بازگشت"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div className="flex items-center gap-2 min-w-0">
            <Shield className="w-5 h-5 text-purple-400 shrink-0" />
            <h1 className="text-sm font-bold truncate">چگونه آیداد کار می‌کند</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-3.5 pt-6 space-y-6 text-right">
        <section className="rounded-2xl border border-purple-500/25 bg-surface p-4 space-y-2">
          <h2 className="text-sm font-bold text-purple-300">۱. ورود و مخاطبین امن</h2>
          <p className="text-xs text-muted-2 leading-relaxed">
            با شماره موبایل وارد شوید. در{' '}
            <Link href={citizenPaths.profile} className="text-purple-400 underline-offset-2 hover:underline">
              پروفایل
            </Link>{' '}
            حداکثر پنج مخاطب اضافه کنید. پیامک هشدار همیشه ارسال می‌شود؛ برای بله، شناسه عددی چت از بازو لازم است.
          </p>
        </section>

        <section className="rounded-2xl border border-sky-500/25 bg-surface p-4 space-y-3">
          <h2 className="text-sm font-bold text-sky-300">۲. فعال‌سازی بله برای مخاطب</h2>
          <p className="text-xs text-muted-2 leading-relaxed">{BALE_GUIDE_INTRO}</p>
          <ol className="text-xs text-muted-2 space-y-2 list-decimal list-inside">
            {BALE_GUIDE_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="text-[11px] text-muted leading-relaxed">{BALE_GUIDE_FOOTNOTE}</p>
          <a
            href={BALE_BOT_WEB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-bold text-sky-400 underline-offset-2 hover:underline"
          >
            باز کردن بازوی بله
          </a>
        </section>

        <section className="rounded-2xl border border-red-500/25 bg-surface p-4 space-y-2">
          <h2 className="text-sm font-bold text-red-300">۳. SOS و اقدامات سریع</h2>
          <p className="text-xs text-muted-2 leading-relaxed">
            دکمه SOS در خانه موقعیت و هشدار را به مخاطبین فعال می‌فرستد. از بخش امنیت می‌توانید موقعیت، تصویر، ویدئو
            یا انواع هشدار (بانوان، سالمندان، تعقیب و …) را نیز ارسال کنید.
          </p>
          <p className="text-[11px] text-muted">{BALE_FAQ_HOW_SEND_A}</p>
        </section>

        <section className="rounded-2xl border border-emerald-500/25 bg-surface p-4 space-y-2">
          <h2 className="text-sm font-bold text-emerald-300">۴. وکیل و خدمات</h2>
          <p className="text-xs text-muted-2 leading-relaxed">
            در تب خدمات وکیل تأیید‌شده انتخاب کنید، مشاوره رزرو کنید یا پرونده فریلنس ثبت کنید تا پیشنهاد قیمت دریافت
            کنید.
          </p>
        </section>

        <Link
          href="/auth"
          className="block w-full text-center py-3 rounded-2xl bg-purple-600 text-white text-sm font-bold"
        >
          ورود / ثبت‌نام
        </Link>
      </main>

      <footer className="mt-10 border-t border-border px-3.5 py-6">
        <div className="max-w-md mx-auto flex flex-col items-center gap-3 text-center min-w-0">
          <p className="text-[11px] text-muted">آیداد — امنیت هوشمند برای شما</p>
          <EnamadTrustSeal />
        </div>
      </footer>
    </div>
  );
}
