import { Router } from "express";
import { asyncHandler } from "../middleware/asyncHandler";
import { validate } from "../middleware/validate";
import { productsController } from "../controllers/products.controller";
import {
  createProductSchema,
  idParamSchema,
  listProductsQuerySchema,
  updateProductSchema,
} from "../schemas/product.schemas";

export const productsRouter = Router();

productsRouter.get(
  "/",
  validate({ query: listProductsQuerySchema }),
  asyncHandler(productsController.list),
);

productsRouter.post(
  "/",
  validate({ body: createProductSchema }),
  asyncHandler(productsController.create),
);

productsRouter.get(
  "/:id",
  validate({ params: idParamSchema }),
  asyncHandler(productsController.get),
);

productsRouter.patch(
  "/:id",
  validate({ params: idParamSchema, body: updateProductSchema }),
  asyncHandler(productsController.update),
);

productsRouter.delete(
  "/:id",
  validate({ params: idParamSchema }),
  asyncHandler(productsController.remove),
);
