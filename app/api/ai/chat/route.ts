import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      reply:
        "دستیار هوشمند در این محیط فعال نیست (GEMINI_API_KEY تنظیم نشده). می‌توانید از SOS، مخاطبین امن و بخش خدمات استفاده کنید.",
      skipped: true,
    });
  }

  await getCurrentUser();

  try {
    const { message } = await req.json();
    const q = String(message || "").trim();
    if (!q) {
      return NextResponse.json({ error: "پیام خالی است" }, { status: 400 });
    }

    // MVP: پاسخ محلی تا اتصال کامل Gemini در deploy بعدی
    let reply =
      "در چنین شرایطی آرامش خود را حفظ کنید. SOS موقعیت زنده را ارسال می‌کند و از بخش خدمات می‌توانید وکیل بگیرید.";
    if (q.includes("مزاحمت")) {
      reply =
        "به مکان روشن و شلوغ بروید، موقعیت را با SOS به مخاطبین بفرستید و در صورت امکان ضبط صوت را فعال کنید.";
    } else if (q.includes("مکان") || q.includes("امن")) {
      reply = "در صفحه خانه، بخش «مکان‌های امن» نزدیک‌ترین مراکز را نشان می‌دهد.";
    }

    return NextResponse.json({ reply, skipped: false });
  } catch (error) {
    console.error("[ai/chat POST]", error);
    return NextResponse.json({ error: "خطا در پاسخ دستیار" }, { status: 500 });
  }
}
