import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  nameAr: z.string().trim().max(200).optional().nullable(),
  description: z.string().trim().min(1, "Description is required").max(5000),
  descriptionAr: z.string().trim().max(5000).optional().nullable(),
  price: z.number().min(0.01, "Price must be greater than 0").max(1_000_000),
  compareAtPrice: z.number().min(0).max(1_000_000).optional().nullable(),
  stock: z.number().int("Stock must be a whole number").min(0).max(1_000_000),
  sku: z.string().trim().max(64).optional().nullable(),
  images: z.array(z.string().trim().min(1).max(500)).max(8),
  isFeatured: z.boolean(),
  isActive: z.boolean(),
  categoryId: z.union([z.literal(""), z.string().min(1)]).optional().nullable(),
});

export type ProductInput = z.infer<typeof productSchema>;