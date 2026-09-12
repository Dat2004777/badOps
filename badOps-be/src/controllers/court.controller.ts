import { Request, Response } from "express";
import { courtService } from "../services/court.service";

export const courtController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await courtService.getAll();
      res.json(data);
    } catch (error) {
      res
        .status(500)
        .json({ message: "Lỗi lấy danh sách sân cầu lông", error });
    }
  },
  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID sân không hợp lệ" });
      }
      const court = await courtService.getById(id);
      if (!court) {
        return res.status(404).json({ message: "Không tìm thấy sân cầu lông" });
      }
      res.json(court);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server", error });
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const { courtName, pricePerHour, status } = req.body;
      if (!courtName || typeof courtName !== "string" || !courtName.trim()) {
        return res.status(400).json({ message: "Tên sân không được để trống" });
      }
      if (
        pricePerHour === undefined ||
        pricePerHour === null ||
        isNaN(Number(pricePerHour)) ||
        Number(pricePerHour) < 0
      ) {
        return res
          .status(400)
          .json({ message: "Giá sân phải là một số hợp lệ (>= 0)" });
      }
      const newCourt = await courtService.create({
        courtName: courtName.trim(),
        pricePerHour: Number(pricePerHour),
        status,
      });
      res.status(201).json(newCourt);
    } catch (error) {
      res.status(500).json({ message: "Lỗi tạo sân cầu lông", error });
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID sân không hợp lệ" });
      }
      const { courtName, pricePerHour, status } = req.body;
      const updateData: any = {};

      if (courtName !== undefined)
        updateData.courtName = String(courtName).trim();
      if (pricePerHour !== undefined) {
        const price = Number(pricePerHour);
        if (isNaN(price) || price < 0) {
          return res
            .status(400)
            .json({ message: "Giá sân phải là số hợp lệ (>= 0)" });
        }
        updateData.pricePerHour = price;
      }
      if (status !== undefined) updateData.status = status;
      const updated = await courtService.update(id, updateData);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Lỗi cập nhật sân cầu", error });
    }
  },
  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ message: "ID sân không hợp lệ" });
      }
      const deletedCourt = await courtService.delete(id);
      res.json({
        message: "Xóa sân cầu lông thành công",
        data: deletedCourt,
      });
    } catch (error) {
      res.status(500).json({ message: "Lỗi xóa sân cầu lông", error });
    }
  },
};
