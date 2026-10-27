import jwt, { type Secret } from 'jsonwebtoken';

export interface JwtPayload {
  sub: string;
  phone: string;
}

function getJwtSecret(): Secret {
  const raw = process.env.JWT_SECRET ?? process.env.AUTH_SECRET ?? '';
  if (!raw) {
    throw new Error('JWT_SECRET or AUTH_SECRET must be set');
  }
  return raw;
}

export function signAccessToken(userId: string, phone: string) {
  const payload: JwtPayload = { sub: userId, phone };
  const expiresIn = process.env.JWT_EXPIRES_IN || '2592000';
  const expires =
    Number.isNaN(Number(expiresIn)) ? expiresIn : (`${expiresIn}s` as jwt.SignOptions['expiresIn']);
  return jwt.sign(payload, getJwtSecret(), { expiresIn: expires });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JwtPayload;
  } catch {
    return null;
  }
}
