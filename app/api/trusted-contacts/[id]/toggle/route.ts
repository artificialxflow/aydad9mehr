import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const existingContact = await prisma.trustedContact.findFirst({
      where: { id, userId: user.id },
    });

    if (!existingContact) {
      return NextResponse.json({ error: "مخاطب یافت نشد" }, { status: 404 });
    }

    const nextReceive = !existingContact.receiveSos;
    const contact = await prisma.trustedContact.update({
      where: { id },
      data: {
        receiveSos: nextReceive,
        isActive: nextReceive,
      },
    });

    return NextResponse.json({ contact });
  } catch (error) {
    console.error("Error toggling trusted contact:", error);
    return NextResponse.json(
      { error: "خطا در تغییر وضعیت مخاطب" },
      { status: 500 },
    );
  }
}
