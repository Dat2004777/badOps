import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./docs/swagger.json";
import rootRouter from "./routes";
import { initSessionStatusJob } from "./utils/playSessionStatus.util";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use("/api", rootRouter);

app.get("/health", (req, res) => {
  res.status(200).send("OK");
});

app.listen(PORT, () => {
  console.log(`🚀 BadmiOps Server đang chạy tại: http://localhost:${PORT}`);
  console.log(`📄 Swagger UI Document: http://localhost:${PORT}/docs`);

  initSessionStatusJob();
});
