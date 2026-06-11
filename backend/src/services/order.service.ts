import { orderRepository, type OrderLineInput } from "../repositories/order.repository";
import { NotFoundError } from "../errors/AppError";

export const orderService = {
  place(items: OrderLineInput[]) {
    return orderRepository.placeOrder(items);
  },

  list() {
    return orderRepository.listWithItems();
  },

  async get(id: string) {
    const order = await orderRepository.findByIdWithItems(id);
    if (!order) throw new NotFoundError("Order");
    return order;
  },
};
