import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbProposalToUi, dbProjectToUi } from "@/lib/freelance/mappers";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: proposalId } = await params;

  try {
    const proposal = await prisma.proposal.findUnique({
      where: { id: proposalId },
      include: {
        project: { include: { client: { select: { displayName: true, phone: true } } } },
        consultant: {
          select: {
            id: true,
            displayName: true,
            avatarUrl: true,
            specialty: true,
            rating: true,
            userId: true,
          },
        },
      },
    });

    if (!proposal) {
      return NextResponse.json({ error: "پیشنهاد یافت نشد" }, { status: 404 });
    }

    if (proposal.project.clientUserId !== user.id) {
      return NextResponse.json({ error: "فقط موکل می‌تواند پیشنهاد را بپذیرد" }, { status: 403 });
    }

    if (proposal.status !== "pending" || proposal.project.status !== "open") {
      return NextResponse.json({ error: "این پیشنهاد قابل پذیرش نیست" }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.proposal.update({
        where: { id: proposalId },
        data: { status: "accepted" },
      }),
      prisma.proposal.updateMany({
        where: { projectId: proposal.projectId, id: { not: proposalId } },
        data: { status: "rejected" },
      }),
      prisma.freelanceProject.update({
        where: { id: proposal.projectId },
        data: { status: "in_progress" },
      }),
    ]);

    await prisma.appNotification.create({
      data: {
        userId: proposal.consultant.userId,
        title: "پیشنهاد شما پذیرفته شد",
        message: `پروژه «${proposal.project.title}» به شما واگذار شد.`,
        type: "proposal",
      },
    });

    const updated = await prisma.proposal.findUnique({
      where: { id: proposalId },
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
        project: { include: { client: { select: { displayName: true, phone: true } } } },
      },
    });

    return NextResponse.json({
      proposal: updated ? dbProposalToUi(updated) : null,
      project: updated ? dbProjectToUi(updated.project) : null,
    });
  } catch (error) {
    console.error("[freelance/proposals/accept POST]", error);
    return NextResponse.json({ error: "خطا در پذیرش پیشنهاد" }, { status: 500 });
  }
}
