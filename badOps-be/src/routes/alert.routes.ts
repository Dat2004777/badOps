import { Router } from "express";
import { alertController } from "../controllers/alert.controller";

const router = Router();

router.get("/sessions", alertController.getSessionAlerts);
router.get("/debtors", alertController.getDebtorAlerts);
router.get("/stock", alertController.getShuttleStockAlerts);

export default router;