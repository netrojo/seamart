import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  description: z.string().trim().max(500).optional(),
  image: z.string().trim().max(500).optional(),
});

export type CategoryInput = z.infer<typeof categorySchema>;