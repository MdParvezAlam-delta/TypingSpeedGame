import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export type AuthTokenPayload = {
  id: number;
  username: string;
};

export function normalizeUsername(username: string): string {
  return username.trim();
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateCredentials(username: string, email: string, password: string): void {
  if (normalizeUsername(username).length < 3) {
    throw new Error('Username must be at least 3 characters');
  }
  if (normalizeUsername(username).length > 30) {
    throw new Error('Username must be 30 characters or fewer');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email))) {
    throw new Error('Please enter a valid email address');
  }
  if (password.trim().length === 0) {
    throw new Error('Password is required');
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters long');
  }
  if (password.length > 72) {
    throw new Error('Password must be 72 characters or fewer');
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createAuthToken(payload: AuthTokenPayload, jwtSecret: string): string {
  return jwt.sign(payload, jwtSecret);
}

export function decodeAuthToken(token: string, jwtSecret: string): AuthTokenPayload | null {
  try {
    const decoded = jwt.verify(token, jwtSecret) as Partial<AuthTokenPayload>;
    if (typeof decoded.id === 'number' && typeof decoded.username === 'string') {
      return {
        id: decoded.id,
        username: decoded.username,
      };
    }
    return null;
  } catch {
    return null;
  }
}
