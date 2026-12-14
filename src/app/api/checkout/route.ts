import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";

import { jsonError, requireAuth } from "@/lib/api-helpers";
import { calculateShipping } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, RATE_LIMITS } from "@/lib/rate-limit";
import { checkoutApiSchema } from "@/lib/validations/order";

class OrderError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

function generateOrderNumber(): string {
  const time = Date.now().toString(36).toUpperCase();
  const entropy = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `SO-${time}-${entropy}`;
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) return jsonError("Authentication required", 401);

  const limited = rateLimit({
    ip: getClientIp(request),
    ...RATE_LIMITS.mutations,
  });
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests, please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfter) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("Invalid request body", 400);
  }

  const parsed = checkoutApiSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Validation failed", 422, parsed.error.flatten());
  }

  const orderNumber = generateOrderNumber();

  try {
    const order = await prisma.$transaction(async (tx) => {
      const items = parsed.data.items;
      const products = await tx.product.findMany({
        where: { id: { in: items.map((item) => item.productId) } },
      });
      const byId = new Map(products.map((p) => [p.id, p]));

      let subtotal = 0;
      const orderItems: {
        productId: string;
        name: string;
        nameAr?: string | null;
        image: string | null;
        price: Prisma.Decimal;
        quantity: number;
        total: Prisma.Decimal;
      }[] = [];

      // Which items purchase a variant; resolved snapshots for stock updates.
      const purchasedVariants: { key: string; id: string; index: number }[] = [];

      for (const [idx, item] of items.entries()) {
        const product = byId.get(item.productId);
        if (!product) {
          throw new OrderError("One of the selected items is no longer available", 400);
        }
        if (!product.isActive) {
          throw new OrderError(`${product.name} is no longer available`, 400);
        }

        let name = product.name;
        let nameAr = product.nameAr;
        let image = product.images[0] ?? null;
        let unitPrice: Prisma.Decimal = product.price;
        let stock = product.stock;

        if (item.variantId) {
          const variant = await tx.productVariant.findFirst({
            where: { id: item.variantId, productId: item.productId, isActive: true },
          });
          if (!variant) {
            throw new OrderError(`A selected option for ${product.name} is no longer available`, 400);
          }
          name = `${product.name} · ${variant.name}`;
          nameAr = [product.nameAr, variant.nameAr].filter(Boolean).join(" · ") || null;
          image = variant.image ?? image;
          unitPrice = variant.price ?? product.price;
          stock = variant.stock;
          purchasedVariants.push({ key: `${item.productId}:${item.variantId}`, id: variant.id, index: idx });
        }

        if (stock < item.quantity) {
          throw new OrderError(`Insufficient stock for ${name}`, 409);
        }

        const lineTotal = unitPrice.mul(item.quantity);
        subtotal += Number(lineTotal);
        orderItems.push({
          productId: product.id,
          name,
          nameAr,
          image,
          price: unitPrice,
          quantity: item.quantity,
          total: lineTotal,
        });
      }

      // Guard against the same variant being supplied twice in one payload.
      if (new Set(purchasedVariants.map((v) => v.key)).size !== purchasedVariants.length) {
        throw new OrderError("Each cart line must be unique", 400);
      }

      for (const item of items) {
        if (item.variantId) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }
      for (const variant of purchasedVariants) {
        await tx.productVariant.update({
          where: { id: variant.id },
          data: { stock: { decrement: items[variant.index].quantity } },
        });
      }

      const subtotalDecimal = new Prisma.Decimal(subtotal.toFixed(2));
      const shippingDecimal = new Prisma.Decimal(calculateShipping(subtotal).toFixed(2));
      const taxDecimal = new Prisma.Decimal(0);

      return tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: "PENDING",
          email: parsed.data.email,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone ?? null,
          address: parsed.data.address,
          city: parsed.data.city,
          state: parsed.data.state ?? null,
          postalCode: parsed.data.postalCode ?? null,
          country: parsed.data.country,
          subtotal: subtotalDecimal,
          shipping: shippingDecimal,
          tax: taxDecimal,
          total: subtotalDecimal.add(shippingDecimal).add(taxDecimal),
          items: { create: orderItems },
        },
        select: { id: true, orderNumber: true, total: true },
      });
    });

    return NextResponse.json(
      {
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: Number(order.total),
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return jsonError(error.message, error.status);
    }
    console.error("[checkout]", error);
    return jsonError("Failed to place order. Please try again.", 500);
  }
}