export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('09') && digits.length === 11) return digits;
  if (digits.startsWith('9') && digits.length === 10) return `0${digits}`;
  if (digits.startsWith('98') && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.startsWith('+98') && digits.length === 13) return `0${digits.slice(3)}`;
  return phone.trim();
}

export function isValidIranMobile(phone: string): boolean {
  const n = normalizePhone(phone);
  return /^09\d{9}$/.test(n);
}
