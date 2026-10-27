export const BALE_BOT_WEB_URL =
  process.env.NEXT_PUBLIC_BALE_BOT_URL ||
  "https://web.bale.ai/chat?uid=389780694";

export const BALE_CHAT_ID_PATTERN = /^\d{5,15}$/;

export function isValidBaleChatId(value: string): boolean {
  return BALE_CHAT_ID_PATTERN.test(String(value || "").trim());
}
