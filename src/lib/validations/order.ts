import { z } from "zod";

export const ORDER_STATUSES = ["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.email("A valid email address is required"),
  phone: z.string().trim().max(40).optional(),
  address: z.string().trim().min(5, "Street address is required").max(300),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().max(100).optional(),
  postalCode: z.string().trim().max(20).optional(),
  country: z.string().trim().min(2).max(100),
});

export const checkoutApiSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1).max(400).optional().nullable(),
        quantity: z.number().int().min(1).max(100),
      }),
    )
    .min(1, "Your cart is empty")
    .max(50),
});

export const orderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;