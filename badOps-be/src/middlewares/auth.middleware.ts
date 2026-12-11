import { Request, Response, NextFunction } from 'express';
import { requireAuth, getAuth } from '@clerk/express';

const isDevEnv = () =>
  process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'dev';

const clerkRequireAuth = requireAuth();

export const requireAdmin = [
  (req: Request, res: Response, next: NextFunction) => {
    if (isDevEnv()) {
      return next();
    }
    return clerkRequireAuth(req, res, next);
  },
  (req: Request, res: Response, next: NextFunction) => {
    if (isDevEnv()) {
      return next();
    }

    // 1. Dùng getAuth(req) theo đúng chuẩn của @clerk/express
    const auth = getAuth(req);
    const currentUserId = auth?.userId;
    const allowedAdminId = process.env.ADMIN_CLERK_ID?.trim();

    // 2. Chặn nếu không khớp Admin ID
    if (!currentUserId || currentUserId !== allowedAdminId) {
      console.warn(`[Auth 403] User: ${currentUserId} | Allowed: ${allowedAdminId}`);
      return res.status(403).json({
        message: 'Forbidden: Bạn không có quyền truy cập hệ thống này.',
      });
    }

    next();
  },
];