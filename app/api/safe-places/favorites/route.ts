import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ favorites: [] });
  }

  try {
    const rows = await prisma.safePlaceFavorite.findMany({
      where: { userId: user.id },
      select: { safePlaceId: true },
    });
    return NextResponse.json({
      favorites: rows.map((r) => r.safePlaceId),
    });
  } catch (error) {
    console.error("[safe-places/favorites GET]", error);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { safePlaceId } = await req.json();
    const id = String(safePlaceId || "").trim();
    if (!id) {
      return NextResponse.json({ error: "شناسه مکان الزامی است" }, { status: 400 });
    }

    const place = await prisma.safePlace.findFirst({
      where: { id, isActive: true },
    });
    if (!place) {
      return NextResponse.json({ error: "مکان یافت نشد" }, { status: 404 });
    }

    await prisma.safePlaceFavorite.upsert({
      where: {
        userId_safePlaceId: { userId: user.id, safePlaceId: id },
      },
      create: { userId: user.id, safePlaceId: id },
      update: {},
    });

    return NextResponse.json({ success: true, safePlaceId: id });
  } catch (error) {
    console.error("[safe-places/favorites POST]", error);
    return NextResponse.json({ error: "خطا در ذخیره علاقه‌مندی" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("safePlaceId")?.trim();
    if (!id) {
      return NextResponse.json({ error: "شناسه مکان الزامی است" }, { status: 400 });
    }

    await prisma.safePlaceFavorite.deleteMany({
      where: { userId: user.id, safePlaceId: id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[safe-places/favorites DELETE]", error);
    return NextResponse.json({ error: "خطا" }, { status: 500 });
  }
}
