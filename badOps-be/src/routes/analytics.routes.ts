import { Router } from "express";
import { analyticsController } from "../controllers/analytics.controller";

const router = Router();

// Endpoints theo đặc tả Dashboard.md:
// 1. GET /api/analytics/realtime-alerts
router.get("/realtime-alerts", analyticsController.getRealtimeAlerts);

// 2. GET /api/analytics/financial-summary?timeRange=month&targetDate=2026-10-04
router.get("/financial-summary", analyticsController.getFinancialSummary);

// 3. GET /api/analytics/shuttle-stats?timeRange=month&targetDate=2026-10-04
router.get("/shuttle-stats", analyticsController.getShuttleStats);

// 4. GET /api/analytics/debtors?page=1&limit=10
router.get("/debtors", analyticsController.getDebtors);

// Backward-compatible endpoints:
router.get("/financial", analyticsController.getFinancial);
router.get("/consumption", analyticsController.getConsumption);

export default router;