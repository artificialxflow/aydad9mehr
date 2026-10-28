import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbWalletTxToUi } from "@/lib/wallet/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user?.consultantProfile) {
    return NextResponse.json({ error: "پروفایل وکیل یافت نشد" }, { status: 403 });
  }

  try {
    const rows = await prisma.walletTransaction.findMany({
      where: { consultantProfileId: user.consultantProfile.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      transactions: rows.map(dbWalletTxToUi),
      unsettledIncome: user.consultantProfile.unsettledIncome ?? 0,
    });
  } catch (error) {
    console.error("[lawyer/wallet GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری کیف پول" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user?.consultantProfile) {
    return NextResponse.json({ error: "پروفایل وکیل یافت نشد" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const amount = Number(body.amount);
    const iban = String(body.iban || "").replace(/\s/g, "");

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: "مبلغ معتبر نیست" }, { status: 400 });
    }
    if (iban.length < 24) {
      return NextResponse.json({ error: "شماره شبا معتبر نیست" }, { status: 400 });
    }

    const row = await prisma.walletTransaction.create({
      data: {
        consultantProfileId: user.consultantProfile.id,
        amount: Math.round(amount),
        type: "payout",
        title: `درخواست تسویه به شبا ${iban.slice(0, 6)}…`,
        status: "pending",
        iban,
      },
    });

    await prisma.appNotification.create({
      data: {
        userId: user.id,
        title: "درخواست تسویه ثبت شد",
        message: "درخواست برداشت در صف بررسی قرار گرفت.",
        type: "system",
      },
    });

    return NextResponse.json({ transaction: dbWalletTxToUi(row) });
  } catch (error) {
    console.error("[lawyer/wallet POST]", error);
    return NextResponse.json({ error: "خطا در ثبت تسویه" }, { status: 500 });
  }
}
