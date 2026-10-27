import { NextResponse } from 'next/server';
import { verifyOtpCode } from '@/lib/auth/otp';
import { isValidIranMobile, normalizePhone } from '@/lib/auth/phone';
import { prisma } from '@/lib/prisma';
import { serializeAuthUser } from '@/lib/auth/user-map';
import { attachAuthCookie } from '@/lib/auth/session';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = typeof body.phone === 'string' ? normalizePhone(body.phone) : '';
    const code = typeof body.code === 'string' ? body.code.trim() : '';
    const displayName =
      typeof body.displayName === 'string' ? body.displayName.trim() : undefined;

    if (!isValidIranMobile(phone)) {
      return NextResponse.json({ error: 'شماره موبایل معتبر نیست' }, { status: 400 });
    }
    if (!/^\d{4,6}$/.test(code)) {
      return NextResponse.json({ error: 'کد تأیید معتبر نیست' }, { status: 400 });
    }

    let user = await verifyOtpCode(phone, code);

    const updates: { isVerified: boolean; displayName?: string } = { isVerified: true };
    if (displayName) {
      updates.displayName = displayName;
    }

    user = await prisma.user.update({
      where: { id: user.id },
      data: updates,
      include: { admin: true, consultantProfile: true },
    });

    const payload = { user: serializeAuthUser(user) };
    const res = NextResponse.json(payload);
    return attachAuthCookie(res, user.id, user.phone);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'خطا در تأیید کد';
    const status =
      message.includes('اشتباه') || message.includes('معتبر') || message.includes('منقضی')
        ? 400
        : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
