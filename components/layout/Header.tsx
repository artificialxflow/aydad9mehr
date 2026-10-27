'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authPaths } from '@/lib/navigation';
import { useApp } from '@/context/AppContext';
import {
  Shield,
  Smartphone,
  Maximize2,
  User as UserIcon,
  Scale,
  Settings,
  Bell,
} from 'lucide-react';
import { roleHomePath } from '@/lib/navigation';
import type { UserRole } from '@/types';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function Header() {
  const router = useRouter();
  const {
    currentRole,
    currentUser,
    setCurrentRole,
    viewDeviceFrame,
    setViewDeviceFrame,
    setNotificationsDrawerOpen,
    notifications,
  } = useApp();

  const unreadCount = notifications.filter((n) => !n.read).length;

  const switchRole = (role: UserRole) => {
    if (role === currentRole) return;
    setCurrentRole(role);
    router.push(roleHomePath(role));
  };

  return (
    <header className="sticky top-0 z-40 bg-elevated/95 backdrop-blur-md border-b border-purple-500/15 px-3 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2.5 text-right"
          title="صفحه ورود آیداد"
        >
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-900/30">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-foreground">آیداد</span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Aydad v2
              </span>
            </div>
            <p className="text-[10px] text-muted hidden sm:block -mt-0.5">
              سامانه هوشمند امنیت بانوان و شبکه فریلنسری وکلا
            </p>
          </div>
        </button>

        <div className="flex items-center p-1 bg-surface rounded-2xl border border-border text-xs">
          <button
            onClick={() => switchRole('citizen')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'citizen'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <UserIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">اپلیکیشن</span>
            <span>شهروند</span>
          </button>

          <button
            onClick={() => switchRole('lawyer')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'lawyer'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">اپلیکیشن</span>
            <span>وکیل فریلنسر</span>
          </button>

          <button
            onClick={() => switchRole('admin')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              currentRole === 'admin'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">پنل</span>
            <span>مدیریت</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setNotificationsDrawerOpen(true)}
            className="relative w-9 h-9 rounded-2xl bg-surface hover:bg-foreground/10 border border-border flex items-center justify-center text-muted-2 transition-colors"
            title="اعلان‌ها"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setViewDeviceFrame(!viewDeviceFrame)}
            title={viewDeviceFrame ? 'نمای تمام‌صفحه' : 'نمای گوشی هوشمند'}
            className="hidden lg:flex items-center justify-center w-9 h-9 rounded-2xl bg-surface hover:bg-foreground/10 border border-border text-muted-2 transition-colors"
          >
            {viewDeviceFrame ? <Maximize2 className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
          </button>

          <Link
            href={authPaths.login}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-surface hover:bg-surface-2 border border-border transition-colors"
          >
            <div className="w-6 h-6 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-xs font-bold">
              {currentUser?.name?.charAt(0) || 'ک'}
            </div>
            <span className="text-xs font-bold text-foreground hidden sm:block truncate max-w-[80px]">
              {currentUser?.name || 'ورود'}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
