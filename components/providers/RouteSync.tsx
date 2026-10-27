'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { isPublicPath, parsePathname } from '@/lib/navigation';

export function RouteSync() {
  const pathname = usePathname();
  const { currentRole, syncRoleFromRoute } = useApp();

  useEffect(() => {
    if (isPublicPath(pathname)) return;

    const parsed = parsePathname(pathname);
    if (!parsed.role) return;

    if (parsed.role !== currentRole) {
      syncRoleFromRoute(parsed.role);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync role from URL only
  }, [pathname]);

  return null;
}
