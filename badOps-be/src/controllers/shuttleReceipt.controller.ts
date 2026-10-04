import { Request, Response } from "express";
import { shuttleReceiptService } from "../services/shuttleReceipt.service";

export const shuttleReceiptController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const limit = req.query.limit ? Number(req.query.limit) : undefined;
      const data = await shuttleReceiptService.getAll({ page, limit });
      return res.status(200).json(data);
    } catch (error: any) {
      console.log("Lỗi tại getAll: shuttleReceiptController", error);
      return res.status(500).json({ message: "Lỗi lấy danh sách hóa đơn", error: error?.message });
    }
  },

  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const shuttleReceipt = await shuttleReceiptService.getById(id);
      return res.status(200).json(shuttleReceipt);
    } catch (error: any) {
      console.log("Lỗi tại getById: shuttleReceiptController", error);
      return res.status(500).json({ message: "Lỗi server", error: error?.message });
    }
  },

  create: async (req: Request, res: Response) => {
    try {
      const newShuttleReceipt = await shuttleReceiptService.create(req.body);
      return res.status(201).json(newShuttleReceipt);
    } catch (error: any) {
      console.log("Lỗi tại create: shuttleReceiptController", error);
      return res.status(500).json({ message: "Lỗi tạo hóa đơn", error: error?.message });
    }
  },

  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const updateShuttleReceipt = await shuttleReceiptService.update(id, req.body);
      return res.status(200).json(updateShuttleReceipt);
    } catch (error: any) {
      console.log("Lỗi tại update: shuttleReceiptController", error);
      return res.status(500).json({ message: "Lỗi cập nhật hóa đơn", error: error?.message });
    }
  },
};
