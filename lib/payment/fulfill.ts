import { prisma } from "@/lib/prisma";
import { notifyConsultantNewRequest } from "@/lib/consultation/notifyConsultant";
import { acceptProposalCore } from "@/lib/freelance/acceptProposalCore";

export async function fulfillPaidTransaction(paymentId: string): Promise<void> {
  const payment = await prisma.paymentTransaction.findUnique({
    where: { id: paymentId },
  });

  if (!payment || payment.status !== "PAID") {
    return;
  }

  if (payment.purpose === "consultation") {
    const row = await prisma.consultationRequest.findUnique({
      where: { id: payment.purposeId },
      include: { user: { select: { displayName: true } } },
    });
    if (!row) return;

    if (row.status === "AWAITING_PAYMENT" || row.status === "PAYMENT_FAILED") {
      await prisma.consultationRequest.update({
        where: { id: row.id },
        data: { status: "PENDING" },
      });

      void notifyConsultantNewRequest({
        consultantProfileId: row.consultantProfileId,
        clientName: row.user.displayName || "کاربر آیداد",
        subject: row.subject,
        requestId: row.id,
      });
    }
    return;
  }

  if (payment.purpose === "proposal") {
    await acceptProposalCore(payment.purposeId, payment.userId);
  }
}