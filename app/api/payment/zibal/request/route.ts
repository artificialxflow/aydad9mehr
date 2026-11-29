import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { getPublicSiteBase } from "@/lib/payment/siteBase";
import {
  requestZibalPayment,
  tomanToRials,
  zibalResultMessageFa,
  zibalStartUrl,
} from "@/lib/zibal";

type ConsultationBody = {
  purpose: "consultation";
  consultantProfileId: string;
  subject: string;
  notes?: string;
};

type ProposalBody = {
  purpose: "proposal";
  proposalId: string;
};

function resolveConsultationFeeToman(profile: {
  consultationFeeFlat: number | null;
  ratePerMinute: number | null;
}): number {
  return profile.consultationFeeFlat ?? profile.ratePerMinute ?? 350000;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
  }

  let body: ConsultationBody | ProposalBody;
  try {
    body = (await req.json()) as ConsultationBody | ProposalBody;
  } catch {
    return NextResponse.json({ error: "بدنه درخواست نامعتبر است" }, { status: 400 });
  }

  const purpose = body.purpose;
  if (purpose !== "consultation" && purpose !== "proposal") {
    return NextResponse.json({ error: "نوع پرداخت نامعتبر است" }, { status: 400 });
  }

  try {
    let amountToman = 0;
    let purposeId = "";
    let description = "";

    if (purpose === "consultation") {
      const consultantProfileId = body.consultantProfileId?.trim() || "";
      const subject = body.subject?.trim() || "";
      const notes = body.notes?.trim();

      if (!consultantProfileId || !subject) {
        return NextResponse.json({ error: "وکیل و موضوع الزامی است" }, { status: 400 });
      }

      const consultant = await prisma.consultantProfile.findFirst({
        where: { id: consultantProfileId, approvalStatus: "APPROVED" },
      });
      if (!consultant) {
        return NextResponse.json({ error: "وکیل فعال یافت نشد" }, { status: 404 });
      }

      amountToman = resolveConsultationFeeToman(consultant);
      if (amountToman < 1000) {
        return NextResponse.json({ error: "مبلغ مشاوره تعریف نشده است" }, { status: 400 });
      }

      const consultation = await prisma.consultationRequest.create({
        data: {
          userId: user.id,
          consultantProfileId,
          subject,
          notes,
          fee: amountToman,
          price: amountToman,
          status: "AWAITING_PAYMENT",
        },
      });

      purposeId = consultation.id;
      description = `مشاوره آیداد — ${subject.slice(0, 60)}`;
    } else {
      const proposalId = body.proposalId?.trim() || "";
      if (!proposalId) {
        return NextResponse.json({ error: "شناسه پیشنهاد الزامی است" }, { status: 400 });
      }

      const proposal = await prisma.proposal.findUnique({
        where: { id: proposalId },
        include: { project: true },
      });

      if (!proposal) {
        return NextResponse.json({ error: "پیشنهاد یافت نشد" }, { status: 404 });
      }

      if (proposal.project.clientUserId !== user.id) {
        return NextResponse.json({ error: "دسترسی مجاز نیست" }, { status: 403 });
      }

      if (proposal.status !== "pending" || proposal.project.status !== "open") {
        return NextResponse.json({ error: "این پیشنهاد قابل پرداخت نیست" }, { status: 400 });
      }

      const existingPaid = await prisma.paymentTransaction.findFirst({
        where: { purpose: "proposal", purposeId: proposalId, status: "PAID" },
      });
      if (existingPaid) {
        return NextResponse.json({ error: "این پیشنهاد قبلاً پرداخت شده است" }, { status: 400 });
      }

      amountToman = proposal.price;
      if (amountToman < 1000) {
        return NextResponse.json({ error: "مبلغ پیشنهاد نامعتبر است" }, { status: 400 });
      }

      purposeId = proposalId;
      description = `حق‌الوکاله آیداد — ${proposal.project.title.slice(0, 50)}`;
    }

    const amountRials = tomanToRials(amountToman);
    const payment = await prisma.paymentTransaction.create({
      data: {
        userId: user.id,
        purpose,
        purposeId,
        amountToman,
        amountRials,
        status: "PENDING",
        description,
      },
    });

    const callbackUrl = `${getPublicSiteBase()}/api/payment/zibal/callback`;
    const zibal = await requestZibalPayment({
      amountInRials: amountRials,
      callbackUrl,
      orderId: payment.id,
      description,
      mobile: user.phone,
    });

    if (zibal.result !== 100 || !zibal.trackId) {
      await prisma.paymentTransaction.update({
        where: { id: payment.id },
        data: { status: "FAILED", zibalResult: zibal.result },
      });

      if (purpose === "consultation") {
        await prisma.consultationRequest.updateMany({
          where: { id: purposeId, status: "AWAITING_PAYMENT" },
          data: { status: "PAYMENT_FAILED" },
        });
      }

      return NextResponse.json(
        { error: zibalResultMessageFa(zibal.result, zibal.message) },
        { status: 502 },
      );
    }

    await prisma.paymentTransaction.update({
      where: { id: payment.id },
      data: { trackId: String(zibal.trackId), zibalResult: zibal.result },
    });

    return NextResponse.json({
      redirectUrl: zibalStartUrl(zibal.trackId),
      trackId: String(zibal.trackId),
      paymentId: payment.id,
    });
  } catch (error) {
    console.error("[payment/zibal/request POST]", error);
    const message = error instanceof Error ? error.message : "خطا در ایجاد پرداخت";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}