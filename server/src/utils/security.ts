import bcrypt from 'bcrypt';
import crypto from 'crypto';

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function comparePassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

// store only a bcrypt-hash of refresh tokens in DB
export async function hashToken(token: string) {
  return bcrypt.hash(token, 10);
}

export function generateId() {
  return crypto.randomUUID();
}
