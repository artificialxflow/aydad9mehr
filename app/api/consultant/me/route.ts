import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';
import { prisma } from '@/lib/prisma';
import { consultantToSpecialist } from '@/lib/consultants/mappers';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });
  }

  const profile = user.consultantProfile;
  if (!profile) {
    return NextResponse.json({ specialist: null, status: null });
  }

  const full = await prisma.consultantProfile.findUnique({
    where: { id: profile.id },
    include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
  });

  if (!full) {
    return NextResponse.json({ specialist: null, status: null });
  }

  return NextResponse.json({
    specialist: consultantToSpecialist(full),
    status: full.approvalStatus,
  });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user?.consultantProfile) {
    return NextResponse.json({ error: 'پروفایل وکیل یافت نشد' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = await prisma.consultantProfile.update({
      where: { id: user.consultantProfile.id },
      data: {
        bio: typeof body.bio === 'string' ? body.bio : undefined,
        city: typeof body.location === 'string' ? body.location : undefined,
        consultationFeeFlat: typeof body.consultationFee === 'number' ? body.consultationFee : undefined,
        hourlyRate: typeof body.hourlyRate === 'number' ? body.hourlyRate : undefined,
        consultPhone: typeof body.phone === 'string' ? body.phone : undefined,
        email: typeof body.email === 'string' ? body.email : undefined,
        isOnline: typeof body.isOnline === 'boolean' ? body.isOnline : undefined,
      },
      include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
    });

    return NextResponse.json({ specialist: consultantToSpecialist(updated) });
  } catch (error) {
    console.error('[consultant/me PATCH]', error);
    return NextResponse.json({ error: 'خطا در به‌روزرسانی' }, { status: 500 });
  }
}
