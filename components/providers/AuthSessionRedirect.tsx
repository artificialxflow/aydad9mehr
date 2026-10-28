'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { authPaths, isAuthPath, isMarketingPath, roleHomePath } from '@/lib/navigation';

/**
 * Valid session: keep users off login screens and the marketing landing (/).
 */
export function AuthSessionRedirect() {
  const pathname = usePathname();
  const router = useRouter();
  const { authHydrated, isAuthenticated, currentUser } = useApp();

  useEffect(() => {
    if (!authHydrated || !isAuthenticated) return;

    if (isMarketingPath(pathname)) {
      router.replace(roleHomePath(currentUser.role));
      return;
    }

    if (!isAuthPath(pathname)) return;

    const isLawyerRegister = pathname === authPaths.lawyerRegister;
    if (isLawyerRegister && currentUser.role === 'citizen') {
      return;
    }

    router.replace(roleHomePath(currentUser.role));
  }, [authHydrated, isAuthenticated, pathname, currentUser.role, router]);

  return null;
}
