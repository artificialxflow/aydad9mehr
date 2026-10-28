import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { consultantToSpecialist } from '@/lib/consultants/mappers';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const action = body.action === 'reject' ? 'reject' : 'approve';
    const rejectionReason =
      typeof body.rejectionReason === 'string' ? body.rejectionReason : undefined;

    const row = await prisma.consultantProfile.update({
      where: { id },
      data:
        action === 'approve'
          ? {
              approvalStatus: 'APPROVED',
              reviewedAt: new Date(),
              rejectionReason: null,
            }
          : {
              approvalStatus: 'REJECTED',
              reviewedAt: new Date(),
              rejectionReason: rejectionReason || 'رد شده توسط ادمین',
            },
      include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
    });

    if (action === 'approve') {
      await prisma.user.update({
        where: { id: row.userId },
        data: { role: 'LAWYER', isVerified: true },
      });
    }

    return NextResponse.json({ consultant: consultantToSpecialist(row) });
  } catch (error) {
    console.error('[admin/consultants PATCH]', error);
    return NextResponse.json({ error: 'خطا در بررسی' }, { status: 500 });
  }
}
