import { Router } from "express";
import { shuttleAuditController } from "../controllers/shuttleAudit.controller";
import { validateBody } from "../middlewares/validate.middleware";
import { CreateShuttleAuditSchema } from "../schema/shuttle-audit.schema";

const router = Router();

router.get("/", shuttleAuditController.getAll);
router.post("/", validateBody(CreateShuttleAuditSchema), shuttleAuditController.create);

export default router;
