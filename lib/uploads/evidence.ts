import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

function uploadRoot(): string {
  return (
    process.env.UPLOAD_ROOT?.trim() ||
    path.join(/* turbopackIgnore: true */ process.cwd(), "uploads")
  );
}

export async function saveEvidenceFile(
  userId: string,
  filename: string,
  buffer: Buffer,
): Promise<{ relativeKey: string; publicUrl: string; safeName: string }> {
  const safeName = `${randomUUID()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const relativeKey = path.join("evidence", userId, safeName).replace(/\\/g, "/");
  const fullPath = path.join(/* turbopackIgnore: true */ uploadRoot(), relativeKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  const publicUrl = `/api/evidence/files/${userId}/${safeName}`;
  return { relativeKey, publicUrl, safeName };
}

export function resolveEvidencePath(userId: string, filename: string): string {
  const safe = path.basename(filename);
  return path.join(
    /* turbopackIgnore: true */ uploadRoot(),
    "evidence",
    userId,
    safe,
  );
}
