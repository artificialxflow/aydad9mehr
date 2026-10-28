import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { consultantToSpecialist } from '@/lib/consultants/mappers';

export async function GET() {
  try {
    const rows = await prisma.consultantProfile.findMany({
      where: { approvalStatus: 'APPROVED' },
      include: { user: { select: { phone: true, nationalId: true, avatarUrl: true, isVerified: true } } },
      orderBy: { rating: 'desc' },
    });
    return NextResponse.json({
      consultants: rows.map(consultantToSpecialist),
    });
  } catch (error) {
    console.error('[consultants]', error);
    return NextResponse.json({ error: 'خطا در بارگذاری مشاوران' }, { status: 500 });
  }
}
