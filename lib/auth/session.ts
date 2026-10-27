import { NextResponse } from 'next/server';
import { signAccessToken } from '@/lib/auth/jwt';
import { AUTH_COOKIE_NAME } from '@/lib/auth/server';

export function attachAuthCookie(response: NextResponse, userId: string, phone: string) {
  const token = signAccessToken(userId, phone);
  const maxAge = Number(process.env.JWT_EXPIRES_IN || 2592000);
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: Number.isNaN(maxAge) ? 2592000 : maxAge,
  });
  return response;
}

export function clearAuthCookie(response: NextResponse) {
  response.cookies.set(AUTH_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return response;
}
