import type { FreelanceProject, Proposal, WalletTransaction } from "@/types";
import type { NotificationUi } from "@/lib/notifications/mappers";
import type { SafePlaceUi } from "@/lib/safe-places/mappers";
import type { SecuritySettingsUi } from "@/lib/user/security-settings";

async function parseError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  throw new Error((data as { error?: string }).error || fallback);
}

export async function fetchFreelanceProjects(): Promise<FreelanceProject[]> {
  const res = await fetch("/api/freelance/projects", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) await parseError(res, "خطا در پروژه‌ها");
  const data = (await res.json()) as { projects: FreelanceProject[] };
  return data.projects || [];
}

export async function createFreelanceProjectApi(body: {
  title: string;
  description: string;
  category: string;
  budget: number;
  deadline?: string;
  urgency?: string;
}): Promise<FreelanceProject> {
  const res = await fetch("/api/freelance/projects", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, "خطا در ثبت پروژه");
  const data = (await res.json()) as { project: FreelanceProject };
  return data.project;
}

export async function fetchFreelanceProposals(): Promise<Proposal[]> {
  const res = await fetch("/api/freelance/proposals", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) await parseError(res, "خطا در پیشنهادها");
  const data = (await res.json()) as { proposals: Proposal[] };
  return data.proposals || [];
}

export async function createProposalApi(
  projectId: string,
  body: { price: number; estimatedDays: number; coverLetter: string },
): Promise<Proposal> {
  const res = await fetch(`/api/freelance/projects/${projectId}/proposals`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, "خطا در ثبت پیشنهاد");
  const data = (await res.json()) as { proposal: Proposal };
  return data.proposal;
}

export async function acceptProposalApi(proposalId: string): Promise<{
  proposal: Proposal | null;
  project: FreelanceProject | null;
}> {
  const res = await fetch(`/api/freelance/proposals/${proposalId}/accept`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) await parseError(res, "خطا در پذیرش پیشنهاد");
  return (await res.json()) as { proposal: Proposal | null; project: FreelanceProject | null };
}

export async function fetchWalletTransactions(): Promise<WalletTransaction[]> {
  const res = await fetch("/api/lawyer/wallet", { credentials: "include" });
  if (res.status === 401 || res.status === 403) return [];
  if (!res.ok) await parseError(res, "خطا در کیف پول");
  const data = (await res.json()) as { transactions: WalletTransaction[] };
  return data.transactions || [];
}

export async function requestPayoutApi(amount: number, iban: string): Promise<WalletTransaction> {
  const res = await fetch("/api/lawyer/wallet", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, iban }),
  });
  if (!res.ok) await parseError(res, "خطا در تسویه");
  const data = (await res.json()) as { transaction: WalletTransaction };
  return data.transaction;
}

export async function fetchSafePlaces(): Promise<SafePlaceUi[]> {
  const res = await fetch("/api/safe-places", { credentials: "include" });
  if (!res.ok) await parseError(res, "خطا در مکان‌های امن");
  const data = (await res.json()) as { places: SafePlaceUi[] };
  return data.places || [];
}

export async function toggleSafePlaceFavoriteApi(
  safePlaceId: string,
  favorite: boolean,
): Promise<void> {
  if (favorite) {
    const res = await fetch("/api/safe-places/favorites", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ safePlaceId }),
    });
    if (!res.ok) await parseError(res, "خطا");
  } else {
    const res = await fetch(
      `/api/safe-places/favorites?safePlaceId=${encodeURIComponent(safePlaceId)}`,
      { method: "DELETE", credentials: "include" },
    );
    if (!res.ok) await parseError(res, "خطا");
  }
}

export async function fetchNotificationsApi(): Promise<NotificationUi[]> {
  const res = await fetch("/api/notifications", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) await parseError(res, "خطا در اعلان‌ها");
  const data = (await res.json()) as { notifications: NotificationUi[] };
  return data.notifications || [];
}

export async function markNotificationsReadApi(): Promise<NotificationUi[]> {
  const res = await fetch("/api/notifications", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ markAll: true }),
  });
  if (!res.ok) await parseError(res, "خطا");
  const data = (await res.json()) as { notifications: NotificationUi[] };
  return data.notifications || [];
}

export async function fetchSecuritySettingsApi(): Promise<SecuritySettingsUi> {
  const res = await fetch("/api/user/security-settings", { credentials: "include" });
  if (res.status === 401) {
    return {
      silentSos: false,
      autoRecordAudioOnSos: true,
      shakeSensorEnabled: false,
      pinLockEnabled: false,
    };
  }
  if (!res.ok) await parseError(res, "خطا");
  const data = (await res.json()) as { settings: SecuritySettingsUi };
  return data.settings;
}

export async function patchSecuritySettingsApi(
  patch: Partial<SecuritySettingsUi>,
): Promise<SecuritySettingsUi> {
  const res = await fetch("/api/user/security-settings", {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  if (!res.ok) await parseError(res, "خطا در ذخیره");
  const data = (await res.json()) as { settings: SecuritySettingsUi };
  return data.settings;
}

export async function postAiChatApi(message: string): Promise<{ reply: string; skipped?: boolean }> {
  const res = await fetch("/api/ai/chat", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) await parseError(res, "خطا در دستیار");
  return (await res.json()) as { reply: string; skipped?: boolean };
}
