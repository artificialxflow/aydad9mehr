import { getCurrentUser } from '@/lib/auth/server';

export async function requireAdminUser() {
  const user = await getCurrentUser();
  if (!user) return null;
  if (user.role !== 'ADMIN' && !user.admin) return null;
  return user;
}
