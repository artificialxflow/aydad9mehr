import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'ابتدا وارد شوید' }, { status: 401 });
  }

  return NextResponse.json({
    status: user.consultantProfile?.approvalStatus ?? null,
    hasProfile: Boolean(user.consultantProfile),
  });
}
