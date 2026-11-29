const ZIBAL_REQUEST_URL = "https://gateway.zibal.ir/v1/request";
const ZIBAL_VERIFY_URL = "https://gateway.zibal.ir/v1/verify";

export type ZibalRequestResult = {
  result: number;
  trackId?: number;
  message?: string;
};

export type ZibalVerifyResult = {
  result: number;
  amount?: number;
  refNumber?: number | string;
  cardNumber?: string;
  message?: string;
  paidAt?: string;
};

/** مبالغ UI/DB به تومان؛ زیبال ریال (×۱۰) */
export function tomanToRials(toman: number): number {
  if (!Number.isFinite(toman) || toman <= 0) {
    throw new Error("مبلغ معتبر نیست");
  }
  return Math.round(toman) * 10;
}

function getMerchant(): string {
  const merchant = process.env.ZIBAL_MERCHANT?.trim();
  if (!merchant) {
    throw new Error("درگاه پرداخت پیکربندی نشده است");
  }
  return merchant;
}

const ZIBAL_ERRORS_FA: Record<number, string> = {
  102: "مرچنت نامعتبر است",
  103: "مرچنت غیرفعال است",
  104: "مرچنت نامعتبر است",
  105: "amount نامعتبر است",
  106: "callbackUrl نامعتبر است",
  113: "amount کمتر از حداقل مجاز است",
  201: "قبلاً تأیید شده",
  202: "سفارش پرداخت نشده یا ناموفق بوده",
  203: "trackId نامعتبر است",
};

export function zibalResultMessageFa(result: number, fallback?: string): string {
  return ZIBAL_ERRORS_FA[result] || fallback || `خطای درگاه (کد ${result})`;
}

export async function requestZibalPayment(params: {
  amountInRials: number;
  callbackUrl: string;
  orderId: string;
  description: string;
  mobile?: string;
}): Promise<ZibalRequestResult> {
  const merchant = getMerchant();
  const body: Record<string, unknown> = {
    merchant,
    amount: params.amountInRials,
    callbackUrl: params.callbackUrl,
    orderId: params.orderId,
    description: params.description.slice(0, 120),
  };
  if (params.mobile?.trim()) {
    body.mobile = params.mobile.replace(/\D/g, "").slice(-11);
  }

  const res = await fetch(ZIBAL_REQUEST_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error("خطا در اتصال به درگاه پرداخت");
  }

  return (await res.json()) as ZibalRequestResult;
}

export async function verifyZibalPayment(trackId: number): Promise<ZibalVerifyResult> {
  const merchant = getMerchant();
  const res = await fetch(ZIBAL_VERIFY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ merchant, trackId }),
  });

  if (!res.ok) {
    throw new Error("خطا در تأیید پرداخت");
  }

  return (await res.json()) as ZibalVerifyResult;
}

export function zibalStartUrl(trackId: number | string): string {
  return `https://gateway.zibal.ir/start/${trackId}`;
}