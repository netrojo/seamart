import type { MetadataRoute } from "next";

import { APP_URL } from "@/lib/constants";
import { prisma } from "@/lib/prisma";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = APP_URL;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${base}/products`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/bundles`, lastModified: new Date(), changeFrequency: "daily", priority: 0.8 },
    { url: `${base}/cart`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/checkout`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.3 },
    { url: `${base}/login`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
    { url: `${base}/register`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.2 },
  ];

  try {
    const [categories, products, bundles] = await Promise.all([
      prisma.category.findMany({
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.product.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.bundle.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    const categoryRoutes: MetadataRoute.Sitemap = categories.map((category) => ({
      url: `${base}/products?category=${category.slug}`,
      lastModified: category.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${base}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    const bundleRoutes: MetadataRoute.Sitemap = bundles.map((bundle) => ({
      url: `${base}/bundles/${bundle.slug}`,
      lastModified: bundle.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    return [...staticRoutes, ...categoryRoutes, ...productRoutes, ...bundleRoutes];
  } catch {
    // Database may be unavailable during build/deploy preview; fall back to static routes.
    return staticRoutes;
  }
}
