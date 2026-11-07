import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

export async function saveEmergencyMediaFile(
  userId: string,
  filename: string,
  buffer: Buffer,
): Promise<{ relativeKey: string; publicUrl: string }> {
  const root =
    process.env.UPLOAD_ROOT?.trim() ||
    path.join(/* turbopackIgnore: true */ process.cwd(), "uploads");
  const safeName = `${randomUUID()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const relativeKey = path.join("emergency", userId, safeName).replace(/\\/g, "/");
  const fullPath = path.join(/* turbopackIgnore: true */ root, relativeKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  const publicBase =
    process.env.PUBLIC_FILES_BASE_URL?.trim() ||
    "/api/emergency/files";
  const publicUrl = `${publicBase.replace(/\/$/, "")}/${userId}/${safeName}`;

  return { relativeKey, publicUrl };
}

export function resolveEmergencyMediaPath(userId: string, filename: string): string {
  const root =
    process.env.UPLOAD_ROOT?.trim() ||
    path.join(/* turbopackIgnore: true */ process.cwd(), "uploads");
  const safe = path.basename(filename);
  return path.join(/* turbopackIgnore: true */ root, "emergency", userId, safe);
}
