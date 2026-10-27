import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  sendEmergencyNotification,
  type EmergencyType,
} from "@/lib/emergency/notify";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const type = (body.type as EmergencyType) || "SILENT";
    const { latitude, longitude, accuracy } = body;

    const location =
      latitude && longitude
        ? {
            latitude: Number(latitude),
            longitude: Number(longitude),
            accuracy: accuracy ? Number(accuracy) : undefined,
          }
        : undefined;

    const result = await sendEmergencyNotification(user.id, type, location, {
      targetContactIds: [id],
    });

    const sent = result.notifications.filter((n) => n.success).length;
    if (sent === 0) {
      return NextResponse.json(
        { error: "ارسال هشدار ناموفق بود. مخاطب فعال است؟" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      eventId: result.eventId,
      notificationsSent: sent,
    });
  } catch (error) {
    console.error("[trusted-contacts alert]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "خطا در ارسال هشدار",
      },
      { status: 500 },
    );
  }
}
