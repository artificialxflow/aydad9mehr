'use client';

import { useEffect, useRef } from 'react';
import { useApp } from '@/context/AppContext';
import { fetchSessionUser } from '@/lib/auth/client';

export function AuthBootstrap() {
  const { applySessionFromApi } = useApp();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    fetchSessionUser()
      .then((user) => {
        if (user) applySessionFromApi(user);
      })
      .catch(() => {
        /* ignore */
      });
  }, [applySessionFromApi]);

  return null;
}
