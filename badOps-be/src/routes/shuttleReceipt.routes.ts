import { Router } from "express";
import { shuttleReceiptController } from "../controllers/shuttleReceipt.controller";
import { validateBody, validateParams } from "../middlewares/validate.middleware";
import { ParamIdSchema } from "../schema/common.schema";
import { CreateShuttleReceiptSchema, UpdateShuttleReceiptSchema } from "../schema/shuttle-receipt.schema";

const router = Router();

router.get("/", shuttleReceiptController.getAll);
router.get("/:id", validateParams(ParamIdSchema), shuttleReceiptController.getById);
router.post("/", validateBody(CreateShuttleReceiptSchema), shuttleReceiptController.create);
router.put("/:id", validateParams(ParamIdSchema), validateBody(UpdateShuttleReceiptSchema), shuttleReceiptController.update);

export default router;
