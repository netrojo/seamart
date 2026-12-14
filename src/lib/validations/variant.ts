import { z } from "zod";

export const variantSchema = z.object({
  id: z.string().min(1).max(400).optional().nullable(),
  name: z.string().trim().min(1, "Option name is required").max(120),
  nameAr: z.string().trim().max(120).optional().nullable(),
  // null/undefined = inherit the parent product's price
  price: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0),
  sku: z.string().trim().max(80).optional().nullable(),
  image: z.string().trim().max(2000).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const variantsBulkSchema = z.object({
  variants: z.array(variantSchema).max(100),
});