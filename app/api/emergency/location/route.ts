import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { sendEmergencyNotification } from "@/lib/emergency/notify";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { latitude, longitude, accuracy, skipBale } = body;

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: "موقعیت (latitude و longitude) الزامی است" },
        { status: 400 },
      );
    }

    const location = {
      latitude: Number(latitude),
      longitude: Number(longitude),
      accuracy: accuracy ? Number(accuracy) : undefined,
    };

    const result = await sendEmergencyNotification(
      user.id,
      "LOCATION",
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
    console.error("Error sending location:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "خطا در ارسال موقعیت",
      },
      { status: 500 },
    );
  }
}
