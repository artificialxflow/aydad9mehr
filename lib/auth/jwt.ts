import jwt from 'jsonwebtoken';

export interface JwtPayload {
  sub: string;
  phone: string;
}

function getJwtSecret(): string {
  const raw = process.env.JWT_SECRET ?? process.env.AUTH_SECRET ?? '';
  if (!raw) {
    throw new Error('JWT_SECRET or AUTH_SECRET must be set');
  }
  return raw;
}

export function signAccessToken(userId: string, phone: string) {
  const payload: JwtPayload = { sub: userId, phone };
  const raw = process.env.JWT_EXPIRES_IN || '2592000';
  const seconds = parseInt(raw, 10);
  const expiresIn = Number.isFinite(seconds) && seconds > 0 ? seconds : 2592000;
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JwtPayload;
  } catch {
    return null;
  }
}
