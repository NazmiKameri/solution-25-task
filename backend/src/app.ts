import express from "express";
import helmet from "helmet";
import cors from "cors";
import { productsRouter } from "./routes/products.routes";
import { ordersRouter } from "./routes/orders.routes";
import { apiKeyGuard } from "./middleware/apiKey";
import { errorHandler } from "./middleware/errorHandler";

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", apiKeyGuard);
  app.use("/api/products", productsRouter);
  app.use("/api/orders", ordersRouter);

  app.use(errorHandler);

  return app;
}
