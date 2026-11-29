import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });
  }

  try {
    const isAdmin = user.role === 'ADMIN' || Boolean(user.admin);
    const consultantId = user.consultantProfile?.id;

    const where = isAdmin
      ? {}
      : consultantId
        ? { OR: [{ userId: user.id }, { consultantProfileId: consultantId }] }
        : { userId: user.id };

    const rows = await prisma.consultationRequest.findMany({
      where,
      include: {
        user: { select: { displayName: true, phone: true } },
        consultant: { select: { displayName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({
      requests: rows.map((r) => ({
        id: r.id,
        subject: r.subject,
        status: r.status,
        fee: r.fee ?? r.price,
        notes: r.notes,
        createdAt: r.createdAt.toISOString(),
        clientName: r.user.displayName || 'کاربر',
        clientPhone: r.user.phone,
        consultantName: r.consultant.displayName,
        consultantProfileId: r.consultantProfileId,
      })),
    });
  } catch (error) {
    console.error('[consultation/requests GET]', error);
    return NextResponse.json({ error: 'خطا در بارگذاری' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });
  }

  // ایجاد مشاورهٔ فعال فقط از مسیر پرداخت زیبال
  void req.json().catch(() => null);
  return NextResponse.json(
    {
      error: 'ثبت مشاوره فقط از طریق درگاه پرداخت امن امکان‌پذیر است',
      paymentRequired: true,
      paymentApi: '/api/payment/zibal/request',
      paymentPurpose: 'consultation',
    },
    { status: 402 },
  );
}
