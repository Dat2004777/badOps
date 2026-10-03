import { Router } from "express";
import { playSessionController } from "../controllers/playSession.controller";
import { validateBody, validateParams } from "../middlewares/validate.middleware";
import { ParamIdSchema } from "../schema/common.schema";
import { CreatePlaySessionSchema, UpdatePlaySessionSchema } from "../schema/play-session.schema";

const router = Router();

router.get("/", playSessionController.getAll);
router.get("/:id", validateParams(ParamIdSchema), playSessionController.getById);
router.post("/", validateBody(CreatePlaySessionSchema), playSessionController.create);
router.put("/:id", validateParams(ParamIdSchema), validateBody(UpdatePlaySessionSchema), playSessionController.update);
router.patch("/:id", validateParams(ParamIdSchema), playSessionController.cancel);
router.delete("/:id", validateParams(ParamIdSchema), playSessionController.delete);

export default router;
