import type { EmergencyEvent } from "@/types";

async function parseError(res: Response): Promise<string> {
  const data = await res.json().catch(() => ({}));
  return (data as { error?: string }).error || "خطا در بارگذاری رویدادها";
}

export async function fetchMyEmergencyEvents(): Promise<EmergencyEvent[]> {
  const res = await fetch("/api/emergency/events", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { events: EmergencyEvent[] };
  return data.events || [];
}
