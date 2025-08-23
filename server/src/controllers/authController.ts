import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { comparePassword, hashPassword, hashToken, generateId } from '../utils/security';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { config } from '../config';
import bcrypt from 'bcrypt';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

function setRefreshCookie(res: Response, token: string) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: config.cookie.secure,
    sameSite: config.cookie.secure ? 'none' : 'lax',
    path: '/auth/refresh',
    domain: config.cookie.domain,
    maxAge: 1000 * 60 * 60 * 24 * 30, // 30d (browser); real expiry in JWT
  });
}

function setSessionPresenceCookie(res: Response, present: boolean) {
  res.cookie('hasRefresh', present ? '1' : '', {
    httpOnly: false,                                // <-- readable by JS
    secure: config.cookie.secure,
    sameSite: config.cookie.secure ? 'none' : 'lax',
    path: '/',
    domain: config.cookie.domain,
    maxAge: present ? 1000 * 60 * 60 * 24 * 30 : 0, // 30d or delete
  });
}

async function generateAndStoreTokens(userId: string) {
  const jti = generateId();
  const refreshToken = signRefreshToken(userId, jti);
  const accessToken = signAccessToken(userId);

  const payload = verifyRefreshToken(refreshToken);
  const expiresAt = new Date((payload.exp as number) * 1000);

  await prisma.refreshToken.create({
    data: {
      id: jti,
      userId,
      hashedToken: await hashToken(refreshToken),
      expiresAt,
    },
  });

  return { accessToken, refreshToken, jti };
}

export async function register(req: Request, res: Response) {
  const { email, password } = RegisterSchema.parse(req.body);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash },
    select: { id: true, email: true },
  });

  const { accessToken, refreshToken } = await generateAndStoreTokens(user.id);
  setRefreshCookie(res, refreshToken);
  setSessionPresenceCookie(res, true);

  res.status(201).json({ user, tokens: { accessToken } });
}

export async function login(req: Request, res: Response) {
  const { email, password } = LoginSchema.parse(req.body);

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return res.status(404).json({ error: 'Invalid credentials' });

  const ok = await comparePassword(password, user.passwordHash);
  if (!ok) return res.status(404).json({ error: 'Invalid credentials' });

  const { accessToken, refreshToken } = await generateAndStoreTokens(user.id);
  setRefreshCookie(res, refreshToken);
  setSessionPresenceCookie(res, true);

  res.json({ user: { id: user.id, email: user.email }, tokens: { accessToken } });
}

export async function me(req: Request, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, email: true },
  });
  res.json({ user });
}

export async function refresh(req: Request, res: Response) {
  const token = (req.cookies?.refreshToken as string) || (req.body?.refreshToken as string);
  if (!token) return res.status(401).json({ error: 'Missing refresh token' });

  let payload: any;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  const jti = String(payload.jti);
  const sub = String(payload.sub);
  const tokenRow = await prisma.refreshToken.findUnique({ where: { id: jti } });

  if (!tokenRow || tokenRow.revoked || tokenRow.userId !== sub) {
    await prisma.refreshToken.updateMany({ where: { userId: sub, revoked: false }, data: { revoked: true } });
    return res.status(401).json({ error: 'Refresh token revoked' });
  }

  const match = await bcrypt.compare(token, tokenRow.hashedToken);
  if (!match) {
    await prisma.refreshToken.update({ where: { id: jti }, data: { revoked: true } });
    return res.status(401).json({ error: 'Refresh token mismatch' });
  }

  await prisma.refreshToken.update({ where: { id: jti }, data: { revoked: true } });

  const { accessToken, refreshToken: newRefresh, jti: newJti } = await generateAndStoreTokens(sub);
  await prisma.refreshToken.update({ where: { id: jti }, data: { replacedByToken: newJti } });

  setRefreshCookie(res, newRefresh);
  setSessionPresenceCookie(res, true);
  res.json({ tokens: { accessToken } });
}

export async function logout(req: Request, res: Response) {
  const token = (req.cookies?.refreshToken as string) || (req.body?.refreshToken as string);
  if (token) {
    try {
      const payload = verifyRefreshToken(token);
      await prisma.refreshToken.updateMany({ where: { id: String(payload.jti) }, data: { revoked: true } });
    } catch {
      // ignore invalid token on logout
    }
  }
  res.clearCookie('refreshToken', { path: '/auth/refresh' });
  setSessionPresenceCookie(res, false);
  res.status(204).send();
}
