import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';
import { prisma } from '@/lib/prisma';
import { isValidIranMobile } from '@/lib/auth/phone';
import { serializeAuthUser } from '@/lib/auth/user-map';

export async function POST(req: Request) {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : sessionUser.displayName || '';
    const barLicenseNumber =
      typeof body.barLicenseNumber === 'string' ? body.barLicenseNumber.trim() : '';

    if (!displayName || !barLicenseNumber) {
      return NextResponse.json({ error: 'نام و شماره پروانه الزامی است' }, { status: 400 });
    }

    const phone = sessionUser.phone;
    if (!isValidIranMobile(phone)) {
      return NextResponse.json({ error: 'شماره کاربر معتبر نیست' }, { status: 400 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: sessionUser.id },
        data: {
          displayName,
          role: 'LAWYER',
        },
      });

      await tx.consultantProfile.upsert({
        where: { userId: sessionUser.id },
        create: {
          userId: sessionUser.id,
          providerKind: 'lawyer',
          displayName,
          specialty: 'حقوق کیفری و امنیت شخصی',
          category: 'lawyer',
          barLicenseNumber,
          approvalStatus: 'PENDING',
          submittedAt: new Date(),
        },
        update: {
          displayName,
          barLicenseNumber,
          approvalStatus: 'PENDING',
          submittedAt: new Date(),
        },
      });
    });

    const updated = await prisma.user.findUnique({
      where: { id: sessionUser.id },
      include: { admin: true, consultantProfile: true },
    });

    if (!updated) {
      return NextResponse.json({ error: 'کاربر یافت نشد' }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      message: 'درخواست عضویت ثبت شد؛ پس از تأیید ادمین فعال می‌شوید',
      user: serializeAuthUser(updated),
    });
  } catch (error) {
    console.error('[consultants/apply]', error);
    return NextResponse.json({ error: 'خطا در ثبت درخواست' }, { status: 500 });
  }
}
