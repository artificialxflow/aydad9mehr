'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { isPublicPath, parsePathname } from '@/lib/navigation';

export function RouteSync() {
  const pathname = usePathname();
  const { authHydrated, currentRole, syncRoleFromRoute } = useApp();

  useEffect(() => {
    if (!authHydrated) return;
    if (isPublicPath(pathname)) return;

    const parsed = parsePathname(pathname);
    if (!parsed.role) return;

    if (parsed.role !== currentRole) {
      syncRoleFromRoute(parsed.role);
    }
  }, [pathname, authHydrated, currentRole, syncRoleFromRoute]);

  return null;
}
