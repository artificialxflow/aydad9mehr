interface SendSmsParams {
  phone: string;
  message?: string;
  patternCode?: string;
  patternValues?: Record<string, string>;
}

interface TabanSmsResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  errorCode?: string;
}

interface TabanApiResponse {
  data: {
    message_outbox_ids?: number[];
  } | null;
  meta: {
    status: boolean;
    message: string;
    message_code?: string;
    errors?: Record<string, string[]>;
  };
}

function formatRecipientToE164(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('98')) return `+${digits}`;
  if (digits.startsWith('09')) return `+98${digits.slice(1)}`;
  if (digits.startsWith('9') && digits.length === 10) return `+98${digits}`;
  if (phone.startsWith('+')) return phone;
  return `+98${digits}`;
}

function formatSenderToE164(sender: string): string {
  const digits = sender.replace(/\D/g, '');
  if (digits.startsWith('98')) return `+${digits}`;
  if (digits.startsWith('0')) return `+98${digits.slice(1)}`;
  if (sender.startsWith('+')) return sender;
  return `+98${digits}`;
}

function sanitizeSmsError(raw: string): string {
  const text = String(raw || '').trim();
  if (
    !text ||
    text.startsWith('<') ||
    /<\/?[a-z][\s\S]*>/i.test(text) ||
    /link\s+rel=/i.test(text) ||
    /<!DOCTYPE/i.test(text)
  ) {
    return 'سرویس پیامک پاسخ نامعتبر برگرداند. کلید API و پترن تابان را بررسی کنید.';
  }
  return text.substring(0, 200);
}

export async function sendSms(params: SendSmsParams): Promise<TabanSmsResponse> {
  const baseUrl = process.env.TABANSMS_BASE_URL;
  const apiKey = process.env.TABANSMS_API_KEY;
  const senderNumber = process.env.TABANSMS_SENDER_NUMBER;

  if (!baseUrl || !apiKey || !senderNumber) {
    return {
      success: false,
      error: 'تنظیمات تابان اس‌ام‌اس کامل نیست.',
      errorCode: 'CONFIG_ERROR',
    };
  }

  if (process.env.NODE_ENV === 'development' && params.message) {
    console.log(`[DEV] Emergency SMS would be sent to ${params.phone}`);
    return { success: true, messageId: 'dev-mock-id' };
  }

  let body: Record<string, unknown>;

  if (params.patternCode && params.patternValues) {
    body = {
      sending_type: 'pattern',
      from_number: formatSenderToE164(senderNumber),
      code: params.patternCode,
      recipients: [formatRecipientToE164(params.phone)],
      params: params.patternValues,
    };
  } else if (params.message) {
    body = {
      sending_type: 'webservice',
      from_number: formatSenderToE164(senderNumber),
      message: params.message,
      recipients: [formatRecipientToE164(params.phone)],
    };
  } else {
    return {
      success: false,
      error: 'برای ارسال SMS باید message یا patternCode مشخص شود.',
      errorCode: 'INVALID_PARAMS',
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: apiKey.trim(),
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      let errorMessage = `خطا در ارسال پیامک (${res.status})`;
      const contentType = res.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        try {
          const errorData = await res.json();
          if (errorData.meta?.message) errorMessage = errorData.meta.message;
        } catch {
          /* ignore */
        }
      } else {
        try {
          errorMessage = sanitizeSmsError(await res.text());
        } catch {
          /* ignore */
        }
      }
      return {
        success: false,
        error: sanitizeSmsError(errorMessage),
        errorCode: String(res.status),
      };
    }

    const data: TabanApiResponse = await res.json();
    if (data.meta.status && data.data?.message_outbox_ids?.length) {
      return { success: true, messageId: String(data.data.message_outbox_ids[0]) };
    }

    return {
      success: false,
      error: sanitizeSmsError(data.meta.message || 'خطا در ارسال پیامک'),
      errorCode: data.meta.message_code || String(res.status),
    };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return { success: false, error: 'زمان ارسال پیامک به پایان رسید', errorCode: 'TIMEOUT' };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : 'خطای شبکه در ارسال پیامک',
      errorCode: 'NETWORK_ERROR',
    };
  }
}

export async function sendOtpSms(phone: string, code: string): Promise<void> {
  const patternCode = process.env.TABANSMS_PATTERN_CODE;
  const patternVar = process.env.TABANSMS_PATTERN_VAR || 'OTP';

  if (process.env.NODE_ENV === 'development') {
    console.log(`[DEV] SMS would be sent to ${phone} with code: ${code}`);
    return;
  }

  if (patternCode) {
    const result = await sendSms({
      phone,
      patternCode,
      patternValues: { [patternVar]: code },
    });
    if (!result.success) {
      throw new Error(result.error || 'خطا در ارسال پیامک.');
    }
  } else {
    const result = await sendSms({
      phone,
      message: `کد ورود شما: ${code}`,
    });
    if (!result.success) {
      throw new Error(result.error || 'خطا در ارسال پیامک.');
    }
  }
}
