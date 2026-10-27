'use client';

import { usePathname } from 'next/navigation';
import { parsePathname, type AdminTab, type CitizenTab, type LawyerTab } from '@/lib/navigation';

export function useCitizenTab(): CitizenTab {
  const pathname = usePathname();
  const parsed = parsePathname(pathname);
  return parsed.citizenTab ?? 'home';
}

export function useAdminTab(): AdminTab {
  const pathname = usePathname();
  const parsed = parsePathname(pathname);
  return parsed.adminTab ?? 'dashboard';
}

export function useLawyerTab(): LawyerTab {
  const pathname = usePathname();
  const parsed = parsePathname(pathname);
  return parsed.lawyerTab ?? 'cases';
}
