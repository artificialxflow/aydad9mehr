'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { roleHomePath } from '@/lib/navigation';
import type { UserRole } from '@/types';

export function useFinishAuth() {
  const router = useRouter();
  const { setIsAuthenticated, syncRoleFromRoute } = useApp();

  return (role: UserRole) => {
    setIsAuthenticated(true);
    syncRoleFromRoute(role);
    router.push(roleHomePath(role));
  };
}
