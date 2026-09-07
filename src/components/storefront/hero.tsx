import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-primary via-primary to-primary/80" />
      <div className="absolute -top-24 -right-24 -z-10 size-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-32 -left-24 -z-10 size-96 rounded-full bg-white/10 blur-3xl" />

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-28">
        <div className="text-primary-foreground">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-medium ring-1 ring-white/20">
            <Sparkles className="size-4" />
            New season collection
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Everything you love, delivered fast.
          </h1>
          <p className="mt-4 max-w-lg text-lg text-primary-foreground/80">
            Discover curated products across electronics, fashion, home and
            more — with secure checkout and free shipping over $100.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              size="lg"
              variant="secondary"
              asChild
            >
              <Link href="/products">
                Shop now <ArrowRight />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="ghost"
              className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground"
              asChild
            >
              <Link href="/products?sort=featured">View featured</Link>
            </Button>
          </div>
        </div>

        <div className="hidden grid-cols-2 gap-4 lg:grid">
          <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
            <p className="text-4xl font-bold text-primary-foreground">24h</p>
            <p className="mt-1 text-sm text-primary-foreground/80">Express dispatch on in-stock items</p>
          </div>
          <div className="mt-8 rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
            <p className="text-4xl font-bold text-primary-foreground">30-day</p>
            <p className="mt-1 text-sm text-primary-foreground/80">Hassle-free returns, no questions asked</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
            <p className="text-4xl font-bold text-primary-foreground">Free</p>
            <p className="mt-1 text-sm text-primary-foreground/80">Shipping on orders over $100</p>
          </div>
          <div className="mt-8 rounded-2xl bg-white/10 p-6 ring-1 ring-white/20">
            <p className="text-4xl font-bold text-primary-foreground">5★</p>
            <p className="mt-1 text-sm text-primary-foreground/80">Rated by thousands of happy customers</p>
          </div>
        </div>
      </div>
    </section>
  );
}