import { Router } from "express";
import memberRoutes from "./member.routes";
import courtRoutes from "./court.routes";
import shuttleRoutes from "./shuttle.routes";
import shuttleReceiptRoutes from "./shuttleReceipt.routes";
import playSessionRoutes from "./playSession.routes";
import analyticsRoutes from "./analytics.routes";
import alertRoutes from "./alert.routes";
import shuttleAuditRoutes from "./shuttleAudit.routes";

const rootRouter = Router();

rootRouter.use("/members", memberRoutes);
rootRouter.use("/courts", courtRoutes);
rootRouter.use("/shuttles", shuttleRoutes);
rootRouter.use("/shuttle-receipts", shuttleReceiptRoutes);
rootRouter.use("/shuttle-audits", shuttleAuditRoutes);
rootRouter.use("/play-sessions", playSessionRoutes);
rootRouter.use("/analytics", analyticsRoutes);
rootRouter.use("/alert", alertRoutes);

export default rootRouter;
