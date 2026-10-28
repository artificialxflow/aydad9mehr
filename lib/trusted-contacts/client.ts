import type { TrustedContact } from "@/types";

export type ApiTrustedContact = {
  id: string;
  name: string;
  phone: string;
  baleUsername?: string | null;
  relation: string;
  priority: number;
  receiveSos: boolean;
  isActive: boolean;
};

const RELATIONS: TrustedContact["relationship"][] = [
  "مادر",
  "پدر",
  "همسر",
  "خواهر",
  "برادر",
  "دوست",
  "وکیل",
  "سایر",
];

export function apiContactToUi(c: ApiTrustedContact): TrustedContact {
  const rel = RELATIONS.includes(c.relation as TrustedContact["relationship"])
    ? (c.relation as TrustedContact["relationship"])
    : "سایر";
  const bale = String(c.baleUsername || "").trim();
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    baleChatId: bale || null,
    relationship: rel,
    priority: c.priority,
    receiveSOS: c.receiveSos && c.isActive,
  };
}

async function parseError(res: Response): Promise<string> {
  const data = await res.json().catch(() => ({}));
  return (data as { error?: string }).error || "خطا در ارتباط با سرور";
}

export async function fetchTrustedContactsApi(): Promise<TrustedContact[]> {
  const res = await fetch("/api/trusted-contacts", { credentials: "include" });
  if (res.status === 401) return [];
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { contacts: ApiTrustedContact[] };
  return (data.contacts || []).map(apiContactToUi);
}

export async function createTrustedContactApi(
  contact: Omit<TrustedContact, "id">,
): Promise<TrustedContact> {
  const res = await fetch("/api/trusted-contacts", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: contact.name,
      phone: contact.phone,
      baleUsername: contact.baleChatId?.trim() || undefined,
      relation: contact.relationship,
      receiveSos: contact.receiveSOS,
      priority: contact.priority,
    }),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { contact: ApiTrustedContact };
  return apiContactToUi(data.contact);
}

export type UpdateTrustedContactPayload = Partial<
  Pick<TrustedContact, "name" | "phone" | "baleChatId" | "relationship" | "receiveSOS">
>;

export async function updateTrustedContactApi(
  id: string,
  patch: UpdateTrustedContactPayload,
): Promise<TrustedContact> {
  const body: Record<string, unknown> = {};
  if (patch.name !== undefined) body.name = patch.name;
  if (patch.phone !== undefined) body.phone = patch.phone;
  if (patch.relationship !== undefined) body.relation = patch.relationship;
  if (patch.receiveSOS !== undefined) body.receiveSos = patch.receiveSOS;
  if (patch.baleChatId !== undefined) {
    body.baleUsername = patch.baleChatId?.trim() || null;
  }

  const res = await fetch(`/api/trusted-contacts/${id}`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { contact: ApiTrustedContact };
  return apiContactToUi(data.contact);
}

export async function deleteTrustedContactApi(id: string): Promise<void> {
  const res = await fetch(`/api/trusted-contacts/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw new Error(await parseError(res));
}

export async function toggleTrustedContactSosApi(
  id: string,
): Promise<TrustedContact> {
  const res = await fetch(`/api/trusted-contacts/${id}/toggle`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) throw new Error(await parseError(res));
  const data = (await res.json()) as { contact: ApiTrustedContact };
  return apiContactToUi(data.contact);
}

export async function alertTrustedContactApi(contactId: string): Promise<void> {
  const loc = await new Promise<GeolocationPosition | null>((resolve) => {
    if (!("geolocation" in navigator)) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve(p),
      () => resolve(null),
      { timeout: 8000 },
    );
  });

  const body: Record<string, unknown> = { type: "SILENT" };
  if (loc) {
    body.latitude = loc.coords.latitude;
    body.longitude = loc.coords.longitude;
    body.accuracy = loc.coords.accuracy;
  }

  const res = await fetch(`/api/trusted-contacts/${contactId}/alert`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
}
