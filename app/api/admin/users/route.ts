import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdminUser } from '@/lib/auth/require-admin';

function mapUser(u: {
  id: string;
  phone: string;
  displayName: string | null;
  role: string;
  isVerified: boolean;
  createdAt: Date;
  admin: { id: string } | null;
}) {
  const role =
    u.admin || u.role === 'ADMIN' ? 'admin' : u.role === 'LAWYER' ? 'lawyer' : 'citizen';
  return {
    id: u.id,
    name: u.displayName || 'کاربر',
    phone: u.phone,
    role,
    isVerified: u.isVerified,
    createdAt: u.createdAt.toISOString(),
  };
}

export async function GET() {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: 'دسترسی غیرمجاز' }, { status: 403 });
  }

  try {
    const rows = await prisma.user.findMany({
      include: { admin: true },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return NextResponse.json({ users: rows.map(mapUser) });
  } catch (error) {
    console.error('[admin/users]', error);
    return NextResponse.json({ error: 'خطا' }, { status: 500 });
  }
}
