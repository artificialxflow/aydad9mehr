import type { User } from '@/types';

/** Placeholder before auth hydration — no demo names or fake contacts. */
export const EMPTY_GUEST_USER: User = {
  id: 'guest',
  name: '',
  phone: '',
  role: 'citizen',
  createdAt: '',
};
