import cors from "cors";
import express from "express";
import { createOrderController } from "./controllers/orderController.js";
import { createProductController } from "./controllers/productController.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { notFound } from "./middleware/notFound.js";
import { createOrderRepository } from "./repositories/orderRepository.js";
import { productRepository } from "./repositories/productRepository.js";
import { createOrderRoutes } from "./routes/orderRoutes.js";
import { createProductRoutes } from "./routes/productRoutes.js";
import { createOrderService } from "./services/orderService.js";
import { createProductService } from "./services/productService.js";
import { config } from "./config/environment.js";
import { logger } from "./utils/logger.js";

export function createApp({
  orderRepository = createOrderRepository(config.ordersFile),
  products = productRepository,
  shippingFee = config.shippingFee,
  observers = [
    {
      onOrderEvent({ type, orderId }) {
        logger.info(`${type}: ${orderId}`);
      },
    },
  ],
} = {}) {
  const app = express();
  const productService = createProductService(products);
  const orderService = createOrderService({
    orderRepository,
    productRepository: products,
    shippingFee,
    observers,
  });

  app.use(cors());
  app.use(express.json({ limit: "100kb" }));
  app.get("/api", (_req, res) => {
    res.json({ app: "SoleMate API", status: "running" });
  });
  app.use("/api/products", createProductRoutes(createProductController(productService)));
  app.use("/api/orders", createOrderRoutes(createOrderController(orderService)));
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
