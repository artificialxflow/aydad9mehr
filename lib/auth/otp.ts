import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { sendOtpSms } from '@/lib/tabanSms';
import { normalizePhone } from '@/lib/auth/phone';

const OTP_EXPIRATION_MINUTES = Number(process.env.OTP_EXPIRATION_MINUTES || 2);
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

function generateOtp(length = 5): string {
  return Math.floor(Math.random() * 10 ** length)
    .toString()
    .padStart(length, '0');
}

export async function createAndSendOtp(phoneRaw: string): Promise<void> {
  const phone = normalizePhone(phoneRaw);
  if (!/^09\d{9}$/.test(phone)) {
    throw new Error('شماره موبایل معتبر نیست');
  }

  const recent = await prisma.otpCode.findFirst({
    where: { phone, createdAt: { gt: new Date(Date.now() - 45_000) } },
    orderBy: { createdAt: 'desc' },
  });
  if (recent) {
    throw new Error('لطفاً چند ثانیه صبر کنید و دوباره درخواست کد دهید');
  }

  const code = generateOtp(5);
  const codeHash = await bcrypt.hash(code, BCRYPT_ROUNDS);
  const expiresAt = new Date(Date.now() + OTP_EXPIRATION_MINUTES * 60 * 1000);

  const user = await prisma.user.upsert({
    where: { phone },
    update: {},
    create: { phone },
  });

  await prisma.otpCode.create({
    data: {
      phone,
      codeHash,
      expiresAt,
      userId: user.id,
    },
  });

  const enableBypass = process.env.ENABLE_DEV_BYPASS === 'true';
  const masterCode = process.env.MASTER_OTP_CODE ?? '00000';
  if (enableBypass) {
    console.log('[createAndSendOtp] Bypass enabled — SMS skipped. Master OTP:', masterCode);
    return;
  }

  await sendOtpSms(phone, code);
}

export async function verifyOtpCode(phoneRaw: string, code: string) {
  const phone = normalizePhone(phoneRaw);
  const enableBypass = process.env.ENABLE_DEV_BYPASS === 'true';
  const masterCode = process.env.MASTER_OTP_CODE ?? '00000';

  if (enableBypass && code === masterCode) {
    return prisma.user.upsert({
      where: { phone },
      update: {},
      create: { phone },
    });
  }

  const otp = await prisma.otpCode.findFirst({
    where: {
      phone,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otp) {
    throw new Error('کد معتبر یافت نشد یا منقضی شده است');
  }

  const ok = await bcrypt.compare(code, otp.codeHash);
  if (!ok) {
    throw new Error('کد اشتباه است');
  }

  await prisma.otpCode.update({
    where: { id: otp.id },
    data: { used: true },
  });

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    throw new Error('کاربر یافت نشد');
  }

  return user;
}
