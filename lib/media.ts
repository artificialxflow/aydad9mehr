/** Local placeholder — no external CDN dependency */
export const DEFAULT_AVATAR_SRC = '/images/default-avatar.svg';

export function resolveImageSrc(url?: string | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  return trimmed;
}

export function avatarInitial(name?: string | null): string {
  const n = (name || 'کاربر').trim();
  if (!n) return '؟';
  return n.charAt(0);
}
