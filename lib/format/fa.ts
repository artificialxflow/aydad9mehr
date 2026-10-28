const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'] as const;

/** تبدیل ارقام لاتین به فارسی در هر رشته/عدد (فقط نمایش UI). */
export function toFaDigits(val: string | number): string {
  return String(val).replace(/\d/g, (d) => FA_DIGITS[Number(d)] ?? d);
}

/** عدد با جداکننده هزارگان و ارقام فارسی. */
export function formatFaNumber(n: number): string {
  if (!Number.isFinite(n)) return toFaDigits(String(n));
  return n.toLocaleString('fa-IR');
}

/**
 * قالب خوانا برای موبایل ایران — فقط UI.
 * ورودی API و input همان 09xxxxxxxxx لاتین بماند.
 */
export function formatFaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith('98') && local.length >= 12) {
    local = `0${local.slice(2)}`;
  }
  if (local.length === 11 && local.startsWith('09')) {
    const grouped = `${local.slice(0, 4)} ${local.slice(4, 7)} ${local.slice(7)}`;
    return toFaDigits(grouped);
  }
  return toFaDigits(phone);
}

/** کلاس/اتریبیوت برای نمایش شماره در صفحات RTL بدون برعکس شدن ارقام */
export const phoneDisplayProps = {
  dir: 'ltr' as const,
  className: 'tabular-nums inline-block text-left [unicode-bidi:isolate]',
};

/** شمارش و اعداد کوچک در متن (مثلاً تعداد آیتم). */
export function formatFaCount(n: number): string {
  return formatFaNumber(n);
}

/** امتیاز اعشاری (مثلاً ۴.۹) — فقط نمایش. */
export function formatFaRating(n: number, decimals = 1): string {
  return toFaDigits(n.toFixed(decimals));
}
