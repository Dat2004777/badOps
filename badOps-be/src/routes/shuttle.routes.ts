import { Router } from "express";
import { shuttleController } from "../controllers/shuttle.controller";

const router = Router();

router.get("/", shuttleController.getAll);
router.get("/:id", shuttleController.getById);
router.post("/", shuttleController.create);
router.put("/:id", shuttleController.update);
router.delete("/:id", shuttleController.delete);

export default router;
