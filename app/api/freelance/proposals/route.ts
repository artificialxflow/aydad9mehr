import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbProposalToUi } from "@/lib/freelance/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const consultantId = user.consultantProfile?.id;
    const where = consultantId
      ? { OR: [{ project: { clientUserId: user.id } }, { consultantProfileId: consultantId }] }
      : { project: { clientUserId: user.id } };

    const rows = await prisma.proposal.findMany({
      where,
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
      take: 100,
    });

    return NextResponse.json({
      proposals: rows.map((r) => dbProposalToUi(r)),
    });
  } catch (error) {
    console.error("[freelance/proposals GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری پیشنهادها" }, { status: 500 });
  }
}
