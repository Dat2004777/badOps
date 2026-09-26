import { Request, Response } from "express";
import { alertService } from "../services/alert.service";

export const alertController = {
  // GET /api/alerts/sessions
  getSessionAlerts: async (_req: Request, res: Response) => {
    try {
      const data = await alertService.getSessionAlerts();
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi getSessionAlerts:", error);
      return res.status(500).json({
        message: "Lỗi hệ thống khi tải báo hiệu buổi chơi",
        error: error?.message,
      });
    }
  },

  // GET /api/alerts/debtors
  getDebtorAlerts: async (_req: Request, res: Response) => {
    try {
      const data = await alertService.getDebtorAlerts();
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi getDebtorAlerts:", error);
      return res.status(500).json({
        message: "Lỗi hệ thống khi tải cảnh báo công nợ",
        error: error?.message,
      });
    }
  },

  // GET /api/alerts/stock
  getShuttleStockAlerts: async (_req: Request, res: Response) => {
    try {
      const data = await alertService.getShuttleStockAlerts();
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi getShuttleStockAlerts:", error);
      return res.status(500).json({
        message: "Lỗi hệ thống khi tải cảnh báo tồn kho cầu",
        error: error?.message,
      });
    }
  },
};