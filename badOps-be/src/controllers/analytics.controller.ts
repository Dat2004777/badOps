import { Request, Response } from "express";
import { analyticsService } from "../services/analytics.service";

export const analyticsController = {
  // GET /api/analytics/realtime-alerts
  getRealtimeAlerts: async (_req: Request, res: Response) => {
    try {
      const data = await analyticsService.getRealtimeAlerts();
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getRealtimeAlerts", error);
      return res.status(500).json({
        message: "Lỗi tải cảnh báo thời gian thực",
        error: error?.message,
      });
    }
  },

  // GET /api/analytics/financial-summary?timeRange=month&targetDate=2026-10-04
  getFinancialSummary: async (req: Request, res: Response) => {
    try {
      const timeRange = (req.query.timeRange as string) || (req.query.period as string) || "month";
      const targetDate = req.query.targetDate as string | undefined;
      const data = await analyticsService.getFinancialSummary(timeRange, targetDate);
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getFinancialSummary", error);
      return res.status(500).json({
        message: "Lỗi tải thống kê tài chính",
        error: error?.message,
      });
    }
  },

  // GET /api/analytics/shuttle-stats?timeRange=month&targetDate=2026-10-04
  getShuttleStats: async (req: Request, res: Response) => {
    try {
      const timeRange = (req.query.timeRange as string) || "month";
      const targetDate = req.query.targetDate as string | undefined;
      const data = await analyticsService.getShuttleStats(timeRange, targetDate);
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getShuttleStats", error);
      return res.status(500).json({
        message: "Lỗi tải thống kê kho cầu & tiêu thụ",
        error: error?.message,
      });
    }
  },

  // GET /api/analytics/financial?period=day|week|month|year (backward compatibility)
  getFinancial: async (req: Request, res: Response) => {
    try {
      const period = (req.query.period as string) || (req.query.timeRange as string) || "month";
      const targetDate = req.query.targetDate as string | undefined;
      const data = await analyticsService.getFinancialSummary(period, targetDate);
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getFinancial", error);
      return res.status(500).json({ message: "Lỗi tải thống kê tài chính", error: error?.message });
    }
  },

  // GET /api/analytics/consumption (backward compatibility)
  getConsumption: async (req: Request, res: Response) => {
    try {
      const timeRange = (req.query.timeRange as string) || "month";
      const targetDate = req.query.targetDate as string | undefined;
      const data = await analyticsService.getShuttleStats(timeRange, targetDate);
      return res.status(200).json(data);
    } catch (error: any) {
      console.error("Lỗi tại analyticsController: getConsumption", error);
      return res.status(500).json({ message: "Lỗi tải thống kê tiêu hao & giá nhập", error: error?.message });
    }
  },
};