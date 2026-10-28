import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { consultantToSpecialist } from '@/lib/consultants/mappers';

/** Pending lawyer applications (alias for consultants?status=pending) */
export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const rows = await prisma.consultantProfile.findMany({
      where: { approvalStatus: 'PENDING' },
      include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
      orderBy: { submittedAt: 'desc' },
    });
    return NextResponse.json({ applications: rows.map(consultantToSpecialist) });
  } catch (error) {
    console.error('[admin/consultants/applications]', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
