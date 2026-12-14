import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  nameAr: z.string().trim().max(80).optional().nullable(),
  description: z.string().trim().max(500).optional(),
  descriptionAr: z.string().trim().max(500).optional().nullable(),
  image: z.string().trim().max(500).optional().nullable(),
});

export type CategoryInput = z.infer<typeof categorySchema>;