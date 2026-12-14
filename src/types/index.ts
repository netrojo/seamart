export type Role = "ADMIN" | "CUSTOMER";

export type OrderStatusValue = "PENDING" | "PROCESSING" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  nameAr?: string | null;
  image?: string | null;
  price: number;
  quantity: number;
  stock: number;
  variantId?: string | null;
  variantName?: string | null;
  variantNameAr?: string | null;
}

export interface ProductVariant {
  id: string;
  name: string;
  nameAr?: string | null;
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
  productNameAr?: string | null;
  productSlug: string;
  productPrice: number;
  productImage: string | null;
}

export interface BundleListItem {
  id: string;
  name: string;
  nameAr?: string | null;
  slug: string;
  description: string;
  descriptionAr?: string | null;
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
  nameAr?: string | null;
  slug: string;
  description: string;
  descriptionAr?: string | null;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  sku: string | null;
  images: string[];
  isFeatured: boolean;
  isActive: boolean;
  categoryId?: string | null;
  category?: { id: string; name: string; nameAr?: string | null; slug: string } | null;
  createdAt: string;
}

export interface OrderSummary {
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
}

/** Admin panel user-management row */
export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  image: string | null;
  createdAt: string;
  orderCount: number;
  lifetimeSpend: number;
}

/** Shared API error envelope */
export interface ApiError {
  error: string;
  details?: unknown;
}