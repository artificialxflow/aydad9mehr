export interface SendBaleResult {
  success: boolean;
  messageId?: number;
  skipped?: boolean;
  error?: string;
}

function isBaleEnabled(): boolean {
  const flag = process.env.BALE_ENABLED;
  return flag === "true" || flag === "1";
}

function getBaleCredentials(targetChatId?: string | number):
  | { ok: true; token: string; chatId: string | number }
  | { ok: false; result: SendBaleResult } {
  if (!isBaleEnabled()) {
    return { ok: false, result: { success: true, skipped: true } };
  }

  const token = String(process.env.BALE_BOT_TOKEN || "").trim();
  let chatId: string | number = targetChatId !== undefined && targetChatId !== null && String(targetChatId).trim() !== "" 
    ? targetChatId 
    : String(process.env.BALE_CHAT_ID || "").trim();

  if (typeof chatId === "string" && !chatId.startsWith("@")) {
    const parsed = parseInt(chatId, 10);
    if (Number.isFinite(parsed)) {
      chatId = parsed;
    }
  }

  if (!token) {
    return {
      ok: false,
      result: { success: false, error: "BALE_BOT_TOKEN تنظیم نشده است." },
    };
  }

  if (!chatId) {
    return {
      ok: false,
      result: { success: false, error: "BALE_CHAT_ID یا آیدی بله تنظیم نشده است." },
    };
  }

  return { ok: true, token, chatId };
}

type BaleApiResponse = {
  ok?: boolean;
  description?: string;
  error_code?: number;
  result?: { message_id?: number };
} | null;

async function parseBaleResponse(
  res: Response,
  method: string,
): Promise<SendBaleResult> {
  const data = (await res.json().catch(() => null)) as BaleApiResponse;

  if (!res.ok || !data?.ok) {
    const desc =
      data?.description || data?.error_code || `HTTP ${res.status}`;
    console.error(`[Bale] ${method} failed:`, desc);
    return { success: false, error: String(desc) };
  }

  const messageId = data.result?.message_id;
  console.log(`[Bale] ${method} ok, message_id:`, messageId);
  return {
    success: true,
    messageId: messageId != null ? Number(messageId) : undefined,
  };
}

/**
 * Send a text message via Bale Bot API (Telegram-compatible).
 */
export async function sendBaleMessage(
  text: string,
  targetChatId?: string | number,
): Promise<SendBaleResult> {
  const creds = getBaleCredentials(targetChatId);
  if (!creds.ok) return creds.result;

  const body = {
    chat_id: creds.chatId,
    text: String(text || "").trim().slice(0, 3500),
  };

  if (!body.text) {
    return { success: false, error: "متن پیام بله خالی است." };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(
      `https://tapi.bale.ai/bot${creds.token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      },
    );

    clearTimeout(timeoutId);
    return parseBaleResponse(res, "sendMessage");
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { success: false, error: "زمان ارسال بله به پایان رسید." };
    }
    console.error("[Bale] Network error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "خطای شبکه در ارسال بله",
    };
  }
}

export type BaleMediaKind = "photo" | "document" | "voice" | "audio" | "video";

/**
 * Upload a binary file to Bale (multipart) as photo / document / voice / audio.
 */
export async function sendBaleMedia(params: {
  kind: BaleMediaKind;
  buffer: Buffer;
  filename: string;
  mimeType: string;
  caption?: string;
  targetChatId?: string | number;
}): Promise<SendBaleResult> {
  const creds = getBaleCredentials(params.targetChatId);
  if (!creds.ok) return creds.result;

  const methodMap: Record<BaleMediaKind, string> = {
    photo: "sendPhoto",
    document: "sendDocument",
    voice: "sendVoice",
    audio: "sendAudio",
    video: "sendVideo",
  };
  const fieldMap: Record<BaleMediaKind, string> = {
    photo: "photo",
    document: "document",
    voice: "voice",
    audio: "audio",
    video: "video",
  };

  const method = methodMap[params.kind];
  const field = fieldMap[params.kind];

  try {
    const form = new FormData();
    form.append("chat_id", String(creds.chatId));
    if (params.caption?.trim()) {
      form.append("caption", params.caption.trim().slice(0, 1024));
    }

    const blob = new Blob([new Uint8Array(params.buffer)], {
      type: params.mimeType || "application/octet-stream",
    });
    form.append(field, blob, params.filename);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000);

    const res = await fetch(
      `https://tapi.bale.ai/bot${creds.token}/${method}`,
      {
        method: "POST",
        body: form,
        signal: controller.signal,
      },
    );

    clearTimeout(timeoutId);
    return parseBaleResponse(res, method);
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return { success: false, error: "زمان آپلود رسانه به بله به پایان رسید." };
    }
    console.error("[Bale] Media upload error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "خطای شبکه در آپلود رسانه بله",
    };
  }
}
