import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { sendBaleMedia } from "@/lib/bale";
import {
  sendEmergencyNotification,
  type EmergencyType,
} from "@/lib/emergency/notify";
import type { LocationData } from "@/lib/emergency/smsTemplates";
import { saveEmergencyMediaFile } from "@/lib/uploads/emergencyMedia";

const MAX_BYTES = 15 * 1024 * 1024; // 15MB

function defaultFilename(mediaType: string): string {
  if (mediaType === "IMAGE") return "emergency.jpg";
  if (mediaType === "VIDEO") return "emergency.mp4";
  return "emergency-audio.webm";
}

function mediaCaption(mediaType: string, phone: string, location?: LocationData): string {
  const icon =
    mediaType === "IMAGE"
      ? "📷 تصویر اضطراری آیداد"
      : mediaType === "VIDEO"
        ? "🎬 ویدئو اضطراری آیداد"
        : "🎙️ صوت اضطراری آیداد";
  return [
    icon,
    `کاربر: ${phone}`,
    location
      ? `موقعیت: https://maps.google.com/?q=${location.latitude},${location.longitude}`
      : "موقعیت: نامشخص",
  ].join("\n");
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const form = await req.formData();
    const file = form.get("file");
    const mediaType = String(form.get("type") || "").toUpperCase();
    const latitude = form.get("latitude");
    const longitude = form.get("longitude");
    const accuracy = form.get("accuracy");
    // اگر هشدار متنی قبلاً ارسال شده (مثلاً شروع ضبط مخفی)
    const uploadOnly =
      String(form.get("uploadOnly") || "") === "true" ||
      String(form.get("uploadOnly") || "") === "1";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "فایل الزامی است" },
        { status: 400 },
      );
    }

    if (mediaType !== "AUDIO" && mediaType !== "IMAGE" && mediaType !== "VIDEO") {
      return NextResponse.json(
        { error: "type باید AUDIO یا IMAGE یا VIDEO باشد" },
        { status: 400 },
      );
    }

    const mimeType = file.type || "application/octet-stream";
    if (
      mediaType === "VIDEO" &&
      mimeType !== "application/octet-stream" &&
      !mimeType.startsWith("video/")
    ) {
      return NextResponse.json(
        { error: "فرمت ویدئو پشتیبانی نمی‌شود" },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "حجم فایل نامعتبر است (حداکثر ۱۵ مگابایت)" },
        { status: 400 },
      );
    }

    const location: LocationData | undefined =
      latitude && longitude
        ? {
            latitude: Number(latitude),
            longitude: Number(longitude),
            accuracy: accuracy ? Number(accuracy) : undefined,
          }
        : undefined;

    const emergencyType = mediaType as EmergencyType;

    let eventId: string | null = null;
    let notificationsSent = 0;
    let notificationsTotal = 0;

    if (!uploadOnly) {
      // متن هشدار + SMS مخاطبین (رسانه جدا با کپشن به بله می‌رود)
      const result = await sendEmergencyNotification(
        user.id,
        emergencyType,
        location,
        { skipBale: true },
      );
      eventId = result.eventId;
      notificationsSent = result.notifications.filter((n) => n.success).length;
      notificationsTotal = result.notifications.length;
    } else {
      const created = await prisma.emergencyEvent.create({
        data: {
          userId: user.id,
          type: emergencyType,
          location: location ? (location as object) : undefined,
          status: "ACTIVE",
        },
      });
      eventId = created.id;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = file.name || defaultFilename(mediaType);
    const { publicUrl } = await saveEmergencyMediaFile(user.id, filename, buffer);

    if (eventId) {
      await prisma.emergencyEvent.update({
        where: { id: eventId },
        data: {
          ...(mediaType === "AUDIO"
            ? { audioUrl: publicUrl }
            : mediaType === "IMAGE"
              ? { imageUrl: publicUrl }
              : { videoUrl: publicUrl }),
          location: location ? (location as object) : undefined,
        },
      });
    }

    const caption = mediaCaption(mediaType, user.phone, location);

    const contacts = await prisma.trustedContact.findMany({
      where: { userId: user.id, isActive: true },
    });
    const chatIds = contacts
      .map((contact) => String(contact.baleUsername || "").trim())
      .filter((chatId) => /^\d{5,15}$/.test(chatId));

    let baleSent = false;
    let baleError: string | null = null;
    if (chatIds.length === 0) {
      baleError = "هیچ مخاطبی شناسه عددی بله ندارد.";
    } else {
      for (const chatId of chatIds) {
        const baleKind =
          mediaType === "IMAGE"
            ? "photo"
            : mediaType === "VIDEO"
              ? "video"
              : "document";

        let baleMedia = await sendBaleMedia({
          kind: baleKind,
          buffer,
          filename,
          mimeType,
          caption,
          targetChatId: chatId,
        });

        if (
          mediaType === "VIDEO" &&
          !baleMedia.success &&
          !baleMedia.skipped
        ) {
          baleMedia = await sendBaleMedia({
            kind: "document",
            buffer,
            filename,
            mimeType,
            caption,
            targetChatId: chatId,
          });
        }

        if (baleMedia.success && !baleMedia.skipped) {
          baleSent = true;
        } else if (!baleMedia.skipped) {
          baleError = baleMedia.error || "ارسال بله ناموفق بود";
          console.error("[Emergency media] Bale upload failed:", baleError);
        }
      }
    }

    return NextResponse.json({
      success: true,
      eventId,
      baleSent,
      baleSkipped: chatIds.length === 0,
      baleError,
      notificationsSent,
      notificationsTotal,
    });
  } catch (error) {
    console.error("Error uploading emergency media:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "خطا در ارسال رسانه اضطراری",
      },
      { status: 500 },
    );
  }
}
