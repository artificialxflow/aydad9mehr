'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { isMarketingPath, parsePathname } from '@/lib/navigation';

export function RouteSync() {
  const pathname = usePathname();
  const {
    currentRole,
    setCurrentRole,
    activeTab,
    setActiveTab,
    lawyerActiveTab,
    setLawyerActiveTab,
    adminActiveTab,
    setAdminActiveTab,
  } = useApp();

  useEffect(() => {
    if (isMarketingPath(pathname)) return;

    const parsed = parsePathname(pathname);
    if (!parsed.role) return;

    if (parsed.role !== currentRole) {
      setCurrentRole(parsed.role);
    }

    if (parsed.citizenTab && parsed.citizenTab !== activeTab) {
      setActiveTab(parsed.citizenTab);
    }

    if (parsed.lawyerTab && parsed.lawyerTab !== lawyerActiveTab) {
      setLawyerActiveTab(parsed.lawyerTab);
    }

    if (parsed.adminTab && parsed.adminTab !== adminActiveTab) {
      setAdminActiveTab(parsed.adminTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync from URL only
  }, [pathname]);

  return null;
}
