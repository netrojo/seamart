# Seamart

Seamart is a full-stack e-commerce platform with a customer storefront and an admin back office.  
Repository: <https://github.com/netrojo/seamart>

## Overview

Seamart includes a bilingual (English/Arabic) shopping experience, cart and checkout flow, customer accounts, and an admin panel for managing catalog and orders.

## Core features

### Storefront
- Home page with featured products, categories, new arrivals, and bundle deals
- Product catalog with search, category filtering, sorting, and pagination
- Product detail pages with image gallery, variants, and add-to-cart
- Bundle listing and bundle detail pages
- Cart and checkout (shipping details + order placement)
- Customer account pages (profile, order history, order details)
- Auth: register, sign in, sign out (NextAuth credentials)
- Locale switcher (EN/AR) and light/dark theme toggle

### Admin panel
- Dashboard stats (revenue/orders/products/customers + recent orders/low stock)
- Product management (create/edit/delete, images, featured/active flags)
- Product variant management
- Category management
- Bundle management
- Order management with status updates
- Customer management (view/edit user details, reset password, activate/deactivate)

### Platform / API
- Next.js App Router API routes for auth, products, categories, bundles, checkout, orders, users, and uploads
- Zod validation on API inputs
- Prisma ORM with PostgreSQL
- SEO routes: `sitemap.ts` and `robots.ts`
- Local image uploads served from `public/uploads` (via upload API/route)

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth v5 (credentials, JWT sessions, `ADMIN` / `CUSTOMER` roles)
- **UI:** Tailwind CSS 4, shadcn/ui, Radix UI, Lucide icons
- **State/Forms:** Zustand (cart), React Hook Form, Zod
- **i18n:** Built-in EN/AR message catalogs with RTL support

## Project structure (main)

- `src/app/` — storefront, auth, account, admin, and API routes
- `src/components/` — UI, storefront, admin, auth, and i18n components
- `src/lib/` — Prisma, auth helpers, validations, i18n, formatting/utilities
- `prisma/` — Prisma schema and seed script
- `public/` — static assets (and uploaded images in local/dev setups)

## Local setup

### 1. Clone the repository

```bash
git clone https://github.com/netrojo/seamart.git
cd seamart
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root (you can start from `.env.example` if present) and set the required variables.

#### Required environment variables (names only)

- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — NextAuth/Auth.js secret
- `AUTH_TRUST_HOST` — trust host header (useful for local/proxy setups)
- `AUTH_URL` — canonical app/auth URL
- `NEXT_PUBLIC_APP_URL` — public base URL used by the app/metadata
- `NEXT_PUBLIC_FREE_SHIPPING_THRESHOLD` — free-shipping threshold shown/used by storefront logic
- `NEXT_PUBLIC_SHIPPING_FEE` — default shipping fee

#### Optional (for seeding)

- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`

> Do not commit real secrets or credentials. Keep `.env` files out of git.

### 4. Set up the database (Prisma)

Generate the Prisma client and sync the schema to your PostgreSQL database:

```bash
npm run db:generate
npm run db:push
```

For migration-based workflows (when developing schema changes), you can also use:

```bash
npx prisma migrate dev
```

### 5. Seed demo data (optional but recommended)

```bash
npm run db:seed
```

This creates demo catalog/users data (including an admin user if configured via seed env vars).

### 6. Run the development server

```bash
npm run dev
```

Open the app at the URL configured in your environment (for example `http://localhost:3000`, or the port/URL you set in `AUTH_URL` / `NEXT_PUBLIC_APP_URL`).

## Production build

```bash
npm run build
npm run start
```

## Useful scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type checks |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:push` | Push Prisma schema to database |
| `npm run db:seed` | Seed demo data |

## Notes

- The Prisma schema is in `prisma/schema.prisma`.
- Currency display is configured in code (`src/lib/constants.ts`) and currently set to EGP (`L.E` formatting).
- If you deploy, configure the same environment variables in your hosting platform and use a managed PostgreSQL database.
