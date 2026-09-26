import { Request, Response } from "express";
import { analyticsService } from "../services/analytics.service";

export const analyticsController = {
  // GET /api/analytics/financial?period=day|week|month|year
  getFinancial: async (req: Request, res: Response) => {
    try {
      const period = (req.query.period as "day" | "week" | "month" | "year") || "month";
      const data = await analyticsService.getFinancialAnalytics(period);
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getFinancial", error);
      return res.status(500).json({ message: "Lỗi tải thống kê tài chính", error: error?.message });
    }
  },

  // GET /api/analytics/consumption
  getConsumption: async (_req: Request, res: Response) => {
    try {
      const data = await analyticsService.getShuttleConsumptionAnalytics();
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getConsumption", error);
      return res.status(500).json({ message: "Lỗi tải thống kê tiêu hao & giá nhập", error: error?.message });
    }
  },
};