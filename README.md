# Seamart — Full E-commerce Platform

A complete e-commerce platform with a customer storefront and full admin panel. Built with modern industry-standard tools.

## Stack

- **Next.js 16** / React 19 / TypeScript
- **Prisma ORM** + PostgreSQL
- **NextAuth v5** (credentials, JWT, role-based access: ADMIN / CUSTOMER)
- **Tailwind CSS 4** + shadcn/ui + Radix UI
- **Zustand** (client cart state)
- **Zod** (validation)

## Features

### Storefront
- Product listing with filters, categories, featured & new arrivals
- Product detail pages with image gallery
- Bundle deals
- Cart + checkout with order number generation

### Admin panel
- Product CRUD (with variants)
- Category & bundle management
- Order management with status tracking
- User management
- Image upload
- Dashboard stat cards

### Platform
- API routes: auth, products, categories, checkout, orders, upload, register
- Zod validation across all routes
- Rate limiting, slug generation
- SEO: `sitemap.ts`, `robots.ts`

## Database models

`User`, `Category`, `Product`, `ProductVariant`, `Bundle`, `BundleItem`, `Order`, `OrderItem`

## Getting started

```bash
npm install
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Sync DB schema |
| `npm run db:seed` | Seed demo data |