/**
 * Minimal seed: SiteSettings row id=default (no fake users/events).
 * Run on server: npx tsx scripts/seed-site-settings.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const row = await prisma.siteSettings.upsert({
    where: { id: 'default' },
    create: { id: 'default' },
    update: {},
  });
  console.log('[seed-site-settings] OK', { id: row.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
