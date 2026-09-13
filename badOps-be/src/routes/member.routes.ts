import { Router } from "express";
import { validateBody, validateParams } from "../middlewares/validate.middleware";
import { memberController } from "../controllers/member.controller";
import { ParamIdSchema } from "../schema/common.schema";
import { CreateMemberSchema, UpdateMemberSchema } from "../schema/member.schema";

const router = Router();

router.get("/", memberController.getAll);
router.get("/:id", validateParams(ParamIdSchema), memberController.getById);
router.post("/", validateBody(CreateMemberSchema), memberController.create);
router.put("/:id", validateParams(ParamIdSchema), validateBody(UpdateMemberSchema), memberController.update);
router.delete("/:id", validateParams(ParamIdSchema), memberController.delete);

export default router;
