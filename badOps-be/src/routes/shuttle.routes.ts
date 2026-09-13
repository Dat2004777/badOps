import { Router } from "express";
import { shuttleController } from "../controllers/shuttle.controller";
import { validateBody, validateParams } from "../middlewares/validate.middleware";
import { ParamIdSchema } from "../schema/common.schema";
import { CreateShuttleSchema, UpdateShuttleSchema } from "../schema/shuttle.schema";

const router = Router();

router.get("/", shuttleController.getAll);
router.get("/:id", validateParams(ParamIdSchema), shuttleController.getById);
router.post("/", validateBody(CreateShuttleSchema), shuttleController.create);
router.put("/:id", validateParams(ParamIdSchema), validateBody(UpdateShuttleSchema), shuttleController.update);
router.delete("/:id", validateParams(ParamIdSchema), shuttleController.delete);

export default router;
