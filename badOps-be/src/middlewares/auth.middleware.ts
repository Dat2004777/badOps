import { Request, Response, NextFunction } from 'express';
import { requireAuth, getAuth } from '@clerk/express';

export const requireAdmin = [
  requireAuth(),
  (req: Request, res: Response, next: NextFunction) => {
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