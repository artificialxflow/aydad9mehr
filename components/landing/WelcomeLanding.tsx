'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Shield, ChevronLeft } from 'lucide-react';
import { authPaths } from '@/lib/navigation';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { EnamadTrustSeal } from '@/components/common/EnamadTrustSeal';

export function WelcomeLanding() {
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-x-clip flex flex-col">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom,_rgba(236,72,153,0.12),_transparent_50%)]" />

      <header className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-900/40">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="leading-tight">
            <div className="text-lg font-black tracking-tight text-foreground">آیداد</div>
            <div className="text-[11px] text-muted font-medium">Aydad</div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <p className="text-xs sm:text-sm text-muted-2 font-medium">امنیت در کنار شما</p>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-5 pb-8 pt-5 sm:px-8">
        <div className="relative w-full max-w-md aspect-[4/5] max-h-[42vh] sm:max-h-[48vh] rounded-[2rem] overflow-hidden shadow-[0_30px_80px_rgba(0,0,0,0.55)] border border-border shrink-0">
          <Image
            src="/images/aydad_woman_hero_1790625713591.jpg"
            alt="آیداد"
            fill
            priority
            className="object-cover object-[center_18%]"
            sizes="(max-width: 768px) 100vw, 448px"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
        </div>

        <div className="w-full max-w-md mt-7 sm:mt-8 text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-snug">
            <span className="bg-gradient-to-l from-foreground via-purple-400 to-pink-500 bg-clip-text text-transparent">
              آرامش
            </span>
            <span className="text-foreground">، حق همه</span>
          </h1>
          <p className="text-sm sm:text-base text-muted leading-7 px-1">
            آیداد؛ همراه هوشمند شما در هر لحظه و هر مکان
          </p>
        </div>

        <div className="w-full max-w-md mt-7 space-y-3">
          <Link
            href={authPaths.login}
            className="w-full h-12 rounded-full bg-gradient-to-l from-purple-700 via-fuchsia-600 to-pink-500 text-white font-bold text-sm shadow-[0_12px_40px_rgba(192,38,211,0.35)] hover:brightness-110 transition flex items-center justify-center gap-2"
          >
            <span>ورود / شروع</span>
            <ChevronLeft className="w-4 h-4" />
          </Link>

          <a
            href="#features"
            className="w-full h-12 rounded-full border border-border-strong bg-foreground/5 hover:bg-foreground/10 text-foreground font-bold text-sm transition flex items-center justify-center"
          >
            مشاهده امکانات
          </a>
        </div>

        <section
          id="features"
          className="w-full max-w-md mt-10 space-y-3 text-right scroll-mt-8"
        >
          <h2 className="text-sm font-bold text-foreground/90">امکانات اصلی آیداد</h2>
          <div className="grid gap-2.5">
            {[
              'هشدار اضطراری SOS و اطلاع به مخاطبان امن',
              'نقشه مکان‌های امن و گزارش خطر',
              'مشاوره و همکاری با وکلا',
              'دستیار هوشمند حقوقی و پشتیبانی ۲۴ ساعته',
            ].map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-border bg-foreground/[0.04] px-4 py-3 text-xs text-muted-2 leading-6"
              >
                {item}
              </div>
            ))}
          </div>
          <Link
            href={authPaths.lawyerRegister}
            className="w-full mt-2 block text-center text-xs text-blue-300 hover:text-blue-200 font-bold py-2"
          >
            وکیل هستید؟ درخواست عضویت
          </Link>
          <Link
            href="/blog"
            className="w-full block text-center text-xs text-purple-300 hover:text-purple-200 font-bold py-1"
          >
            وبلاگ و آموزش ایمنی
          </Link>
        </section>
      </main>

      <footer className="relative z-10 mt-auto border-t border-border px-5 py-6 sm:px-8">
        <div className="mx-auto max-w-md flex flex-col items-center gap-3 text-center min-w-0">
          <p className="text-[11px] text-muted leading-relaxed">
            آیداد — امنیت هوشمند برای شما
          </p>
          <Link href="/blog" className="text-[11px] text-purple-300 font-bold">
            وبلاگ آیداد
          </Link>
          <EnamadTrustSeal />
        </div>
      </footer>
    </div>
  );
}
