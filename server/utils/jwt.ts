import jwt from 'jsonwebtoken';

export interface AdminJwtPayload {
  email: string;
  role: string;
}

export function signAdminToken(payload: AdminJwtPayload): string {
  const secret = process.env.JWT_SECRET || 'fallback-jwt-secret';
  return jwt.sign(payload, secret, { expiresIn: '24h' });
}

export function verifyAdminToken(token: string): AdminJwtPayload | null {
  try {
    const secret = process.env.JWT_SECRET || 'fallback-jwt-secret';
    return jwt.verify(token, secret) as AdminJwtPayload;
  } catch {
    return null;
  }
}
