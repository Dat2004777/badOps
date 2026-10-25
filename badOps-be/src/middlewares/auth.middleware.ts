import { requireAuth } from '@clerk/express';
import { Request, Response, NextFunction } from 'express';

export const requireAdmin = [
  requireAuth(),
  (req: Request, res: Response, next: NextFunction) => {
    const auth = (req as any).auth;
    const currentUserId = auth?.userId;
    const allowedAdminId = process.env.ADMIN_CLERK_ID;

    // Chặn ngay lập tức nếu không đúng User ID admin
    if (!currentUserId || currentUserId !== allowedAdminId) {
      return res.status(403).json({
        message: 'Forbidden: Bạn không có quyền truy cập hệ thống này.',
      });
    }

    next();
  },
];