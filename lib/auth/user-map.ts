import type { User as PrismaUser } from '@prisma/client';
import type { UserRole } from '@/types';

export type ApiAuthUser = {
  id: string;
  phone: string;
  name: string;
  role: UserRole;
  isVerified: boolean;
  nationalId?: string | null;
  avatarUrl?: string | null;
  hasConsultantProfile: boolean;
  consultantApprovalStatus?: string | null;
};

function mapDbRole(role: string, hasAdmin: boolean): UserRole {
  const r = role.toUpperCase();
  if (hasAdmin || r === 'ADMIN') return 'admin';
  if (r === 'LAWYER') return 'lawyer';
  return 'citizen';
}

export function serializeAuthUser(
  user: PrismaUser & {
    admin?: { id: string } | null;
    consultantProfile?: { approvalStatus: string } | null;
  }
): ApiAuthUser {
  return {
    id: user.id,
    phone: user.phone,
    name: user.displayName || 'کاربر آیداد',
    role: mapDbRole(user.role, Boolean(user.admin)),
    isVerified: user.isVerified,
    nationalId: user.nationalId,
    avatarUrl: user.avatarUrl,
    hasConsultantProfile: Boolean(user.consultantProfile),
    consultantApprovalStatus: user.consultantProfile?.approvalStatus ?? null,
  };
}

export function apiUserToContextUser(api: ApiAuthUser) {
  return {
    id: api.id,
    name: api.name,
    phone: api.phone,
    role: api.role,
    avatar: api.avatarUrl ?? undefined,
    nationalId: api.nationalId ?? undefined,
    isVerified: api.isVerified,
    createdAt: '—',
  };
}
