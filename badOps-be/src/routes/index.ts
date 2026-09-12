import { Router } from "express";
import memberRoutes from "./member.routes";
import courtRoutes from "./court.routes";
import shuttleRoutes from "./shuttle.routes";

const rootRouter = Router();

rootRouter.use("/members", memberRoutes);
rootRouter.use("/courts", courtRoutes);
rootRouter.use("/shuttles", shuttleRoutes);

export default rootRouter;
