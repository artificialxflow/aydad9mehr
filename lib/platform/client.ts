import type { BlogPost, SiteSettings, Specialist, User, EmergencyEvent } from '@/types';
import type { ApiAuthUser } from '@/lib/auth/user-map';

async function parseError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  throw new Error((data as { error?: string }).error || fallback);
}

export async function fetchPublicSettings(): Promise<SiteSettings> {
  const res = await fetch('/api/settings/public');
  if (!res.ok) await parseError(res, 'خطا در بارگذاری تنظیمات');
  const data = await res.json();
  return data.settings as SiteSettings;
}

export async function patchAdminSettings(settings: Partial<SiteSettings>): Promise<SiteSettings> {
  const res = await fetch('/api/admin/settings', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(settings),
  });
  if (!res.ok) await parseError(res, 'خطا در ذخیره تنظیمات');
  const data = await res.json();
  return data.settings as SiteSettings;
}

export async function fetchConsultants(): Promise<Specialist[]> {
  const res = await fetch('/api/consultants');
  if (!res.ok) await parseError(res, 'خطا در بارگذاری مشاوران');
  const data = await res.json();
  return data.consultants as Specialist[];
}

export async function fetchConsultantMe(): Promise<{ specialist: Specialist | null; status: string | null }> {
  const res = await fetch('/api/consultant/me', { credentials: 'include' });
  if (res.status === 401) return { specialist: null, status: null };
  if (!res.ok) await parseError(res, 'خطا در پروفایل وکیل');
  return (await res.json()) as { specialist: Specialist | null; status: string | null };
}

export async function patchConsultantMe(body: Partial<Specialist>): Promise<Specialist> {
  const res = await fetch('/api/consultant/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, 'خطا در به‌روزرسانی پروفایل');
  const data = await res.json();
  return data.specialist as Specialist;
}

export async function fetchConsultantStatus(): Promise<{ status: string | null }> {
  const res = await fetch('/api/consultant/status', { credentials: 'include' });
  if (res.status === 401) return { status: null };
  if (!res.ok) await parseError(res, 'خطا در وضعیت');
  return (await res.json()) as { status: string | null };
}

/** @deprecated — فقط از `startZibalPayment` در `lib/payment/client` استفاده کنید */
export async function createConsultationRequest(body: {
  consultantProfileId: string;
  subject: string;
  notes?: string;
  fee?: number;
}): Promise<{ id: string }> {
  const res = await fetch('/api/consultation/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, 'برای مشاوره از درگاه پرداخت استفاده کنید');
  return (await res.json()) as { id: string };
}

export async function fetchConsultationRequests(): Promise<unknown[]> {
  const res = await fetch('/api/consultation/requests', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در بارگذاری درخواست‌ها');
  const data = await res.json();
  return data.requests as unknown[];
}

export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const res = await fetch('/api/blog');
  if (!res.ok) await parseError(res, 'خطا در بارگذاری بلاگ');
  const data = await res.json();
  return data.posts as BlogPost[];
}

export async function fetchBlogPostBySlug(slug: string): Promise<BlogPost> {
  const res = await fetch(`/api/blog/${encodeURIComponent(slug)}`);
  if (!res.ok) await parseError(res, 'مقاله یافت نشد');
  const data = await res.json();
  return data.post as BlogPost;
}

export async function fetchAdminEvents(): Promise<EmergencyEvent[]> {
  const res = await fetch('/api/admin/events', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در رویدادها');
  const data = await res.json();
  return data.events as EmergencyEvent[];
}

export async function patchAdminEvent(id: string, status: string): Promise<EmergencyEvent> {
  const res = await fetch(`/api/admin/events/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ status }),
  });
  if (!res.ok) await parseError(res, 'خطا در به‌روزرسانی رویداد');
  const data = await res.json();
  return data.event as EmergencyEvent;
}

export async function fetchAdminUsers(): Promise<User[]> {
  const res = await fetch('/api/admin/users', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در کاربران');
  const data = await res.json();
  return data.users as User[];
}

export async function patchAdminUser(id: string, role: User['role']): Promise<User> {
  const res = await fetch(`/api/admin/users/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ role }),
  });
  if (!res.ok) await parseError(res, 'خطا در تغییر نقش');
  const data = await res.json();
  return data.user as User;
}

export async function fetchAdminStats(): Promise<Record<string, number>> {
  const res = await fetch('/api/admin/stats', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در آمار');
  return (await res.json()) as Record<string, number>;
}

export type AdminAnalytics = {
  eventsLast30DaysTotal: number;
  dailyTrend: { label: string; count: number }[];
  hourlyDistribution: { hour: string; count: number }[];
  peakHoursLabel: string | null;
  byType: { label: string; count: number }[];
};

export async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  const res = await fetch('/api/admin/analytics', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در آمار نمودارها');
  return (await res.json()) as AdminAnalytics;
}

export async function fetchAdminConsultants(status?: string): Promise<Specialist[]> {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`/api/admin/consultants${q}`, { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در لیست وکلا');
  const data = await res.json();
  return data.consultants as Specialist[];
}

export async function patchAdminConsultant(
  id: string,
  action: 'approve' | 'reject',
  rejectionReason?: string,
): Promise<Specialist> {
  const res = await fetch(`/api/admin/consultants/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ action, rejectionReason }),
  });
  if (!res.ok) await parseError(res, 'خطا در بررسی درخواست');
  const data = await res.json();
  return data.consultant as Specialist;
}

export async function fetchAdminBlogPosts(): Promise<BlogPost[]> {
  const res = await fetch('/api/admin/blog', { credentials: 'include' });
  if (!res.ok) await parseError(res, 'خطا در بارگذاری مقالات');
  const data = await res.json();
  return data.posts as BlogPost[];
}

export async function createAdminBlogPost(body: {
  title: string;
  slug?: string;
  summary?: string;
  content: string;
  category?: string;
  author?: string;
  published?: boolean;
  coverImage?: string;
  metaTitle?: string;
  metaDescription?: string;
}): Promise<BlogPost> {
  const res = await fetch('/api/admin/blog', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, 'خطا در ایجاد مقاله');
  const data = await res.json();
  return data.post as BlogPost;
}

export async function uploadAdminBlogCover(file: File): Promise<string> {
  const form = new FormData();
  form.append('file', file, file.name);
  const res = await fetch('/api/admin/blog/upload', {
    method: 'POST',
    credentials: 'include',
    body: form,
  });
  if (!res.ok) await parseError(res, 'خطا در آپلود کاور');
  const data = await res.json();
  return data.url as string;
}

export async function deleteAdminBlogPost(id: string): Promise<void> {
  const res = await fetch(`/api/admin/blog/${id}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!res.ok) await parseError(res, 'خطا در حذف مقاله');
}

export type { ApiAuthUser };
