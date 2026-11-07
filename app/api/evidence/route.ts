import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { saveEvidenceFile } from "@/lib/uploads/evidence";

const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 15 * 1024 * 1024);

function detectKind(mimeType: string, filename: string): "IMAGE" | "VIDEO" | "DOCUMENT" | null {
  const mime = (mimeType || "").toLowerCase();
  const lower = filename.toLowerCase();
  if (mime.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(lower)) return "IMAGE";
  if (mime.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(lower)) return "VIDEO";
  if (mime === "application/pdf" || lower.endsWith(".pdf")) return "DOCUMENT";
  return null;
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await prisma.userEvidence.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ items: rows });
  } catch (error) {
    console.error("[evidence GET]", error);
    return NextResponse.json({ error: "خطا در دریافت مدارک" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const noteRaw = form.get("note");
    const note = typeof noteRaw === "string" ? noteRaw.trim().slice(0, 500) : undefined;

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "فایل الزامی است" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "حجم فایل نامعتبر است (حداکثر ۱۵ مگابایت)" },
        { status: 400 },
      );
    }

    const mimeType = file.type || "application/octet-stream";
    const kind = detectKind(mimeType, file.name || "");
    if (!kind) {
      return NextResponse.json(
        { error: "فقط تصویر، ویدئو یا PDF مجاز است" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = file.name || `evidence-${kind.toLowerCase()}`;
    const { publicUrl } = await saveEvidenceFile(user.id, filename, buffer);

    const row = await prisma.userEvidence.create({
      data: {
        userId: user.id,
        kind,
        fileName: filename,
        mimeType,
        fileUrl: publicUrl,
        note: note || null,
      },
    });

    return NextResponse.json({
      success: true,
      item: row,
      id: row.id,
      fileUrl: row.fileUrl,
      kind: row.kind,
    });
  } catch (error) {
    console.error("[evidence POST]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "خطا در ذخیره مدرک",
      },
      { status: 500 },
    );
  }
}
