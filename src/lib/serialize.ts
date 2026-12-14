import type { Bundle, Category, Order, OrderItem, Product } from "@prisma/client";
import type { BundleListItem, ProductListItem } from "@/types";

type ProductWithCategory = Product & {
  category?: Pick<Category, "id" | "name" | "nameAr" | "slug"> | null;
};

export function toProductListItem(product: ProductWithCategory): ProductListItem {
  return {
    id: product.id,
    name: product.name,
    nameAr: product.nameAr,
    slug: product.slug,
    description: product.description,
    descriptionAr: product.descriptionAr,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    stock: product.stock,
    sku: product.sku ?? null,
    images: product.images,
    isFeatured: product.isFeatured,
    isActive: product.isActive,
    categoryId: product.categoryId,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
          nameAr: product.category.nameAr,
          slug: product.category.slug,
        }
      : null,
    createdAt: product.createdAt.toISOString(),
  };
}

export function toProductListItems(products: ProductWithCategory[]): ProductListItem[] {
  return products.map(toProductListItem);
}

type BundleItemWithProduct = {
  productId: string;
  quantity: number;
  product: { name: string; nameAr: string | null; slug: string; price: { toNumber(): number }; images: string[] };
};
type BundleWithItems = Bundle & { items: BundleItemWithProduct[] };

export function toBundleListItems(bundles: BundleWithItems[]): BundleListItem[] {
  return bundles.map((b) => {
    const itemsTotal = b.items.reduce(
      (sum, i) => sum + Number(i.product.price) * i.quantity,
      0,
    );
    const finalPrice = b.price != null ? Number(b.price) : itemsTotal;
    const savings = Math.max(0, itemsTotal - finalPrice);
    return {
      id: b.id,
      name: b.name,
      nameAr: b.nameAr,
      slug: b.slug,
      description: b.description,
      descriptionAr: b.descriptionAr,
      price: b.price != null ? Number(b.price) : null,
      image: b.image,
      isActive: b.isActive,
      isFeatured: b.isFeatured,
      items: b.items.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        productName: i.product.name,
        productNameAr: i.product.nameAr,
        productSlug: i.product.slug,
        productPrice: Number(i.product.price),
        productImage: i.product.images[0] ?? null,
      })),
      itemsTotal,
      finalPrice,
      savings,
      itemCount: b.items.reduce((sum, i) => sum + i.quantity, 0),
      createdAt: b.createdAt.toISOString(),
    };
  });
}

type OrderItemWithProduct = OrderItem & { product?: Pick<Product, "slug"> | null };
type OrderWithItems = Order & { items?: OrderItemWithProduct[]; user?: { name: string; email: string } | null };

function serializeOrderItem(item: OrderItemWithProduct) {
  return {
    id: item.id,
    productId: item.productId,
    name: item.name,
    nameAr: item.nameAr,
    image: item.image,
    price: Number(item.price),
    quantity: item.quantity,
    total: Number(item.total),
    slug: item.product?.slug ?? null,
  };
}

export function serializeOrder(order: OrderWithItems) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    email: order.email,
    fullName: order.fullName,
    phone: order.phone,
    address: order.address,
    city: order.city,
    state: order.state,
    postalCode: order.postalCode,
    country: order.country,
    subtotal: Number(order.subtotal),
    shipping: Number(order.shipping),
    tax: Number(order.tax),
    total: Number(order.total),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items?.map(serializeOrderItem),
    customer: order.user ? { name: order.user.name, email: order.user.email } : null,
  };
}