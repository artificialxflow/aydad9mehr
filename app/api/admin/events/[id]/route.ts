import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { dbEventToUi } from '@/lib/events/mappers';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const status = typeof body.status === 'string' ? body.status.toUpperCase() : 'ACTIVE';
    const row = await prisma.emergencyEvent.update({
      where: { id },
      data: {
        status,
        resolvedAt: status === 'RESOLVED' ? new Date() : undefined,
      },
      include: { user: { select: { phone: true, displayName: true } } },
    });
    return NextResponse.json({ event: dbEventToUi(row) });
  } catch (error) {
    console.error('[admin/events PATCH]', error);
    return NextResponse.json({ error: 'خطا در به‌روزرسانی' }, { status: 500 });
  }
}
