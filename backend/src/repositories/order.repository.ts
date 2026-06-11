import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { InsufficientStockError, NotFoundError } from "../errors/AppError";

export interface OrderLineInput {
  productId: string;
  quantity: number;
}

interface LockedProductRow {
  id: string;
  stock_quantity: number;
  price: Prisma.Decimal;
}

export const orderRepository = {
  placeOrder(lines: OrderLineInput[]) {
    const wanted = new Map<string, number>();
    for (const line of lines) {
      wanted.set(line.productId, (wanted.get(line.productId) ?? 0) + line.quantity);
    }
    const ids = [...wanted.keys()].sort();

    return prisma.$transaction(
      async (tx) => {
        const locked = await tx.$queryRaw<LockedProductRow[]>(Prisma.sql`
          SELECT id, stock_quantity, price
          FROM products
          WHERE id = ANY(${ids}::uuid[])
          ORDER BY id
          FOR UPDATE
        `);

        const byId = new Map(locked.map((row) => [row.id, row]));

        const missing = ids.filter((id) => !byId.has(id));
        if (missing.length > 0) {
          throw new NotFoundError(`Product(s) ${missing.join(", ")}`);
        }

        const shortfalls = ids
          .map((id) => ({
            productId: id,
            requested: wanted.get(id)!,
            available: byId.get(id)!.stock_quantity,
          }))
          .filter((entry) => entry.requested > entry.available);

        if (shortfalls.length > 0) {
          throw new InsufficientStockError(shortfalls);
        }

        for (const id of ids) {
          await tx.product.update({
            where: { id },
            data: { stockQuantity: { decrement: wanted.get(id)! } },
          });
        }

        const total = ids.reduce(
          (sum, id) => sum.plus(byId.get(id)!.price.mul(wanted.get(id)!)),
          new Prisma.Decimal(0),
        );

        return tx.order.create({
          data: {
            total,
            status: "CONFIRMED",
            items: {
              create: ids.map((id) => ({
                productId: id,
                quantity: wanted.get(id)!,
                unitPrice: byId.get(id)!.price,
              })),
            },
          },
          include: { items: true },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted, timeout: 10_000 },
    );
  },

  listWithItems() {
    return prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true } });
  },

  findByIdWithItems(id: string) {
    return prisma.order.findUnique({ where: { id }, include: { items: true } });
  },
};
