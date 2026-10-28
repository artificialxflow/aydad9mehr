import { toFaDigits } from "@/lib/format/fa";

export type NotificationUi = {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "sos" | "proposal" | "security" | "system";
};

function mapType(t: string): NotificationUi["type"] {
  if (t === "proposal" || t === "security" || t === "sos") return t;
  return "system";
}

export function dbNotificationToUi(row: {
  id: string;
  title: string;
  message: string;
  type: string;
  readAt: Date | null;
  createdAt: Date;
}): NotificationUi {
  const d = row.createdAt;
  const time = toFaDigits(
    d.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" }),
  );
  return {
    id: row.id,
    title: row.title,
    message: row.message,
    time,
    read: Boolean(row.readAt),
    type: mapType(row.type),
  };
}
