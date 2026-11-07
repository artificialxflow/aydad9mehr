import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth/require-admin";
import { saveBlogCoverFile } from "@/lib/uploads/blogMedia";

const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES || 15 * 1024 * 1024);

export async function POST(req: Request) {
  const admin = await requireAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "دسترسی غیرمجاز" }, { status: 403 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "فایل الزامی است" }, { status: 400 });
    }

    const mime = (file.type || "").toLowerCase();
    if (!mime.startsWith("image/")) {
      return NextResponse.json({ error: "فقط تصویر مجاز است" }, { status: 400 });
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "حجم فایل نامعتبر است" },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { publicUrl } = await saveBlogCoverFile(file.name || "cover.jpg", buffer);
    return NextResponse.json({ url: publicUrl });
  } catch (error) {
    console.error("[admin/blog/upload]", error);
    return NextResponse.json({ error: "خطا در آپلود کاور" }, { status: 500 });
  }
}
