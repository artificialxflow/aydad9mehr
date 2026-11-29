import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPublicSiteBase } from "@/lib/payment/siteBase";
import { fulfillPaidTransaction } from "@/lib/payment/fulfill";
import { verifyZibalPayment } from "@/lib/zibal";

function resultRedirect(
  params: { status: "success" | "failed"; trackId?: string; ref?: string; message?: string },
): NextResponse {
  const base = getPublicSiteBase();
  const url = new URL("/payment/result", base);
  url.searchParams.set("status", params.status);
  if (params.trackId) url.searchParams.set("trackId", params.trackId);
  if (params.ref) url.searchParams.set("ref", params.ref);
  if (params.message) url.searchParams.set("message", params.message);
  return NextResponse.redirect(url.toString());
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const trackIdRaw = searchParams.get("trackId");
  const success = searchParams.get("success");
  const orderId = searchParams.get("orderId")?.trim();

  const trackId = trackIdRaw ? Number(trackIdRaw) : NaN;
  const trackIdStr = trackIdRaw?.trim() || "";

  let payment =
    (orderId
      ? await prisma.paymentTransaction.findUnique({ where: { id: orderId } })
      : null) ||
  (trackIdStr ? await prisma.paymentTransaction.findFirst({ where: { trackId: trackIdStr } }) : null);

  if (!payment) {
    return resultRedirect({ status: "failed", trackId: trackIdStr, message: "تراکنش یافت نشد" });
  }

  if (payment.status === "PAID") {
    await fulfillPaidTransaction(payment.id);
    return resultRedirect({
      status: "success",
      trackId: payment.trackId || trackIdStr,
      ref: payment.refNumber || undefined,
    });
  }

  if (success !== "1") {
    await prisma.paymentTransaction.update({
      where: { id: payment.id },
      data: { status: "FAILED" },
    });

    if (payment.purpose === "consultation") {
      await prisma.consultationRequest.updateMany({
        where: { id: payment.purposeId, status: "AWAITING_PAYMENT" },
        data: { status: "PAYMENT_FAILED" },
      });
    }

    return resultRedirect({ status: "failed", trackId: payment.trackId || trackIdStr });
  }

  if (!Number.isFinite(trackId)) {
    return resultRedirect({ status: "failed", trackId: trackIdStr, message: "شناسه پیگیری نامعتبر" });
  }

  try {
    const verified = await verifyZibalPayment(trackId);

    const ok = verified.result === 100 || verified.result === 201;
    if (!ok) {
      await prisma.paymentTransaction.update({
        where: { id: payment.id },
        data: { status: "FAILED", zibalResult: verified.result },
      });
      return resultRedirect({
        status: "failed",
        trackId: trackIdStr,
        message: verified.message || "تأیید پرداخت ناموفق",
      });
    }

    const paidRials =
      typeof verified.amount === "number" ? verified.amount : payment.amountRials;
    if (paidRials !== payment.amountRials) {
      await prisma.paymentTransaction.update({
        where: { id: payment.id },
        data: { status: "FAILED", zibalResult: verified.result },
      });
      return resultRedirect({
        status: "failed",
        trackId: trackIdStr,
        message: "مبلغ پرداختی با سفارش مطابقت ندارد",
      });
    }

    const refNumber =
      verified.refNumber !== undefined && verified.refNumber !== null
        ? String(verified.refNumber)
        : null;

    await prisma.paymentTransaction.update({
      where: { id: payment.id },
      data: {
        status: "PAID",
        zibalResult: verified.result,
        refNumber,
        cardNumber: verified.cardNumber || null,
        paidAt: new Date(),
        trackId: trackIdStr || payment.trackId,
      },
    });

    await fulfillPaidTransaction(payment.id);

    return resultRedirect({
      status: "success",
      trackId: trackIdStr || payment.trackId || undefined,
      ref: refNumber || undefined,
    });
  } catch (error) {
    console.error("[payment/zibal/callback GET]", error);
    return resultRedirect({
      status: "failed",
      trackId: trackIdStr,
      message: "خطا در پردازش بازگشت از درگاه",
    });
  }
}