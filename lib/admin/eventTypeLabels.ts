/** برچسب فارسی نوع رویداد برای آمار ادمین */
export const EVENT_TYPE_LABEL_FA: Record<string, string> = {
  SOS: 'هشدار SOS',
  LOCATION: 'اشتراک موقعیت',
  HELP_WOMEN: 'کمک به بانوان',
  HELP_ELDERLY: 'کمک به سالمندان',
  HELP_STUDENTS: 'کمک به دانش‌آموزان',
  ACCIDENT: 'تصادف و سانحه',
  AUDIO: 'ضبط صدای محیط',
  IMAGE: 'عکس و مدرک',
  VIDEO: 'ویدئو',
  SHAKE: 'تکان شدید گوشی',
  THREAT: 'تهدید و تعقیب',
  STALKING: 'تعقیب',
  HARASSMENT: 'مزاحمت',
  CAR_THREAT: 'خطر در خودرو',
  SILENT: 'هشدار بی‌صدا',
  EVIDENCE: 'ثبت مدرک',
};

export function eventTypeLabelFa(type: string, typeLabelFa?: string | null): string {
  if (typeLabelFa?.trim()) return typeLabelFa.trim();
  return EVENT_TYPE_LABEL_FA[type] || type;
}
