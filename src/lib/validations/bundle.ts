import { z } from "zod";

export const bundleSchema = z.object({
  name: z.string().trim().min(1, "Bundle name is required").max(160),
  nameAr: z.string().trim().max(160).optional().nullable(),
  slug: z.string().trim().max(200).optional(),
  description: z.string().trim().max(5000).optional(),
  descriptionAr: z.string().trim().max(5000).optional().nullable(),
  price: z.number().min(0).optional().nullable(),
  image: z.string().trim().max(2000).optional().nullable(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(50),
      }),
    )
    .min(1, "Add at least one product")
    .max(20),
});

export type BundleInput = z.infer<typeof bundleSchema>;