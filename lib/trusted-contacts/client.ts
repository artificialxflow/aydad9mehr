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
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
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
      relation: contact.relationship,
      receiveSos: contact.receiveSOS,
      priority: contact.priority,
    }),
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
