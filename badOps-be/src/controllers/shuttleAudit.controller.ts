import { Request, Response } from "express";
import { shuttleAuditService } from "../services/shuttleAudit.service";

export const shuttleAuditController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const data = await shuttleAuditService.getAll({ page, limit });
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: shuttleAuditController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách kiểm kho", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newAudit = await shuttleAuditService.create(req.body);
      return res.status(201).json(newAudit);
    } catch (error: any) {
      console.log("Lỗi tại create: shuttleAuditController", error);
      const isBadRequest =
        error?.message?.includes("Số lượng giảm") ||
        error?.message?.includes("không tồn tại") ||
        error?.message?.includes("không hợp lệ");
      return res.status(isBadRequest ? 400 : 500).json({
        message: error?.message || "Lỗi tạo phiếu kiểm kho",
        error: error?.message,
      });
    }
  },
};
