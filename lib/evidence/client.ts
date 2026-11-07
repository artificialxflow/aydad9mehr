export type UserEvidenceItem = {
  id: string;
  userId: string;
  kind: string;
  fileName: string;
  mimeType?: string | null;
  fileUrl: string;
  note?: string | null;
  createdAt: string;
};

function redirectToAuth() {
  if (typeof window === "undefined") return;
  const redirect = encodeURIComponent(window.location.pathname);
  window.location.href = `/auth?redirect=${redirect}`;
}

export async function fetchMyEvidence(): Promise<UserEvidenceItem[]> {
  const res = await fetch("/api/evidence", { credentials: "include" });
  if (res.status === 401) {
    redirectToAuth();
    throw new Error("لطفاً وارد حساب کاربری شوید.");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || "خطا در دریافت مدارک");
  }
  const data = await res.json();
  return (data.items || []) as UserEvidenceItem[];
}

export async function uploadEvidenceFile(
  file: File,
  note?: string,
): Promise<UserEvidenceItem> {
  const form = new FormData();
  form.append("file", file, file.name);
  if (note?.trim()) form.append("note", note.trim());

  const res = await fetch("/api/evidence", {
    method: "POST",
    credentials: "include",
    body: form,
  });

  if (res.status === 401) {
    redirectToAuth();
    throw new Error("لطفاً وارد حساب کاربری شوید.");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error || "خطا در ذخیره مدرک");
  }

  const data = await res.json();
  return data.item as UserEvidenceItem;
}
