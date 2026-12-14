import { z } from "zod";

export const ROLES = ["ADMIN", "CUSTOMER"] as const;

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  role: z.enum(ROLES),
  isActive: z.boolean(),
});

export const adminResetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
});