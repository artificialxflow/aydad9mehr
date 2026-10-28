'use client';

import { WelcomeLanding } from '@/components/landing/WelcomeLanding';
import { useApp } from '@/context/AppContext';

export default function LandingPage() {
  const { authHydrated, isAuthenticated } = useApp();

  if (!authHydrated) {
    return <div className="min-h-screen bg-background" aria-busy="true" aria-label="در حال بارگذاری" />;
  }

  if (isAuthenticated) {
    return null;
  }

  return <WelcomeLanding />;
}
