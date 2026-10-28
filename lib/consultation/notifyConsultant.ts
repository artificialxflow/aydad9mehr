import { sendBaleMessage } from '@/lib/bale';
import { sendSms } from '@/lib/tabanSms';
import { prisma } from '@/lib/prisma';

export async function notifyConsultantNewRequest(params: {
  consultantProfileId: string;
  clientName: string;
  subject: string;
  requestId: string;
}) {
  const profile = await prisma.consultantProfile.findUnique({
    where: { id: params.consultantProfileId },
    include: { user: true },
  });

  if (!profile) {
    return { sms: { success: false, error: 'consultant not found' }, bale: { success: false } };
  }

  const phone = profile.consultPhone || profile.user.phone;
  const smsText = `آیداد: درخواست مشاوره جدید از ${params.clientName} — ${params.subject.slice(0, 80)}. کد: ${params.requestId.slice(-6)}`;

  const smsResult = await sendSms({ phone, message: smsText });

  let baleResult: Awaited<ReturnType<typeof sendBaleMessage>> = { success: true, skipped: true };
  const chatId = profile.user.baleUsername?.trim();
  if (chatId && /^\d{5,15}$/.test(chatId)) {
    baleResult = await sendBaleMessage(
      `📋 درخواست مشاوره جدید\nموضوع: ${params.subject}\nموکل: ${params.clientName}`,
      chatId,
    );
  }

  return { sms: smsResult, bale: baleResult };
}
