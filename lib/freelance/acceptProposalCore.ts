import { prisma } from "@/lib/prisma";

/** پذیرش پیشنهاد پس از پرداخت موفق یا از API مستقیم */
export async function acceptProposalCore(proposalId: string, clientUserId: string): Promise<void> {
  const proposal = await prisma.proposal.findUnique({
    where: { id: proposalId },
    include: {
      project: true,
      consultant: { select: { userId: true } },
    },
  });

  if (!proposal) {
    throw new Error("پیشنهاد یافت نشد");
  }

  if (proposal.project.clientUserId !== clientUserId) {
    throw new Error("فقط موکل می‌تواند پیشنهاد را بپذیرد");
  }

  if (proposal.status === "accepted") {
    return;
  }

  if (proposal.status !== "pending" || proposal.project.status !== "open") {
    throw new Error("این پیشنهاد قابل پذیرش نیست");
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
}