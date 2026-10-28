export type LocationPayload = {
  latitude: number;
  longitude: number;
  accuracy?: number;
};

export const RISK_TYPE_MAP: Record<string, string> = {
  elderly: "HELP_ELDERLY",
  women: "HELP_WOMEN",
  students: "HELP_STUDENTS",
};

export const OTHER_TYPE_MAP: Record<string, string> = {
  silent: "SILENT",
  evidence: "EVIDENCE",
  stalking: "STALKING",
};

function redirectToAuth() {
  if (typeof window === "undefined") return;
  const redirect = encodeURIComponent(window.location.pathname);
  window.location.href = `/auth?redirect=${redirect}`;
}

export async function getCurrentLocation(): Promise<LocationPayload | undefined> {
  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return undefined;
  }
  try {
    const position = await new Promise<GeolocationPosition>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 8000,
        maximumAge: 0,
      });
    });
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
  } catch {
    return undefined;
  }
}

export async function postEmergencyJson<T = unknown>(
  url: string,
  body: unknown,
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  if (response.status === 401) {
    redirectToAuth();
    throw new Error("لطفاً وارد حساب کاربری شوید.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { error?: string }).error || "خطا در ارسال هشدار",
    );
  }

  return response.json() as Promise<T>;
}

export async function sendEmergencySos(): Promise<{
  eventId: string;
  notificationsSent: number;
  notificationsTotal: number;
}> {
  const location = await getCurrentLocation();
  return postEmergencyJson("/api/emergency/sos", location || {});
}

export async function sendEmergencyLocation(): Promise<LocationPayload> {
  const location = await getCurrentLocation();
  if (!location) {
    throw new Error("دسترسی به موقعیت ممکن نشد. اجازه موقعیت را بررسی کنید.");
  }

  await postEmergencyJson("/api/emergency/location", location);
  return location;
}

export async function sendEmergencyNotifyType(
  type: string,
): Promise<LocationPayload | undefined> {
  const location = await getCurrentLocation();
  await postEmergencyJson("/api/emergency/notify", {
    type,
    ...(location || {}),
  });
  return location;
}

/** هشدار آزمایشی به همه مخاطبین فعال (SMS + بله) */
export async function broadcastTestAlertToAllContacts(): Promise<{
  eventId: string;
  notificationsSent: number;
  notificationsTotal: number;
}> {
  const location = await getCurrentLocation();
  return postEmergencyJson("/api/emergency/notify", {
    type: "SILENT",
    ...(location || {}),
  });
}

export async function uploadEmergencyMedia(
  file: Blob,
  type: "AUDIO" | "IMAGE" | "VIDEO",
  filename: string,
  options?: { uploadOnly?: boolean },
): Promise<{ baleError?: string | null }> {
  const location = await getCurrentLocation();
  const form = new FormData();
  form.append("file", file, filename);
  form.append("type", type);
  if (options?.uploadOnly) {
    form.append("uploadOnly", "true");
  }
  if (location) {
    form.append("latitude", String(location.latitude));
    form.append("longitude", String(location.longitude));
    if (location.accuracy != null) {
      form.append("accuracy", String(location.accuracy));
    }
  }

  const response = await fetch("/api/emergency/media", {
    method: "POST",
    credentials: "include",
    body: form,
  });

  if (response.status === 401) {
    redirectToAuth();
    throw new Error("لطفاً وارد حساب کاربری شوید.");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { error?: string }).error || "خطا در ارسال رسانه",
    );
  }

  return response.json() as Promise<{ baleError?: string | null }>;
}
