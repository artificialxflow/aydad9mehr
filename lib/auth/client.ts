import type { ApiAuthUser } from '@/lib/auth/user-map';

export async function requestOtp(phone: string): Promise<void> {
  const res = await fetch('/api/auth/request-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'خطا در ارسال کد');
  }
}

export async function verifyOtp(
  phone: string,
  code: string,
  displayName?: string
): Promise<ApiAuthUser> {
  const res = await fetch('/api/auth/verify-otp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ phone, code, displayName }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'خطا در تأیید کد');
  }
  return data.user as ApiAuthUser;
}

export async function fetchSessionUser(): Promise<ApiAuthUser | null> {
  const res = await fetch('/api/auth/me', { credentials: 'include' });
  if (res.status === 401) return null;
  if (!res.ok) return null;
  const data = await res.json();
  return data.user as ApiAuthUser | null;
}

export async function logoutApi(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
}

export async function applyConsultant(body: {
  displayName: string;
  barLicenseNumber: string;
}): Promise<ApiAuthUser> {
  const res = await fetch('/api/consultants/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'خطا در ثبت درخواست وکیل');
  }
  return data.user as ApiAuthUser;
}
