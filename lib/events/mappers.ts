import type { EmergencyEvent, User } from '@prisma/client';
import type { EmergencyEvent as UiEvent, EventStatus, EventType } from '@/types';

function mapStatus(status: string): EventStatus {
  const s = status.toUpperCase();
  if (s === 'RESOLVED') return 'RESOLVED';
  if (s === 'INVESTIGATING') return 'INVESTIGATING';
  if (s === 'DISPATCHED') return 'DISPATCHED';
  if (s === 'FALSE_ALARM') return 'FALSE_ALARM';
  return 'ACTIVE';
}

function mapType(type: string): EventType {
  const allowed: EventType[] = [
    'SOS',
    'HELP_WOMEN',
    'ACCIDENT',
    'HELP_ELDERLY',
    'LOCATION',
    'IMAGE',
    'AUDIO',
    'SHAKE',
    'THREAT',
    'HARASSMENT',
    'STALKING',
  ];
  return allowed.includes(type as EventType) ? (type as EventType) : 'SOS';
}

export function dbEventToUi(
  row: EmergencyEvent & { user: Pick<User, 'phone' | 'displayName'> },
): UiEvent {
  const loc = row.location as { lat?: number; lng?: number; address?: string } | null;
  return {
    id: row.id,
    type: mapType(row.type),
    typeLabelFa: row.typeLabelFa || row.type,
    userPhone: row.user.phone,
    userName: row.user.displayName || 'کاربر',
    timestamp: row.createdAt.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }),
    timestampFull: row.createdAt.toLocaleString('fa-IR'),
    status: mapStatus(row.status),
    location: {
      lat: loc?.lat ?? 35.6892,
      lng: loc?.lng ?? 51.389,
      address: loc?.address ?? 'موقعیت ثبت‌شده',
    },
    imageUrl: row.imageUrl ?? undefined,
    audioUrl: row.audioUrl ?? undefined,
    audioDuration: row.audioDurationSeconds ? `${row.audioDurationSeconds} ثانیه` : undefined,
    notifiedContactsCount: row.notifiedContactsCount ?? 0,
    totalContactsCount: row.totalContactsCount ?? 0,
    details: row.details ?? undefined,
    severity: (row.severity as UiEvent['severity']) || 'medium',
  };
}
