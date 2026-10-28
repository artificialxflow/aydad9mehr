import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';
import { prisma } from '@/lib/prisma';
import { notifyConsultantNewRequest } from '@/lib/consultation/notifyConsultant';

function mapRole(role: string, hasAdmin: boolean): 'citizen' | 'lawyer' | 'admin' {
  if (hasAdmin || role === 'ADMIN') return 'admin';
  if (role === 'LAWYER') return 'lawyer';
  return 'citizen';
}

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

  try {
    const body = await req.json();
    const consultantProfileId =
      typeof body.consultantProfileId === 'string' ? body.consultantProfileId.trim() : '';
    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const notes = typeof body.notes === 'string' ? body.notes.trim() : undefined;
    const fee = typeof body.fee === 'number' ? body.fee : undefined;

    if (!consultantProfileId || !subject) {
      return NextResponse.json({ error: 'وکیل و موضوع الزامی است' }, { status: 400 });
    }

    const consultant = await prisma.consultantProfile.findFirst({
      where: { id: consultantProfileId, approvalStatus: 'APPROVED' },
    });
    if (!consultant) {
      return NextResponse.json({ error: 'وکیل فعال یافت نشد' }, { status: 404 });
    }

    const row = await prisma.consultationRequest.create({
      data: {
        userId: user.id,
        consultantProfileId,
        subject,
        notes,
        fee,
        price: fee,
        status: 'PENDING',
      },
    });

    void notifyConsultantNewRequest({
      consultantProfileId,
      clientName: user.displayName || 'کاربر آیداد',
      subject,
      requestId: row.id,
    });

    return NextResponse.json({ ok: true, id: row.id });
  } catch (error) {
    console.error('[consultation/requests POST]', error);
    return NextResponse.json({ error: 'خطا در ثبت درخواست' }, { status: 500 });
  }
}
