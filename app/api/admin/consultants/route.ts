import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { consultantToSpecialist } from '@/lib/consultants/mappers';

export async function GET(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const statusFilter = searchParams.get('status');

  let approvalStatus: string | undefined;
  if (statusFilter === 'pending') approvalStatus = 'PENDING';
  else if (statusFilter === 'active') approvalStatus = 'APPROVED';
  else if (statusFilter === 'suspended') approvalStatus = 'REJECTED';

  try {
    const rows = await prisma.consultantProfile.findMany({
      where: approvalStatus ? { approvalStatus } : undefined,
      include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ consultants: rows.map(consultantToSpecialist) });
  } catch (error) {
    console.error('[admin/consultants]', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
