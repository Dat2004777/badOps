import { Router } from "express";
import { courtController } from "../controllers/court.controller";
import { validateBody, validateParams } from "../middlewares/validate.middleware";
import { CreateCourtSchema, UpdateCourtSchema } from "../schema/court.schema";
import { ParamIdSchema } from "../schema/common.schema";

const router = Router();

router.get("/", courtController.getAll);
router.get("/:id", validateParams(ParamIdSchema), courtController.getById);
router.post("/", validateBody(CreateCourtSchema), courtController.create);
router.put("/:id", validateParams(ParamIdSchema), validateBody(UpdateCourtSchema), courtController.update);
router.delete("/:id", validateParams(ParamIdSchema), courtController.delete);

export default router;
