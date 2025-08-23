import jwt, { JwtPayload, Secret, SignOptions } from 'jsonwebtoken';
import { config } from '../config';

const accessSecret: Secret = config.jwt.accessSecret;
const refreshSecret: Secret = config.jwt.refreshSecret;

function toExpiresIn(v: string): SignOptions['expiresIn'] {
  return v as unknown as SignOptions['expiresIn'];
}

export function signAccessToken(userId: string) {
  const opts: SignOptions = { expiresIn: toExpiresIn(config.jwt.accessTtl) };
  return jwt.sign({ sub: userId }, accessSecret, opts);
}

export function signRefreshToken(userId: string, jti: string) {
  const opts: SignOptions = { expiresIn: toExpiresIn(config.jwt.refreshTtl) };
  return jwt.sign({ sub: userId, jti }, refreshSecret, opts);
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, accessSecret) as JwtPayload;
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, refreshSecret) as JwtPayload;
}
