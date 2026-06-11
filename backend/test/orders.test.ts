import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";
import { prisma } from "../src/lib/prisma";

const app = createApp();
const KEY = process.env.API_KEY ?? "";

async function seedProduct(opts: { stock?: number; price?: string } = {}) {
  return prisma.product.create({
    data: {
      name: "Widget",
      sku: `SKU-${randomUUID().slice(0, 8)}`,
      price: opts.price ?? "9.99",
      stockQuantity: opts.stock ?? 5,
      category: "tools",
    },
  });
}

const placeOrder = (items: { productId: string; quantity: number }[]) =>
  request(app).post("/api/orders").set("x-api-key", KEY).send({ items });

describe("POST /api/orders", () => {
  it("decrements stock and computes the total", async () => {
    const product = await seedProduct({ stock: 10, price: "9.99" });

    const res = await placeOrder([{ productId: product.id, quantity: 3 }]);

    expect(res.status).toBe(201);
    expect(res.body.total).toBe("29.97");
    expect(res.body.items[0].unitPrice).toBe("9.99");

    const after = await prisma.product.findUnique({ where: { id: product.id } });
    expect(after?.stockQuantity).toBe(7);
  });

  it("rejects an over-stock order with 409 and leaves stock unchanged", async () => {
    const product = await seedProduct({ stock: 2 });

    const res = await placeOrder([{ productId: product.id, quantity: 5 }]);

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("INSUFFICIENT_STOCK");

    const after = await prisma.product.findUnique({ where: { id: product.id } });
    expect(after?.stockQuantity).toBe(2);
    expect(await prisma.order.count()).toBe(0);
  });

  it("allows only one of two concurrent orders for the last unit", async () => {
    const product = await seedProduct({ stock: 1 });

    const [a, b] = await Promise.all([
      placeOrder([{ productId: product.id, quantity: 1 }]),
      placeOrder([{ productId: product.id, quantity: 1 }]),
    ]);

    expect([a.status, b.status].sort()).toEqual([201, 409]);

    const after = await prisma.product.findUnique({ where: { id: product.id } });
    expect(after?.stockQuantity).toBe(0);
    expect(await prisma.order.count()).toBe(1);
  });

  it("validates the payload and reports unknown products", async () => {
    const product = await seedProduct({ stock: 5 });

    const zeroQty = await placeOrder([{ productId: product.id, quantity: 0 }]);
    expect(zeroQty.status).toBe(400);

    const unknown = await placeOrder([{ productId: randomUUID(), quantity: 1 }]);
    expect(unknown.status).toBe(404);
  });

  it("snapshots unit price so later price changes do not affect past orders", async () => {
    const product = await seedProduct({ stock: 10, price: "9.99" });

    const created = await placeOrder([{ productId: product.id, quantity: 2 }]);
    expect(created.status).toBe(201);

    await prisma.product.update({ where: { id: product.id }, data: { price: "99.99" } });

    const fetched = await request(app).get(`/api/orders/${created.body.id}`);
    expect(fetched.body.total).toBe("19.98");
    expect(fetched.body.items[0].unitPrice).toBe("9.99");
  });
});
