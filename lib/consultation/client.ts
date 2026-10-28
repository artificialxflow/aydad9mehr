import type { ConsultationSession } from "@/types";

type ApiRequest = {
  id: string;
  subject: string;
  status: string;
  fee?: number | null;
  notes?: string | null;
  createdAt: string;
  clientName: string;
  clientPhone: string;
  consultantName: string;
  consultantProfileId: string;
};

function mapStatus(status: string): ConsultationSession["status"] {
  const s = status.toUpperCase();
  if (s === "COMPLETED" || s === "DONE") return "completed";
  if (s === "CANCELLED" || s === "CANCELED") return "cancelled";
  return "upcoming";
}

function apiToSession(row: ApiRequest): ConsultationSession {
  const when = new Date(row.createdAt);
  const scheduledTime = when.toLocaleString("fa-IR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
  return {
    id: row.id,
    specialistId: row.consultantProfileId,
    clientName: row.clientName,
    clientPhone: row.clientPhone,
    type: "phone",
    scheduledTime,
    status: mapStatus(row.status),
    fee: row.fee ?? 0,
    notes: row.notes || row.subject,
  };
}

export async function fetchConsultationRequests(): Promise<ConsultationSession[]> {
  const res = await fetch("/api/consultation/requests", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || "خطا در بارگذاری مشاوره‌ها");
  }
  const data = (await res.json()) as { requests: ApiRequest[] };
  return (data.requests || []).map(apiToSession);
}
