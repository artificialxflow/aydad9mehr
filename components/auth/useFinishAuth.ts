'use client';

import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { roleHomePath } from '@/lib/navigation';
import type { ApiAuthUser } from '@/lib/auth/user-map';

export function useFinishAuth() {
  const router = useRouter();
  const { applySessionFromApi } = useApp();

  return (apiUser: ApiAuthUser) => {
    applySessionFromApi(apiUser);
    router.push(roleHomePath(apiUser.role));
  };
}
