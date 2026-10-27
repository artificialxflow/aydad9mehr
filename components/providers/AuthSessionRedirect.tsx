'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { authPaths, isAuthPath, roleHomePath } from '@/lib/navigation';

/**
 * If session cookie is valid, keep users off login screens (e.g. reopening /auth).
 */
export function AuthSessionRedirect() {
  const pathname = usePathname();
  const router = useRouter();
  const { authHydrated, isAuthenticated, currentUser } = useApp();

  useEffect(() => {
    if (!authHydrated || !isAuthenticated) return;
    if (!isAuthPath(pathname)) return;

    const isLawyerRegister = pathname === authPaths.lawyerRegister;
    if (isLawyerRegister && currentUser.role === 'citizen') {
      return;
    }

    router.replace(roleHomePath(currentUser.role));
  }, [authHydrated, isAuthenticated, pathname, currentUser.role, router]);

  return null;
}
