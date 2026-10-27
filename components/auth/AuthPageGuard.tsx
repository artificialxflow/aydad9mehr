'use client';

import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { authPaths, isAuthPath } from '@/lib/navigation';

/** جلوگیری از فلش فرم ورود وقتی سشن معتبر است */
export function AuthPageGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { authHydrated, isAuthenticated, currentUser } = useApp();

  if (!isAuthPath(pathname)) {
    return <>{children}</>;
  }

  const lawyerFlow =
    pathname === authPaths.lawyerRegister && currentUser.role === 'citizen';

  if (!authHydrated) {
    return (
      <p className="text-center text-xs text-muted py-8" aria-live="polite">
        در حال بررسی ورود...
      </p>
    );
  }

  if (isAuthenticated && !lawyerFlow) {
    return (
      <p className="text-center text-xs text-muted py-8" aria-live="polite">
        در حال انتقال به حساب شما...
      </p>
    );
  }

  return <>{children}</>;
}
