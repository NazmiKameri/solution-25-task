import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { validate } from "../middleware/validate";
import { ordersController } from "../controllers/orders.controller";
import { createOrderSchema, orderIdParamSchema } from "../schemas/order.schemas";

export const ordersRouter = Router();

ordersRouter.post("/", validate({ body: createOrderSchema }), asyncHandler(ordersController.create));

ordersRouter.get("/", asyncHandler(ordersController.list));

ordersRouter.get(
  "/:id",
  validate({ params: orderIdParamSchema }),
  asyncHandler(ordersController.get),
);
