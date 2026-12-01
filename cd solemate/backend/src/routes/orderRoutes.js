import { Router } from "express";

export function createOrderRoutes(controller) {
  const router = Router();

  router.get("/", controller.list);
  router.post("/", controller.create);
  router.get("/:id", controller.get);
  router.post("/:id/pay", controller.pay);

  return router;
}
