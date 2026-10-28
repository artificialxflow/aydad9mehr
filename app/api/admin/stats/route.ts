import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';

export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const [
      usersTotal,
      usersLast7Days,
      eventsTotal,
      eventsActive,
      specialistsActive,
      specialistsPending,
      freelanceOpen,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
      prisma.emergencyEvent.count(),
      prisma.emergencyEvent.count({ where: { status: 'ACTIVE' } }),
      prisma.consultantProfile.count({ where: { approvalStatus: 'APPROVED' } }),
      prisma.consultantProfile.count({ where: { approvalStatus: 'PENDING' } }),
      prisma.freelanceProject.findMany({
        where: { status: 'open' },
        select: { budget: true },
      }),
    ]);

    const freelanceEscrowTotal = freelanceOpen.reduce((sum, p) => sum + p.budget, 0);

    return NextResponse.json({
      usersTotal,
      usersLast7Days,
      eventsTotal,
      eventsActive,
      specialistsActive,
      specialistsPending,
      freelanceEscrowTotal,
    });
  } catch (error) {
    console.error('[admin/stats]', error);
    return NextResponse.json({ error: 'خطا در آمار' }, { status: 500 });
  }
}
