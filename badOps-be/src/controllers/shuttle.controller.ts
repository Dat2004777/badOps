import { Request, Response } from "express";
import { shuttleService } from "../services/shuttle.service";

export const shuttleController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await shuttleService.getAll();
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: shuttleController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách cầu", error: error?.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const shuttle = await shuttleService.getById(id);
      if (!shuttle) return res.status(404).json({ message: "Không tìm thấy loại cầu" });
      return res.status(200).json(shuttle);
    } catch (error: any) {
      console.log("Lỗi tại getById: shuttleController", error);
      return res.status(500).json({ message: "Lỗi server", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newShuttle = await shuttleService.create(req.body);
      return res.status(201).json(newShuttle);
    } catch (error: any) {
      console.log("Lỗi tại create: shuttleController", error);
      return res.status(500).json({ message: "Lỗi tạo cầu", error: error?.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const updatedShuttle = await shuttleService.update(id, req.body);
      if (!updatedShuttle) return res.status(404).json({ message: "Không tìm thấy cầu để cập nhật" });
      return res.status(200).json(updatedShuttle);
    } catch (error: any) {
      console.log("Lỗi tại update: shuttleController", error);
      return res.status(500).json({ message: "Lỗi cập nhật cầu", error: error?.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const deletedShuttle = await shuttleService.delete(id);
      if (!deletedShuttle) return res.status(404).json({ message: "Không tìm thấy cầu để xóa" });
      return res.status(200).json({
        message: "Xóa cầu thành công",
        data: deletedShuttle,
      });
    } catch (error: any) {
      console.log("Lỗi tại delete: shuttleController", error);
      return res.status(500).json({ message: "Lỗi xóa cầu", error: error?.message });
    }
  },
};
