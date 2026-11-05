'use client';

import { WelcomeLanding } from '@/components/landing/WelcomeLanding';
import { useApp } from '@/context/AppContext';

export default function LandingPage() {
  const { authHydrated, isAuthenticated } = useApp();

  if (!authHydrated) {
    return (
      <div
        className="min-h-screen bg-background flex items-center justify-center px-4"
        aria-busy="true"
        aria-label="در حال بارگذاری"
      >
        <p className="text-xs text-muted" aria-live="polite">
          در حال بارگذاری...
        </p>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <p className="text-xs text-muted" aria-live="polite">
          در حال انتقال به حساب شما...
        </p>
      </div>
    );
  }

  return <WelcomeLanding />;
}
