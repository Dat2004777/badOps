import { Router } from "express";
import { analyticsController } from "../controllers/analytics.controller";

const router = Router();

// Thống kê tài chính & dòng tiền (có filter period)
router.get("/financial", analyticsController.getFinancial);

// Thống kê kho cầu & biến động giá nhập
router.get("/consumption", analyticsController.getConsumption);

export default router;