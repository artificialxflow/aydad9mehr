import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbProposalToUi } from "@/lib/freelance/mappers";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: projectId } = await params;

  try {
    const project = await prisma.freelanceProject.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      return NextResponse.json({ error: "پروژه یافت نشد" }, { status: 404 });
    }

    const rows = await prisma.proposal.findMany({
      where: { projectId },
      include: {
        consultant: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
            specialty: true,
            rating: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      proposals: rows.map((r) => dbProposalToUi(r)),
    });
  } catch (error) {
    console.error("[freelance/projects/id/proposals GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری پیشنهادها" }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user?.consultantProfile) {
    return NextResponse.json({ error: "فقط وکیل تأیید‌شده می‌تواند پیشنهاد دهد" }, { status: 403 });
  }

  if (user.consultantProfile.approvalStatus !== "APPROVED") {
    return NextResponse.json({ error: "پروفایل وکیل هنوز تأیید نشده است" }, { status: 403 });
  }

  const { id: projectId } = await params;

  try {
    const project = await prisma.freelanceProject.findUnique({
      where: { id: projectId },
      include: { client: true },
    });
    if (!project || project.status !== "open") {
      return NextResponse.json({ error: "پروژه برای پیشنهاد باز نیست" }, { status: 400 });
    }

    const body = await req.json();
    const price = Number(body.price);
    const estimatedDays = Number(body.estimatedDays);
    const coverLetter = String(body.coverLetter || "").trim();

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "قیمت پیشنهاد معتبر نیست" }, { status: 400 });
    }
    if (!coverLetter || coverLetter.length < 10) {
      return NextResponse.json({ error: "توضیح پیشنهاد کوتاه است" }, { status: 400 });
    }

    const existing = await prisma.proposal.findFirst({
      where: {
        projectId,
        consultantProfileId: user.consultantProfile.id,
      },
    });
    if (existing) {
      return NextResponse.json({ error: "قبلاً برای این پروژه پیشنهاد داده‌اید" }, { status: 400 });
    }

    const row = await prisma.proposal.create({
      data: {
        projectId,
        consultantProfileId: user.consultantProfile.id,
        price: Math.round(price),
        estimatedDays: Number.isFinite(estimatedDays) && estimatedDays > 0 ? estimatedDays : 7,
        coverLetter,
        status: "pending",
      },
      include: {
        consultant: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
            specialty: true,
            rating: true,
          },
        },
      },
    });

    await prisma.freelanceProject.update({
      where: { id: projectId },
      data: { proposalsCount: { increment: 1 } },
    });

    await prisma.appNotification.create({
      data: {
        userId: project.clientUserId,
        title: "پیشنهاد جدید وکیل",
        message: `${user.consultantProfile.displayName} برای «${project.title}» پیشنهاد قیمت داد.`,
        type: "proposal",
      },
    });

    return NextResponse.json({ proposal: dbProposalToUi(row) });
  } catch (error) {
    console.error("[freelance/projects/id/proposals POST]", error);
    return NextResponse.json({ error: "خطا در ثبت پیشنهاد" }, { status: 500 });
  }
}
