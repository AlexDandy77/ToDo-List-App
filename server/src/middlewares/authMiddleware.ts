import { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../utils/jwt';

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization header' });
  }
  const token = auth.slice('Bearer '.length);
  try {
    const payload = verifyAccessToken(token);
    req.user = { id: String(payload.sub) };
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}
