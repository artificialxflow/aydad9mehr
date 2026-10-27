import { prisma } from "@/lib/prisma";
import { sendBaleMessage } from "@/lib/bale";
import { sendSms } from "@/lib/tabanSms";
import {
  getEmergencyBaleTemplate,
  getEmergencyPatternValues,
  getEmergencySmsTemplate,
  type EmergencyType,
  type LocationData,
} from "./smsTemplates";

export type { EmergencyType } from "./smsTemplates";

export interface NotificationResult {
  success: boolean;
  contactId: string;
  contactName: string;
  error?: string;
}

export interface NotifyOptions {
  /** Skip Bale (e.g. live location interval updates) */
  skipBale?: boolean;
  /** فقط به این مخاطبین (دایره امن — هشدار تکی) */
  targetContactIds?: string[];
}

async function sendEmergencySmsToContact(
  phone: string,
  type: EmergencyType,
  userLabel: string,
  location?: LocationData,
) {
  const emergencyPattern = process.env.TABANSMS_EMERGENCY_PATTERN_CODE?.trim();

  if (emergencyPattern) {
    return sendSms({
      phone,
      patternCode: emergencyPattern,
      patternValues: getEmergencyPatternValues(type, userLabel),
    });
  }

  return sendSms({
    phone,
    message: getEmergencySmsTemplate(type, userLabel, location),
  });
}

export async function sendEmergencyNotification(
  userId: string,
  type: EmergencyType,
  location?: LocationData,
  options?: NotifyOptions,
): Promise<{ eventId: string; notifications: NotificationResult[] }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const event = await prisma.emergencyEvent.create({
    data: {
      userId,
      type,
      location: location ? (location as any) : null,
      status: "ACTIVE",
    },
  });

  const contacts = await prisma.trustedContact.findMany({
    where: {
      userId,
      isActive: true,
      receiveSos: true,
      ...(options?.targetContactIds?.length
        ? { id: { in: options.targetContactIds } }
        : {}),
    },
  });

  if (contacts.length === 0) {
    return { eventId: event.id, notifications: [] };
  }

  const userLabel = user.phone;
  const baleMessage = getEmergencyBaleTemplate(type, userLabel, location);

  // ۱. ابتدا SMS به مخاطبین (بله نوتیفیکیشن ندارد)
  const notificationPromises = contacts.map(
    async (contact): Promise<NotificationResult> => {
      try {
        console.log(
          `[Emergency] Sending ${type} SMS to ${contact.name} (${contact.phone})`,
        );

        const smsResult = await sendEmergencySmsToContact(
          contact.phone,
          type,
          userLabel,
          location,
        );

        await prisma.emergencyNotification.create({
          data: {
            eventId: event.id,
            contactId: contact.id,
            notificationType: "SMS",
            status: smsResult.success ? "SENT" : "FAILED",
            sentAt: smsResult.success ? new Date() : null,
            errorMessage: smsResult.error || null,
          },
        });

        if (smsResult.success) {
          console.log(`[Emergency] SMS sent successfully to ${contact.name}`);
        } else {
          console.error(
            `[Emergency] Failed to send SMS to ${contact.name}:`,
            smsResult.error,
          );
        }

        return {
          success: smsResult.success,
          contactId: contact.id,
          contactName: contact.name,
          error: smsResult.error,
        };
      } catch (error) {
        console.error(
          `[Emergency] Error sending SMS to ${contact.name}:`,
          error,
        );

        await prisma.emergencyNotification.create({
          data: {
            eventId: event.id,
            contactId: contact.id,
            notificationType: "SMS",
            status: "FAILED",
            errorMessage:
              error instanceof Error ? error.message : String(error),
          },
        });

        return {
          success: false,
          contactId: contact.id,
          contactName: contact.name,
          error: error instanceof Error ? error.message : String(error),
        };
      }
    },
  );

  const results = await Promise.allSettled(notificationPromises);
  const notifications: NotificationResult[] = results.map((result, index) => {
    if (result.status === "fulfilled") {
      return result.value;
    } else {
      const contact = contacts[index];
      console.error(
        `[Emergency] Promise rejected for ${contact?.name || "unknown"}:`,
        result.reason,
      );
      return {
        success: false,
        contactId: contact?.id || "",
        contactName: contact?.name || "Unknown",
        error: result.reason?.message || "خطای غیرمنتظره",
      };
    }
  });

  // فقط به شناسه عددی بله همان مخاطب. چت ثابت صاحب سامانه گیرنده نیست.
  if (!options?.skipBale) {
    for (const contact of contacts) {
      const chatId = String(contact.baleUsername || "").trim();
      if (!/^\d{5,15}$/.test(chatId)) {
        continue;
      }
      const baleResult = await sendBaleMessage(baleMessage, chatId);
      if (baleResult.success) {
        console.log(`[Emergency] Direct Bale sent to ${contact.name} (${chatId})`);
      } else {
        console.error(`[Emergency] Direct Bale failed for ${contact.name}:`, baleResult.error);
      }
    }
  }

  return {
    eventId: event.id,
    notifications,
  };
}
