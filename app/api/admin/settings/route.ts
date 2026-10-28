import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';
import { prismaSettingsToUi, uiSettingsPatchToPrisma } from '@/lib/settings/mappers';

export async function PATCH(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = uiSettingsPatchToPrisma(body);
    const row = await prisma.siteSettings.upsert({
      where: { id: 'default' },
      create: { id: 'default', ...data },
      update: data,
    });
    return NextResponse.json({ ok: true, settings: prismaSettingsToUi(row) });
  } catch (error) {
    console.error('[admin/settings]', error);
    return NextResponse.json({ error: 'خطا در ذخیره تنظیمات' }, { status: 500 });
  }
}
