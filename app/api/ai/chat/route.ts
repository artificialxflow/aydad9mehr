import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";

const SYSTEM_PROMPT =
  "تو دستیار حقوقی و امنیتی آیداد برای بانوان در ایران هستی. پاسخ‌ها کوتاه، عملی و به فارسی باشد. در موارد اضطراری به SOS، مخاطبین امن و تماس با پلیس ۱۱۰ اشاره کن. تشخیص پزشکی یا قضایی قطعی نده.";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      reply:
        "دستیار هوشمند در این محیط فعال نیست (GEMINI_API_KEY تنظیم نشده). می‌توانید از SOS، مخاطبین امن و بخش خدمات استفاده کنید.",
      skipped: true,
    });
  }

  try {
    const { message } = await req.json();
    const q = String(message || "").trim();
    if (!q) {
      return NextResponse.json({ error: "پیام خالی است" }, { status: 400 });
    }

    const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: q }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 512,
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      console.error("[ai/chat] Gemini error", geminiRes.status, errText);
      return NextResponse.json(
        { error: "پاسخ دستیار موقتاً در دسترس نیست. بعداً دوباره تلاش کنید." },
        { status: 502 },
      );
    }

    const data = (await geminiRes.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply =
      data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("").trim() ||
      "متأسفم، پاسخی دریافت نشد. لطفاً سوال را کوتاه‌تر بپرسید.";

    return NextResponse.json({ reply, skipped: false });
  } catch (error) {
    console.error("[ai/chat POST]", error);
    return NextResponse.json({ error: "خطا در پاسخ دستیار" }, { status: 500 });
  }
}
