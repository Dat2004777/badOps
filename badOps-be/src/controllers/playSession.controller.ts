import { Request, Response } from "express";
import { playSessionService } from "../services/playSession.service";

export const playSessionController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const data = await playSessionService.getAll({ page, limit });
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: playSessionController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách lịch sử", error: error?.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const playSession = await playSessionService.getById(id);
      return res.status(200).json(playSession);
    } catch (error: any) {
      console.log("Lỗi tại getById: playSessionController", error);
      return res.status(500).json({ message: "Lỗi server", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newPlaySession = await playSessionService.create(req.body);
      return res.status(201).json(newPlaySession);
    } catch (error: any) {
      console.log("Lỗi tại create: playSessionController", error);
      return res.status(500).json({ message: "Lỗi tạo lịch sử", error: error?.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const updatedPlaySession = await playSessionService.update(id, req.body);
      return res.status(200).json(updatedPlaySession);
    } catch (error: any) {
      console.log("Lỗi tại update: playSessionController", error);
      return res.status(500).json({ message: "Lỗi cập nhật lịch sử", error: error?.message });
    }
  },

  cancel: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const cancelPlaySession = await playSessionService.cancel(id);
      return res.status(200).json(cancelPlaySession);
    } catch (error: any) {
      console.log("Lỗi tại cancel: playSessionController", error);
      return res.status(500).json({ message: "Lỗi hủy lịch sử", error: error?.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const deletedSession = await playSessionService.delete(id);
      return res.status(200).json({
        message: "Xóa phiên chơi thành công",
        data: deletedSession,
      });
    } catch (error: any) {
      console.log("Lỗi tại delete: playSessionController", error);
      return res.status(500).json({ message: error?.message || "Lỗi xóa phiên chơi", error: error?.message });
    }
  },
};
