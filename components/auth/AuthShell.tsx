'use client';

import Link from 'next/link';
import { Shield, ChevronRight } from 'lucide-react';
import { AuthPageGuard } from '@/components/auth/AuthPageGuard';

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.18),_transparent_55%)]" />
      <header className="relative z-10 px-5 pt-6 flex items-center justify-between max-w-lg mx-auto w-full">
        <Link
          href="/"
          className="flex items-center gap-2 text-muted hover:text-foreground text-xs font-medium transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
          بازگشت
        </Link>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-fuchsia-600 to-pink-500 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-black text-sm">آیداد</span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center p-4 pb-10">
        <div className="w-full max-w-md bg-surface rounded-[1.75rem] p-5 sm:p-6 border border-purple-500/25 shadow-[0_30px_80px_rgba(0,0,0,0.45)] text-right">
          <h1 className="text-lg font-bold text-foreground mb-1">{title}</h1>
          <p className="text-xs text-muted-2 mb-5 leading-6">{subtitle}</p>
          <AuthPageGuard>{children}</AuthPageGuard>
        </div>
      </main>
    </div>
  );
}
