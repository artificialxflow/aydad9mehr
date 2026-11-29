import { prisma } from "@/lib/prisma";
import type { PaymentTransaction } from "@prisma/client";

const PAYMENT_TITLE_MARKER = "paymentId:";

function netTomanAfterCommission(grossToman: number, commissionPercent: number): number {
  const pct = Math.min(100, Math.max(0, commissionPercent));
  return Math.round((grossToman * (100 - pct)) / 100);
}

async function resolveConsultantProfileId(payment: PaymentTransaction): Promise<{
  consultantProfileId: string;
  title: string;
} | null> {
  if (payment.purpose === "consultation") {
    const row = await prisma.consultationRequest.findUnique({
      where: { id: payment.purposeId },
      select: { consultantProfileId: true, subject: true },
    });
    if (!row) return null;
    return {
      consultantProfileId: row.consultantProfileId,
      title: `واریز مشاوره — ${row.subject.slice(0, 40)} (${PAYMENT_TITLE_MARKER}${payment.id})`,
    };
  }

  if (payment.purpose === "proposal") {
    const row = await prisma.proposal.findUnique({
      where: { id: payment.purposeId },
      include: { project: { select: { title: true } } },
    });
    if (!row) return null;
    return {
      consultantProfileId: row.consultantProfileId,
      title: `واریز حق‌الوکاله — ${row.project.title.slice(0, 40)} (${PAYMENT_TITLE_MARKER}${payment.id})`,
    };
  }

  return null;
}

/** بستانکار کیف پول وکیل پس از PAID — idempotent بر اساس paymentId در title */
export async function creditConsultantFromPayment(payment: PaymentTransaction): Promise<void> {
  if (payment.status !== "PAID") return;

  const marker = `${PAYMENT_TITLE_MARKER}${payment.id}`;
  const already = await prisma.walletTransaction.findFirst({
    where: { title: { contains: marker } },
  });
  if (already) return;

  const resolved = await resolveConsultantProfileId(payment);
  if (!resolved) return;

  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  const commission = settings?.platformCommissionPercent ?? 12;
  const netAmount = netTomanAfterCommission(payment.amountToman, commission);
  if (netAmount <= 0) return;

  await prisma.$transaction([
    prisma.walletTransaction.create({
      data: {
        consultantProfileId: resolved.consultantProfileId,
        amount: netAmount,
        type: "credit",
        title: resolved.title,
        status: "successful",
      },
    }),
    prisma.consultantProfile.update({
      where: { id: resolved.consultantProfileId },
      data: { unsettledIncome: { increment: netAmount } },
    }),
  ]);
}