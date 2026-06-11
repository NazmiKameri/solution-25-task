import { z } from "zod";

const moneyString = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/, "Must be a non-negative amount with up to 2 decimal places");

export const createProductSchema = z.object({
  name: z.string().min(1),
  sku: z.string().min(1),
  price: moneyString,
  stockQuantity: z.coerce.number().int().min(0),
  category: z.string().min(1).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

export const listProductsQuerySchema = z.object({
  category: z.string().min(1).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
