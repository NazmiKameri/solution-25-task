import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../src/app";

const app = createApp();
const KEY = process.env.API_KEY ?? "";

const validProduct = {
  name: "Keyboard",
  sku: "KB-TEST",
  price: "49.99",
  stockQuantity: 10,
  category: "Peripherals",
};

const create = (body: unknown) =>
  request(app).post("/api/products").set("x-api-key", KEY).send(body);

describe("Products API", () => {
  it("creates a product and lists it", async () => {
    const created = await create(validProduct);
    expect(created.status).toBe(201);
    expect(created.body.price).toBe("49.99");

    const list = await request(app).get("/api/products");
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  it("rejects a duplicate SKU with 409", async () => {
    await create(validProduct);
    const dup = await create(validProduct);
    expect(dup.status).toBe(409);
    expect(dup.body.error.code).toBe("CONFLICT");
  });

  it("rejects an invalid payload with 400", async () => {
    const res = await create({ name: "", price: "abc" });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("returns 404 for an unknown id", async () => {
    const res = await request(app).get("/api/products/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa");
    expect(res.status).toBe(404);
  });

  it("rejects a write without an API key with 401", async () => {
    const res = await request(app).post("/api/products").send(validProduct);
    expect(res.status).toBe(401);
  });
});
