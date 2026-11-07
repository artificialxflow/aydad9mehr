import { NextResponse } from "next/server";
import fs from "fs/promises";
import { getCurrentUser } from "@/lib/auth/server";
import { resolveEvidencePath } from "@/lib/uploads/evidence";

type Params = { params: Promise<{ userId: string; filename: string }> };

export async function GET(_req: Request, { params }: Params) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, filename } = await params;
  if (user.id !== userId && user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const filePath = resolveEvidencePath(userId, filename);
    const buffer = await fs.readFile(filePath);
    const ext = filename.split(".").pop()?.toLowerCase();
    const type =
      ext === "pdf"
        ? "application/pdf"
        : ext === "webm" || ext === "ogg"
          ? "video/webm"
          : ext === "mp4" || ext === "mov"
            ? "video/mp4"
            : ext === "jpg" || ext === "jpeg"
              ? "image/jpeg"
              : ext === "png"
                ? "image/png"
                : ext === "webp"
                  ? "image/webp"
                  : "application/octet-stream";

    return new NextResponse(buffer, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return NextResponse.json({ error: "فایل یافت نشد" }, { status: 404 });
  }
}
