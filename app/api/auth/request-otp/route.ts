import { NextResponse } from 'next/server';
import { createAndSendOtp } from '@/lib/auth/otp';
import { isValidIranMobile, normalizePhone } from '@/lib/auth/phone';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = typeof body.phone === 'string' ? normalizePhone(body.phone) : '';
    if (!isValidIranMobile(phone)) {
      return NextResponse.json({ error: 'شماره موبایل معتبر نیست' }, { status: 400 });
    }

    await createAndSendOtp(phone);
    return NextResponse.json({ ok: true, message: 'کد تأیید ارسال شد' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'خطا در ارسال کد';
    const status = message.includes('صبر کنید') ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
