/**
 * Promote production primary admin after first OTP login.
 * Run on server shell: npx tsx scripts/promote-primary-admin.ts
 *
 * Env: PRIMARY_ADMIN_PHONE (default 09126723365), PRIMARY_ADMIN_DISPLAY_NAME
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('09') && digits.length === 11) return digits;
  if (digits.startsWith('9') && digits.length === 10) return `0${digits}`;
  if (digits.startsWith('98') && digits.length === 12) return `0${digits.slice(2)}`;
  return phone.trim();
}

async function main() {
  const phone = normalizePhone(
    process.env.PRIMARY_ADMIN_PHONE ?? '09126723365',
  );
  const displayName =
    process.env.PRIMARY_ADMIN_DISPLAY_NAME ?? 'مهندس حیدری';

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user) {
    console.error(
      `[promote-primary-admin] No User for phone ${phone}. Log in once via OTP on production, then re-run.`,
    );
    process.exit(1);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      role: 'ADMIN',
      displayName: user.displayName?.trim() ? user.displayName : displayName,
    },
  });

  await prisma.admin.upsert({
    where: { userId: user.id },
    create: { userId: user.id, role: 'ADMIN' },
    update: { role: 'ADMIN' },
  });

  console.log('[promote-primary-admin] OK', {
    userId: user.id,
    phone,
    role: 'ADMIN',
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
