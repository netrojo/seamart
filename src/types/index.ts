export type Role = "ADMIN" | "CUSTOMER";

export type OrderStatusValue = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  image?: string | null;
  price: number;
  quantity: number;
  stock: number;
  variantId?: string | null;
  variantName?: string | null;
}

export interface ProductVariant {
  id: string;
  name: string;
  price: number | null;
  stock: number;
  sku: string | null;
  image: string | null;
  isActive: boolean;
}

export interface BundleItemMeta {
  productId: string;
  quantity: number;
  productName: string;
  productSlug: string;
  productPrice: number;
  productImage: string | null;
}

export interface BundleListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number | null;
  image: string | null;
  isActive: boolean;
  isFeatured: boolean;
  items: BundleItemMeta[];
  itemsTotal: number;
  finalPrice: number;
  savings: number;
  itemCount: number;
  createdAt: string;
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  sku: string | null;
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  categoryId?: string | null;
  category?: { id: string; name: string; slug: string } | null;
  createdAt: string;
}

export interface OrderSummary {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
}

/** Shared API error envelope */
export interface ApiError {
  error: string;
  details?: unknown;
}