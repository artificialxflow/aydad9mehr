import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import {
  dbSecurityToUi,
  defaultSecuritySettings,
} from "@/lib/user/security-settings";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let row = await prisma.userSecuritySettings.findUnique({
      where: { userId: user.id },
    });

    if (!row) {
      row = await prisma.userSecuritySettings.create({
        data: { userId: user.id },
      });
    }

    return NextResponse.json({ settings: dbSecurityToUi(row) });
  } catch (error) {
    console.error("[user/security-settings GET]", error);
    return NextResponse.json(
      { settings: defaultSecuritySettings },
      { status: 200 },
    );
  }
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data: Record<string, boolean> = {};
    if (typeof body.silentSos === "boolean") data.silentSos = body.silentSos;
    if (typeof body.autoRecordAudioOnSos === "boolean") {
      data.autoRecordAudioOnSos = body.autoRecordAudioOnSos;
    }
    if (typeof body.shakeSensorEnabled === "boolean") {
      data.shakeSensorEnabled = body.shakeSensorEnabled;
    }
    if (typeof body.pinLockEnabled === "boolean") {
      data.pinLockEnabled = body.pinLockEnabled;
    }

    const row = await prisma.userSecuritySettings.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...data },
      update: data,
    });

    return NextResponse.json({ settings: dbSecurityToUi(row) });
  } catch (error) {
    console.error("[user/security-settings PATCH]", error);
    return NextResponse.json({ error: "خطا در ذخیره تنظیمات" }, { status: 500 });
  }
}
