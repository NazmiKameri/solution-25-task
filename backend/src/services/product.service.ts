import type { Prisma } from "@prisma/client";
import { productRepository } from "../repositories/product.repository";
import { NotFoundError } from "../errors/AppError";
import type {
  CreateProductInput,
  ListProductsQuery,
  UpdateProductInput,
} from "../schemas/product.schemas";

export const productService = {
  list(query: ListProductsQuery) {
    const where: Prisma.ProductWhereInput = query.category ? { category: query.category } : {};
    return productRepository.list(where, (query.page - 1) * query.limit, query.limit);
  },

  async get(id: string) {
    const product = await productRepository.findById(id);
    if (!product) throw new NotFoundError("Product");
    return product;
  },

  create(input: CreateProductInput) {
    return productRepository.create(input);
  },

  update(id: string, input: UpdateProductInput) {
    return productRepository.update(id, input);
  },

  remove(id: string) {
    return productRepository.remove(id);
  },
};
