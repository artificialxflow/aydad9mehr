import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  const { id } = await params;
  try {
    const body = await req.json();
    const roleInput = typeof body.role === 'string' ? body.role : 'citizen';
    const dbRole =
      roleInput === 'admin' ? 'ADMIN' : roleInput === 'lawyer' ? 'LAWYER' : 'CITIZEN';

    const updated = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: { role: dbRole },
        include: { admin: true },
      });

      if (roleInput === 'admin') {
        await tx.admin.upsert({
          where: { userId: id },
          create: { userId: id },
          update: {},
        });
      }

      return user;
    });

    const role =
      updated.admin || updated.role === 'ADMIN'
        ? 'admin'
        : updated.role === 'LAWYER'
          ? 'lawyer'
          : 'citizen';

    return NextResponse.json({
      user: {
        id: updated.id,
        name: updated.displayName || 'کاربر',
        phone: updated.phone,
        role,
        isVerified: updated.isVerified,
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch (error) {
    console.error('[admin/users PATCH]', error);
    return NextResponse.json({ error: 'خطا در تغییر نقش' }, { status: 500 });
  }
}
