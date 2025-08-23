import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { login, me, refresh, register, logout } from '../controllers/authController';
import { requireAuth } from '../middlewares/authMiddleware';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

router.post('/register', authLimiter, asyncHandler(register));
router.post('/login',    authLimiter, asyncHandler(login));
router.post('/refresh',  authLimiter, asyncHandler(refresh));
router.post('/logout',   authLimiter, asyncHandler(logout));
router.get('/me', requireAuth, asyncHandler(me));

export default router;
