import { Request, Response } from "express";
import { shuttleService } from "../services/shuttle.service";

export const shuttleController = {
  getAll: async (req: Request, res: Response) => {
    try {
      const data = await shuttleService.getAll();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy danh sách cầu" });
    }
  },
  getById: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const shuttle = await shuttleService.getById(id);
      if (!shuttle) {
        return res.status(404).json({ message: "Không tìm thấy loại cầu" });
      }
      res.json(shuttle);
    } catch (error) {
      res.status(500).json({ message: "Lỗi server", error });
    }
  },
  create: async (req: Request, res: Response) => {
    try {
      const {
        shuttleName,
        remainingQuantity,
        tubeImportPrice,
        pieceCostPrice,
        piecesPerTube,
        pieceSellPrice,
        status,
      } = req.body;

      if (
        !shuttleName ||
        typeof shuttleName !== "string" ||
        !shuttleName.trim()
      ) {
        return res.status(400).json({ message: "Tên cầu không được để trống" });
      }

      const newShuttle = await shuttleService.create({
        shuttleName: shuttleName.trim(),
        remainingQuantity,
        tubeImportPrice,
        pieceCostPrice,
        pieceSellPrice,
        piecesPerTube,
        status,
      });
      res.status(201).json(newShuttle);
    } catch (error) {
      res.status(500).json({ message: "Lỗi tạo cầu", error });
    }
  },
  update: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const {
        shuttleName,
        remainingQuantity,
        tubeImportPrice,
        pieceCostPrice,
        pieceSellPrice,
        piecesPerTube,
        status,
      } = req.body;

      if (
        !shuttleName ||
        typeof shuttleName !== "string" ||
        !shuttleName.trim()
      ) {
        return res.status(400).json({ message: "Tên cầu không được để trống" });
      }
      
      const updated = await shuttleService.update(id, {
        shuttleName: shuttleName?.trim(),
        remainingQuantity,
        tubeImportPrice,
        pieceCostPrice,
        pieceSellPrice,
        piecesPerTube,
        status,
      });
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: "Lỗi cập nhật cầu", error });
    }
  },
  delete: async (req: Request, res: Response) => {
    try {
      const id = Number(req.params.id);
      const deletedShuttle = await shuttleService.delete(id);
      res.json({
        message: "Xóa cầu thành công",
        data: deletedShuttle,
      });
    } catch (error) {
      res.status(500).json({ message: "Lỗi xóa cầu", error });
    }
  },
};
