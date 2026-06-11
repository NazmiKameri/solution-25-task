import type { Request, Response } from "express";
import { productService } from "../services/product.service";
import { serializeProduct } from "../lib/serialize";
import type { ListProductsQuery } from "../schemas/product.schemas";

export const productsController = {
  async list(req: Request, res: Response) {
    const query = (req as unknown as { validatedQuery: ListProductsQuery }).validatedQuery;
    const products = await productService.list(query);
    res.json(products.map(serializeProduct));
  },

  async get(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const product = await productService.get(id);
    res.json(serializeProduct(product));
  },

  async create(req: Request, res: Response) {
    const product = await productService.create(req.body);
    res.status(201).json(serializeProduct(product));
  },

  async update(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const product = await productService.update(id, req.body);
    res.json(serializeProduct(product));
  },

  async remove(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    await productService.remove(id);
    res.status(204).send();
  },
};
