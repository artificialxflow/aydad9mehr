'use client';

import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { fetchSessionUser } from '@/lib/auth/client';

export function AuthBootstrap() {
  const { applySessionFromApi, applyGuestDemoState, completeAuthHydration } = useApp();

  useEffect(() => {
    let cancelled = false;

    fetchSessionUser()
      .then((user) => {
        if (cancelled) return;
        if (user) {
          applySessionFromApi(user);
        } else {
          applyGuestDemoState();
        }
      })
      .catch(() => {
        if (!cancelled) {
          applyGuestDemoState();
        }
      })
      .finally(() => {
        if (!cancelled) {
          completeAuthHydration();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applySessionFromApi, applyGuestDemoState, completeAuthHydration]);

  return null;
}
