import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./docs/swagger.json";
import rootRouter from "./routes";
import { initSessionStatusJob } from "./utils/playSessionStatus.util";
import { clerkMiddleware } from '@clerk/express';
import { requireAdmin } from './middlewares/auth.middleware';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const isDev = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "dev";

app.use(cors());
app.use(express.json());

app.get("/health", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

if (!isDev) {
  app.use(clerkMiddleware());
}

if (process.env.NODE_ENV !== "production") {
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
}

if (isDev) {
  app.use("/api", rootRouter);
} else {
  app.use("/api", requireAdmin, rootRouter);
}

app.listen(PORT, () => {
  console.log(`🚀 BadmiOps Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`📄 Swagger UI Document: http://localhost:${PORT}/docs`);

  initSessionStatusJob();
});
