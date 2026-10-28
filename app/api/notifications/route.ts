import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbNotificationToUi } from "@/lib/notifications/mappers";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  try {
    const rows = await prisma.appNotification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      notifications: rows.map(dbNotificationToUi),
    });
  } catch (error) {
    console.error("[notifications GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری اعلان‌ها" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const markAll = body.markAll === true;

    if (markAll) {
      await prisma.appNotification.updateMany({
        where: { userId: user.id, readAt: null },
        data: { readAt: new Date() },
      });
    } else if (body.id) {
      await prisma.appNotification.updateMany({
        where: { userId: user.id, id: String(body.id) },
        data: { readAt: new Date() },
      });
    }

    const rows = await prisma.appNotification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      notifications: rows.map(dbNotificationToUi),
    });
  } catch (error) {
    console.error("[notifications PATCH]", error);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
