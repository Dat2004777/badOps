import { Request, Response } from "express";
import { courtService } from "../services/court.service";

export const courtController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await courtService.getAll();
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: courtController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách sân cầu lông", error: error?.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const court = await courtService.getById(id);
      if (!court) return res.status(404).json({ message: "Không tìm thấy sân cầu lông" });
      return res.status(200).json(court);
    } catch (error: any) {
      console.log("Lỗi tại getById: courtController", error);
      return res.status(500).json({ message: "Lỗi server", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newCourt = await courtService.create(req.body);
      return res.status(201).json(newCourt);
    } catch (error: any) {
      console.log("Lỗi tại create: courtController", error);
      return res.status(500).json({ message: "Lỗi tạo sân cầu lông", error: error?.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const updatedCourt = await courtService.update(id, req.body);
      if (!updatedCourt) return res.status(404).json({ message: "Không tìm thấy sân để cập nhật" });
      return res.status(200).json(updatedCourt);
    } catch (error: any) {
      console.log("Lỗi tại update: courtController", error);
      return res.status(500).json({ message: "Lỗi cập nhật sân cầu", error: error?.message });
    }
  },

  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const deletedCourt = await courtService.delete(id);
      if (!deletedCourt) return res.status(404).json({ message: "Không tìm thấy sân để xóa" });
      return res.status(200).json({
        message: "Xóa sân cầu lông thành công",
        data: deletedCourt,
      });
    } catch (error: any) {
      console.log("Lỗi tại delete: courtController", error);
      return res.status(500).json({ message: "Lỗi xóa sân cầu lông", error: error?.message });
    }
  },
};
