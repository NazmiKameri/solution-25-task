import type { Request, Response } from "express";
import { orderService } from "../services/order.service";
import { serializeOrder } from "../lib/serialize";

export const ordersController = {
  async create(req: Request, res: Response) {
    const order = await orderService.place(req.body.items);
    res.status(201).json(serializeOrder(order));
  },

  async list(_req: Request, res: Response) {
    const orders = await orderService.list();
    res.json(orders.map(serializeOrder));
  },

  async get(req: Request, res: Response) {
    const { id } = req.params as { id: string };
    const order = await orderService.get(id);
    res.json(serializeOrder(order));
  },
};
