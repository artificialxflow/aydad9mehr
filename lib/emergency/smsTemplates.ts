export type EmergencyType =
  | "SOS"
  | "LOCATION"
  | "CAR_THREAT"
  | "ACCIDENT"
  | "THREAT"
  | "AUDIO"
  | "IMAGE"
  | "VIDEO"
  | "SHAKE"
  | "HELP_ELDERLY"
  | "HELP_WOMEN"
  | "HELP_STUDENTS"
  | "SILENT"
  | "EVIDENCE"
  | "STALKING";

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

const BALE_BOT_URL =
  process.env.NEXT_PUBLIC_BALE_BOT_URL ||
  "https://web.bale.ai/chat?uid=389780694";

const TYPE_LABELS: Record<EmergencyType, string> = {
  SOS: "کمک فوری",
  LOCATION: "اشتراک موقعیت",
  CAR_THREAT: "خطر در خودرو",
  ACCIDENT: "تصادف",
  THREAT: "تهدید در خودرو",
  AUDIO: "ارسال صوت",
  IMAGE: "ارسال تصویر",
  VIDEO: "ارسال ویدئو",
  SHAKE: "تکان گوشی",
  HELP_ELDERLY: "کمک سالمندان",
  HELP_WOMEN: "کمک بانوان",
  HELP_STUDENTS: "کمک دانش‌آموزان",
  SILENT: "هشدار بی‌صدا",
  EVIDENCE: "ثبت مدرک",
  STALKING: "تعقیب",
};

function formatLocationLink(location: LocationData): string {
  return `https://maps.google.com/?q=${location.latitude},${location.longitude}`;
}

function formatShortTime(date: Date): string {
  return new Date(date).toLocaleString("fa-IR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function clip(value: string, max = 40): string {
  const text = String(value || "").trim();
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}

export function getEmergencyTypeLabel(type: EmergencyType): string {
  return TYPE_LABELS[type] || "هشدار اضطراری";
}

/**
 * پیامک کوتاه به مخاطب: اصل ماجرا + ارجاع به بله برای جزئیات.
 * اگر پترن اضطراری ست شده باشد، از getEmergencyPatternValues استفاده کنید.
 */
export function getEmergencySmsTemplate(
  type: EmergencyType,
  userName: string,
  _location?: LocationData,
): string {
  const label = getEmergencyTypeLabel(type);
  const time = formatShortTime(new Date());

  return `سامانه آیداد — هشدار اضطراری
نوع: ${label} | کاربر: ${userName} — ${time}
جهت دریافت موقعیت زنده و پیام شخصی در بله، ابتدا ربات را استارت کنید:
${BALE_BOT_URL}`;
}

/**
 * مقادیر پترن تأییدشده:
 * پیام از آیداد نوع: %TYPE% کاربر: %USER% زمان: %TIME% لینک: (ثابت داخل پترن)
 * لینک در متن تأییدشده پترن است و نباید داخل متغیر برود.
 */
export function getEmergencyPatternValues(
  type: EmergencyType,
  userName: string,
): Record<string, string> {
  const typeVar = process.env.TABANSMS_EMERGENCY_VAR_TYPE || "TYPE";
  const userVar = process.env.TABANSMS_EMERGENCY_VAR_USER || "USER";
  const timeVar = process.env.TABANSMS_EMERGENCY_VAR_TIME || "TIME";

  return {
    [typeVar]: clip(getEmergencyTypeLabel(type)),
    [userVar]: clip(userName),
    [timeVar]: clip(formatShortTime(new Date())),
  };
}

/**
 * پیام بله: کوتاه، واضح، با موقعیت و زمان.
 */
export function getEmergencyBaleTemplate(
  type: EmergencyType,
  userName: string,
  location?: LocationData,
): string {
  const label = getEmergencyTypeLabel(type);
  const locationLink = location ? formatLocationLink(location) : "نامشخص";
  const dateTime = formatDateTime(new Date());

  return `🚨 ${label}

از: ${userName}
زمان: ${dateTime}
موقعیت: ${locationLink}

اطلاع‌رسانی پیامکی به مخاطبین امن ارسال شد.
لطفاً سریع پیگیری کنید.`;
}
