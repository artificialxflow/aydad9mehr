import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { dbEventToUi } from '@/lib/events/mappers';

export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const rows = await prisma.emergencyEvent.findMany({
      include: { user: { select: { phone: true, displayName: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return NextResponse.json({ events: rows.map(dbEventToUi) });
  } catch (error) {
    console.error('[admin/events]', error);
    return NextResponse.json({ error: 'خطا در رویدادها' }, { status: 500 });
  }
}
