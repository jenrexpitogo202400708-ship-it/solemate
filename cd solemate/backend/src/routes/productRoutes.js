import { Router } from "express";

export function createProductRoutes(controller) {
  const router = Router();

  router.get("/", controller.list);
  router.get("/:id", controller.get);

  return router;
}
