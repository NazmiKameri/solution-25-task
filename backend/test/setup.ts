import { afterAll, beforeEach } from "vitest";
import { prisma } from "../src/lib/prisma";

beforeEach(async () => {
  await prisma.$executeRawUnsafe(
    "TRUNCATE TABLE order_items, orders, products RESTART IDENTITY CASCADE",
  );
});

afterAll(async () => {
  await prisma.$disconnect();
});
