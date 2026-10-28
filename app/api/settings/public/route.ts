import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { prismaSettingsToUi } from '@/lib/settings/mappers';

export async function GET() {
  try {
    const row = await prisma.siteSettings.findUnique({ where: { id: 'default' } });
    if (!row) {
      return NextResponse.json({ error: 'تنظیمات یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ settings: prismaSettingsToUi(row) });
  } catch (error) {
    console.error('[settings/public]', error);
    return NextResponse.json({ error: 'خطا در بارگذاری تنظیمات' }, { status: 500 });
  }
}
