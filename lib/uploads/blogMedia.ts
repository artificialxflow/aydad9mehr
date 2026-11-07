import { randomUUID } from "crypto";
import fs from "fs/promises";
import path from "path";

function uploadRoot(): string {
  return (
    process.env.UPLOAD_ROOT?.trim() ||
    path.join(/* turbopackIgnore: true */ process.cwd(), "uploads")
  );
}

function blogDir(): string {
  return process.env.UPLOAD_BLOG_DIR?.trim() || "blog";
}

export async function saveBlogCoverFile(
  filename: string,
  buffer: Buffer,
): Promise<{ publicUrl: string; safeName: string }> {
  const safeName = `${randomUUID()}-${filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const relativeKey = path.join(blogDir(), safeName).replace(/\\/g, "/");
  const fullPath = path.join(/* turbopackIgnore: true */ uploadRoot(), relativeKey);
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  return {
    publicUrl: `/api/blog/files/${safeName}`,
    safeName,
  };
}

export function resolveBlogCoverPath(filename: string): string {
  const safe = path.basename(filename);
  return path.join(/* turbopackIgnore: true */ uploadRoot(), blogDir(), safe);
}
