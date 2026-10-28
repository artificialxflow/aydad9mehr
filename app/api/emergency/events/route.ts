import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbEventToUi } from "@/lib/events/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rows = await prisma.emergencyEvent.findMany({
      where: { userId: user.id },
      include: { user: { select: { phone: true, displayName: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      events: rows.map(dbEventToUi),
    });
  } catch (error) {
    console.error("[emergency/events GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری رویدادها" }, { status: 500 });
  }
}
