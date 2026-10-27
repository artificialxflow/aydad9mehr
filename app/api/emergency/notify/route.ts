import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import {
  sendEmergencyNotification,
  type EmergencyType,
} from "@/lib/emergency/notify";

const ALLOWED_TYPES: EmergencyType[] = [
  "CAR_THREAT",
  "ACCIDENT",
  "THREAT",
  "AUDIO",
  "IMAGE",
  "SHAKE",
  "HELP_ELDERLY",
  "HELP_WOMEN",
  "HELP_STUDENTS",
  "SILENT",
  "EVIDENCE",
  "STALKING",
];

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { type, latitude, longitude, accuracy, skipBale } = body;

    if (!type || !ALLOWED_TYPES.includes(type as EmergencyType)) {
      return NextResponse.json(
        {
          error: `نوع رویداد باید یکی از موارد زیر باشد: ${ALLOWED_TYPES.join(", ")}`,
        },
        { status: 400 },
      );
    }

    const location =
      latitude && longitude
        ? {
            latitude: Number(latitude),
            longitude: Number(longitude),
            accuracy: accuracy ? Number(accuracy) : undefined,
          }
        : undefined;

    const result = await sendEmergencyNotification(
      user.id,
      type as EmergencyType,
      location,
      { skipBale: Boolean(skipBale) },
    );

    return NextResponse.json({
      success: true,
      eventId: result.eventId,
      notificationsSent: result.notifications.filter((n) => n.success).length,
      notificationsTotal: result.notifications.length,
    });
  } catch (error) {
    console.error("Error sending emergency notification:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "خطا در ارسال اطلاع‌رسانی",
      },
      { status: 500 },
    );
  }
}
