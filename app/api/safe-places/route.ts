import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { dbSafePlaceToUi } from "@/lib/safe-places/mappers";

export async function GET() {
  const user = await getCurrentUser();

  try {
    const rows = await prisma.safePlace.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      take: 100,
    });

    let favoriteIds = new Set<string>();
    if (user) {
      const favs = await prisma.safePlaceFavorite.findMany({
        where: { userId: user.id },
        select: { safePlaceId: true },
      });
      favoriteIds = new Set(favs.map((f) => f.safePlaceId));
    }

    return NextResponse.json({
      places: rows.map((r) => dbSafePlaceToUi(r, favoriteIds)),
    });
  } catch (error) {
    console.error("[safe-places GET]", error);
    return NextResponse.json({ error: "خطا در بارگذاری مکان‌های امن" }, { status: 500 });
  }
}
