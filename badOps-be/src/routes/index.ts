import { Router } from "express";
import memberRoutes from "./member.routes";
import courtRoutes from "./court.routes";
import shuttleRoutes from "./shuttle.routes";
import shuttleReceiptRoutes from "./shuttleReceipt.routes"

const rootRouter = Router();

rootRouter.use("/members", memberRoutes);
rootRouter.use("/courts", courtRoutes);
rootRouter.use("/shuttles", shuttleRoutes);
rootRouter.use("/shuttle-receipts", shuttleReceiptRoutes);

export default rootRouter;