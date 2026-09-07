import Link from "next/link";
import { Package } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
            <Package className="size-6" />
            <span>Seamart</span>
          </Link>
          <p className="text-muted-foreground mt-3 max-w-xs text-sm">
            Quality products, fast shipping and a seamless shopping experience —
            everything you need in one place.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-foreground" href="/products">All products</Link></li>
            <li><Link className="hover:text-foreground" href="/products?sort=featured">Featured</Link></li>
            <li><Link className="hover:text-foreground" href="/cart">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Account</h3>
          <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-foreground" href="/account">My account</Link></li>
            <li><Link className="hover:text-foreground" href="/account/orders">Order history</Link></li>
            <li><Link className="hover:text-foreground" href="/login">Sign in</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Support</h3>
          <ul className="text-muted-foreground mt-3 space-y-2 text-sm">
            <li><Link className="hover:text-foreground" href="/">Shipping &amp; returns</Link></li>
            <li><Link className="hover:text-foreground" href="/">Contact us</Link></li>
            <li><Link className="hover:text-foreground" href="/">FAQs</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>&copy; {new Date().getFullYear()} Seamart. All rights reserved.</p>
          <p>Built with Next.js, Prisma &amp; Tailwind CSS</p>
        </div>
      </div>
    </footer>
  );
}