import type {} from 'express-serve-static-core';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string; email?: string };
      token?: { jti?: string };
    }
  }
}

export {};
