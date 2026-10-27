import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth/server';
import { serializeAuthUser } from '@/lib/auth/user-map';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user: serializeAuthUser(user) });
}
