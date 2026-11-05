'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { authPaths, isPublicPath, parsePathname, roleHomePath } from '@/lib/navigation';
import { useApp } from '@/context/AppContext';
import { Shield, Smartphone, Maximize2, User as UserIcon, Scale, Settings, Bell } from 'lucide-react';
import { AppIcon } from '@/components/ui/AppIcon';
import type { UserRole } from '@/types';
import { ThemeToggle } from '@/components/common/ThemeToggle';

export function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const {
    authHydrated,
    isAuthenticated,
    currentRole,
    currentUser,
    setCurrentRole,
    viewDeviceFrame,
    setViewDeviceFrame,
    setNotificationsDrawerOpen,
    notifications,
  } = useApp();

  const unreadCount = notifications.filter((n) => !n.read).length;

  /** Highlight from URL immediately — avoids flash of wrong role before RouteSync. */
  const routeRole = isPublicPath(pathname) ? null : parsePathname(pathname).role;
  const displayRole = routeRole ?? currentRole;

  const switchRole = (role: UserRole) => {
    if (displayRole === role && currentRole === role) return;
    setCurrentRole(role);
    router.push(roleHomePath(role));
  };

  const goHome = () => {
    if (authHydrated && isAuthenticated) {
      router.push(roleHomePath(currentUser.role));
      return;
    }
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-elevated/95 backdrop-blur-md border-b border-purple-500/15 px-3 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={goHome}
          className="flex items-center gap-2.5 text-right min-w-0 shrink"
          title="صفحه ورود آیداد"
        >
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-pink-500 flex items-center justify-center shadow-lg shadow-purple-900/30 shrink-0">
            <AppIcon icon={Shield} size="md" className="text-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-lg font-black tracking-tight text-foreground">آیداد</span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Aydad v2
              </span>
            </div>
            <p className="text-[10px] text-muted hidden sm:block -mt-0.5 truncate">
              سامانه هوشمند امنیت بانوان و شبکه وکلا
            </p>
          </div>
        </button>

        <div className="flex items-center p-1 bg-surface rounded-2xl border border-border text-[10px] sm:text-xs min-w-0 max-w-[52%] sm:max-w-none overflow-x-auto overscroll-x-contain scrollbar-none shrink">
          <button
            type="button"
            onClick={() => switchRole('citizen')}
            className={`px-2 sm:px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1 shrink-0 ${
              displayRole === 'citizen'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <AppIcon icon={UserIcon} size="xs" />
            <span className="hidden sm:inline">اپلیکیشن</span>
            <span>شهروند</span>
          </button>

          <button
            type="button"
            onClick={() => switchRole('lawyer')}
            className={`px-2 sm:px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1 shrink-0 ${
              displayRole === 'lawyer'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <AppIcon icon={Scale} size="xs" />
            <span className="hidden sm:inline">اپلیکیشن</span>
            <span>وکیل</span>
          </button>

          <button
            type="button"
            onClick={() => switchRole('admin')}
            className={`px-2 sm:px-3 py-1.5 rounded-xl font-bold transition-all flex items-center gap-1 shrink-0 ${
              displayRole === 'admin'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-muted hover:text-foreground'
            }`}
          >
            <AppIcon icon={Settings} size="xs" />
            <span className="hidden sm:inline">پنل</span>
            <span>مدیریت</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setNotificationsDrawerOpen(true)}
            className="relative w-9 h-9 rounded-2xl bg-surface hover:bg-foreground/10 border border-border flex items-center justify-center text-muted-2 transition-colors"
            title="اعلان‌ها"
          >
            <AppIcon icon={Bell} size="sm" />
            {unreadCount > 0 && (
              <span
                className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-elevated"
                aria-label={`${unreadCount} اعلان خوانده‌نشده`}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setViewDeviceFrame(!viewDeviceFrame)}
            title={viewDeviceFrame ? 'نمای تمام‌صفحه' : 'نمای گوشی هوشمند'}
            className="hidden lg:flex items-center justify-center w-9 h-9 rounded-2xl bg-surface hover:bg-foreground/10 border border-border text-muted-2 transition-colors"
          >
            {viewDeviceFrame ? (
              <AppIcon icon={Maximize2} size="sm" />
            ) : (
              <AppIcon icon={Smartphone} size="sm" />
            )}
          </button>

          {!authHydrated ? (
            <div
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-surface border border-border"
              aria-hidden
            >
              <div className="w-6 h-6 rounded-full bg-foreground/10 animate-pulse" />
              <span className="text-xs font-bold text-transparent hidden sm:block select-none">···</span>
            </div>
          ) : (
            <Link
              href={authPaths.login}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-2xl bg-surface hover:bg-surface-2 border border-border transition-colors min-w-0"
            >
              <div className="w-6 h-6 rounded-full bg-purple-500/30 text-purple-300 flex items-center justify-center text-xs font-bold shrink-0">
                {currentUser?.name?.charAt(0) || 'ک'}
              </div>
              <span className="text-xs font-bold text-foreground hidden sm:block truncate max-w-[80px]">
                {currentUser?.name || 'ورود'}
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
