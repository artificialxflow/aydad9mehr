import { NextResponse } from "next/server";
import { sendBaleMessage } from "@/lib/bale";

type BaleUpdate = {
  message?: {
    chat?: { id?: number | string };
    text?: string;
  };
};

export async function POST(req: Request) {
  const update = (await req.json().catch(() => null)) as BaleUpdate | null;
  const chatId = update?.message?.chat?.id;

  if (chatId == null || String(chatId).trim() === "") {
    return NextResponse.json({ ok: true });
  }

  const text = String(update?.message?.text || "").trim();
  const wantsId =
    text === "" ||
    text === "شروع" ||
    text === "/id" ||
    text.startsWith("/start");

  if (wantsId) {
    await sendBaleMessage(
      `شناسه چت شما:\n${chatId}\n\nاین عدد را برای کسی که شما را مخاطب اضطراری کرده بفرستید تا در آیداد، داخل فرم مخاطب، ذخیره کند.`,
      chatId,
    );
  }

  return NextResponse.json({ ok: true });
}
