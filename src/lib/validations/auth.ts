import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("A valid email address is required"),
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.email("A valid email address is required"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.email("A valid email address is required"),
  phone: z.string().trim().max(40).optional().nullable(),
  address: z.string().trim().min(5, "Street address is required").max(300),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().max(100).optional().nullable(),
  postalCode: z.string().trim().max(20).optional().nullable(),
  country: z.string().trim().min(2).max(100).default("US"),
});