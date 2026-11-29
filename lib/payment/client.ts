async function parseError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  throw new Error((data as { error?: string }).error || fallback);
}

export type ZibalPaymentPurpose =
  | {
      purpose: "consultation";
      consultantProfileId: string;
      subject: string;
      notes?: string;
    }
  | {
      purpose: "proposal";
      proposalId: string;
    };

export async function startZibalPayment(body: ZibalPaymentPurpose): Promise<{ redirectUrl: string }> {
  const res = await fetch("/api/payment/zibal/request", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!res.ok) await parseError(res, "خطا در اتصال به درگاه پرداخت");
  const data = (await res.json()) as { redirectUrl: string };
  if (!data.redirectUrl) {
    throw new Error("آدرس درگاه دریافت نشد");
  }
  return data;
}