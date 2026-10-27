'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SafetyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/home#emergency');
  }, [router]);

  return (
    <div className="max-w-md mx-auto px-4 py-8 text-center text-sm text-muted">
      در حال انتقال به داشبورد امنیت…
    </div>
  );
}
