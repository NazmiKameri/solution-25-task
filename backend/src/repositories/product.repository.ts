import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { ConflictError, NotFoundError } from "../errors/AppError";

export const productRepository = {
  list(where: Prisma.ProductWhereInput, skip: number, take: number) {
    return prisma.product.findMany({ where, skip, take, orderBy: { createdAt: "desc" } });
  },

  findById(id: string) {
    return prisma.product.findUnique({ where: { id } });
  },

  async create(data: Prisma.ProductUncheckedCreateInput) {
    try {
      return await prisma.product.create({ data });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw new ConflictError("A product with this SKU already exists", { sku: data.sku });
      }
      throw err;
    }
  },

  async update(id: string, data: Prisma.ProductUpdateInput) {
    try {
      return await prisma.product.update({ where: { id }, data });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2025") throw new NotFoundError("Product");
        if (err.code === "P2002") throw new ConflictError("A product with this SKU already exists");
      }
      throw err;
    }
  },

  async remove(id: string) {
    try {
      await prisma.product.delete({ where: { id } });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
        throw new NotFoundError("Product");
      }
      throw err;
    }
  },
};
