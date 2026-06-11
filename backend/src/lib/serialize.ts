import type { Order, OrderItem, Prisma, Product } from "@prisma/client";

const money = (value: Prisma.Decimal) => value.toFixed(2);

export const serializeProduct = (product: Product) => ({
  ...product,
  price: money(product.price),
});

type OrderWithItems = Order & { items: OrderItem[] };

export const serializeOrder = (order: OrderWithItems) => ({
  ...order,
  total: money(order.total),
  items: order.items.map((item) => ({
    ...item,
    unitPrice: money(item.unitPrice),
  })),
});
