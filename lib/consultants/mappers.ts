import type { ConsultantProfile, User } from '@prisma/client';
import type { Specialist, SpecialistStatus } from '@/types';

function mapStatus(approvalStatus: string): SpecialistStatus {
  const s = approvalStatus.toUpperCase();
  if (s === 'APPROVED') return 'active';
  if (s === 'PENDING') return 'pending';
  if (s === 'REJECTED' || s === 'SUSPENDED') return 'suspended';
  return 'pending';
}

export function consultantToSpecialist(
  profile: ConsultantProfile & { user: Pick<User, 'phone' | 'nationalId' | 'avatarUrl' | 'isVerified'> },
): Specialist {
  return {
    id: profile.id,
    name: profile.displayName,
    title: profile.specialty,
    avatar: profile.avatarUrl || profile.user.avatarUrl || '/images/default-avatar.svg',
    phone: profile.consultPhone || profile.user.phone,
    email: profile.email || '',
    rating: profile.rating,
    reviewsCount: profile.reviewCount,
    status: mapStatus(profile.approvalStatus),
    isVerified: profile.user.isVerified,
    specialties: profile.specialties.length ? profile.specialties : [profile.specialty],
    barLicenseNumber: profile.barLicenseNumber || '—',
    consultationFee: profile.consultationFeeFlat ?? profile.ratePerMinute ?? 350000,
    hourlyRate: profile.hourlyRate ?? 750000,
    experienceYears: profile.experienceYears ?? 0,
    bio: profile.bio || '',
    location: profile.city || 'تهران',
    completedCasesCount: profile.completedCasesCount,
    nationalId: profile.user.nationalId || '—',
    registeredDate: profile.submittedAt
      ? profile.submittedAt.toLocaleDateString('fa-IR')
      : profile.createdAt.toLocaleDateString('fa-IR'),
    documentName: profile.documentName ?? undefined,
    licenseDocumentUrl: profile.licenseDocumentUrl ?? undefined,
  };
}
