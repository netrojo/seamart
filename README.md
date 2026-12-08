<div align="center">

# 🛍️ Seamart

### A full-featured e-commerce platform — modern storefront + powerful admin panel, out of the box.

Browse products, compare variants, grab bundle deals, and check out — while admins manage
catalog, orders, and customers from a single dashboard.

<br />

[![Next.js](https://img.shields.io/badge/Next.js-16.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![NextAuth](https://img.shields.io/badge/NextAuth-v5-000000?style=for-the-badge&logo=auth0&logoColor=white)](https://authjs.dev)

**[Overview](#-overview)** · **[Highlights](#-highlights)** · **[Features](#-features)** · **[Tech Stack](#-tech-stack)** · **[Architecture](#-architecture)** · **[Getting Started](#-getting-started)** · **[Project Structure](#-project-structure)** · **[API](#-api-reference)** · **[Data Model](#-data-model)**

</div>

---

## 📖 Overview

**Seamart** is a complete, self-contained e-commerce application built with the modern Next.js
App Router stack. It ships with everything a small store needs:

- A polished **customer storefront** — product discovery, filtering, product details with
  variants, curated bundles, cart, and a real checkout flow.
- A full **admin panel** — manage products and variants, categories, bundles, orders, and users,
  upload images, and watch the dashboard stats.
- A **server-authoritative backend** — prices and stock are recomputed and enforced inside a
  database transaction, never trusted from the client.

It is structured like a real product (typed, validated, guarded, and SEO-ready), which makes it a
great starting point or reference implementation.

---

## ✨ Highlights

| | |
|---|---|
| 🔐 **Role-based auth** | `ADMIN` / `CUSTOMER` roles with JWT sessions via NextAuth v5 and route middleware guards. |
| 💳 **Trustworthy checkout** | Totals recomputed from DB prices, stock verified and decremented inside a single transaction. |
| 🧩 **Product variants** | Size / color / style options with optional price overrides and per-variant stock. |
| 🎁 **Bundle deals** | Curated product groups sold together, with optional bundle pricing. |
| 🛒 **Client cart** | Fast, reactive cart state powered by Zustand. |
| 🛡️ **Input hardening** | Zod validation on every write + centralized API error handling. |
| ⏱️ **Rate limiting** | In-memory limits on auth, mutations, and uploads to blunt abuse. |
| 🔎 **SEO built in** | Dynamic `sitemap.ts` and `robots.ts`, clean slug URLs. |
| 🎨 **Modern UI** | Tailwind CSS 4, shadcn/ui (New York), Radix primitives, lucide icons, sonner toasts. |

---

## 🚀 Features

### Storefront

- Landing page with hero and featured products
- Product listing with **category filters**, search, and pagination
- Product detail pages with **image gallery**, variant picker, and stock-aware buy box
- **Bundle** listing and detail pages
- Cart with quantity controls
- **Checkout** with shipping details and generated order numbers
- **Order history** for signed-in customers
- Sign in / register with inline validation

### Admin panel (`/admin`)

- Dashboard with **stat cards**
- **Products** — full CRUD, images, featured flag, and inline **variant manager**
- **Categories** — create, edit, delete
- **Bundles** — compose bundles from products with quantities
- **Orders** — browse and advance order status
  (`PENDING → PROCESSING → SHIPPED → DELIVERED`, or `CANCELLED`)
- **Users** — list registered accounts and roles
- **Image upload** to the local `public/uploads` directory

### Platform

- Organized routes for storefront, auth, account, and admin
- Edge **middleware** protecting `/admin/*`, `/account/*`, and `/checkout`
- Defense-in-depth authorization inside every API handler
- Centralized validation schemas (`src/lib/validations/*`)
- Slug generation and consistent API response helpers

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | Next.js **16.3** (App Router, Turbopack) |
| **UI runtime** | React **19.2** |
| **Language** | TypeScript **5** |
| **Styling** | Tailwind CSS **4**, `tw-animate-css` |
| **Components** | shadcn/ui (New York), Radix UI primitives, lucide-react, sonner |
| **Database** | PostgreSQL |
| **ORM** | Prisma **6.19** |
| **Auth** | NextAuth.js **v5** (Credentials provider, JWT strategy, bcrypt hashing) |
| **State** | Zustand **5** |
| **Forms** | React Hook Form **7** + Zod **4** (`@hookform/resolvers`) |
| **Tooling** | ESLint **9**, `tsc --noEmit` |

---

## 🏗️ Architecture

```mermaid
flowchart TD
    subgraph Browser
        SF[Storefront]
        AP[Admin Panel]
    end

    subgraph Next["Next.js 16 · App Router"]
        MW["middleware.ts<br/>role-based guards"]
        SC["Server Components<br/>& pages"]
        RH["Route Handlers<br/>/api/*"]
    end

    AUTH["NextAuth v5<br/>JWT sessions"]
    ZOD["Zod validation"]
    PRISMA["Prisma ORM"]
    DB[("PostgreSQL")]
    FS["Local uploads<br/>public/uploads"]

    SF --> MW --> SC
    AP --> MW
    SC --> RH
    RH --> ZOD
    RH --> AUTH
    RH --> PRISMA --> DB
    RH --> FS
```

**Request flow:** pages render on the server and read through Prisma → mutations and cart/checkout
go through validated route handlers → auth and role checks run in middleware **and** again inside
handlers.

---

## 🏁 Getting Started

### Prerequisites

- **Node.js 20+**
- **PostgreSQL 14+** (local, Docker, or a hosted instance)
- **npm** (a `package-lock.json` is included)

### 1. Clone

```bash
git clone https://github.com/netrojo/seamart.git
cd seamart
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root:

```dotenv
# PostgreSQL connection string
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/seamart?schema=public"

# Secret used to sign NextAuth JWT sessions
AUTH_SECRET="replace-with-openssl-rand-base64-32"

# Public base URL (optional, defaults to http://localhost:3000)
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Optional seed admin overrides
SEED_ADMIN_EMAIL="admin@seamart.com"
SEED_ADMIN_PASSWORD="admin123"
```

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string used by Prisma. |
| `AUTH_SECRET` | ✅ (prod) | Secret for signing JWT sessions. Generate with `openssl rand -base64 32`. |
| `NEXT_PUBLIC_APP_URL` | — | Public base URL for metadata/links. Defaults to `http://localhost:3000`. |
| `SEED_ADMIN_EMAIL` | — | Admin email created by the seed script. Defaults to `admin@seamart.com`. |
| `SEED_ADMIN_PASSWORD` | — | Admin password created by the seed script. Defaults to `admin123`. |

### 4. Set up the database

```bash
npm run db:generate    # generate Prisma Client
npm run db:push        # push the schema to PostgreSQL
npm run db:seed        # seed demo catalog + accounts
```

### 5. Run the app

```bash
npm run dev
```

Open **http://localhost:3000**.

### 🔑 Demo accounts (from the seed)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@seamart.com` | `admin123` |
| **Customer** | `customer@seamart.com` | `customer123` |

> ⚠️ These are demo credentials — change or remove them before deploying anywhere public.

---

## 📜 Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with TypeScript (`tsc --noEmit`) |
| `npm run db:generate` | Generate the Prisma Client |
| `npm run db:push` | Push the Prisma schema to the database |
| `npm run db:seed` | Seed demo categories, products, variants, bundles, and users |

---

## 📁 Project Structure

```text
seamart/
├─ prisma/
│  ├─ schema.prisma            # Data model (User, Product, Order, Bundle, …)
│  └─ seed.mjs                 # Demo data + demo accounts
├─ public/                     # Static assets (+ uploads/ at runtime)
├─ src/
│  ├─ app/
│  │  ├─ page.tsx              # Landing page
│  │  ├─ products/             # Listing + /products/[slug]
│  │  ├─ bundles/              # Listing + /bundles/[slug]
│  │  ├─ cart/                 # Cart page
│  │  ├─ checkout/             # Checkout (auth required)
│  │  ├─ login/  register/     # Auth pages
│  │  ├─ account/              # Profile + order history
│  │  ├─ admin/                # Dashboard, products, categories, bundles, orders, users
│  │  ├─ api/                  # Route handlers (see API reference)
│  │  ├─ layout.tsx
│  │  ├─ globals.css
│  │  ├─ sitemap.ts
│  │  └─ robots.ts
│  ├─ components/
│  │  ├─ admin/                # Admin forms, tables, upload widget
│  │  ├─ storefront/           # Hero, filters, gallery, buy box, checkout form
│  │  ├─ customer/             # Order history table, status badge
│  │  ├─ shared/               # Header, footer, product card, pagination
│  │  ├─ ui/                   # shadcn/ui components
│  │  └─ providers.tsx
│  ├─ lib/
│  │  ├─ prisma.ts             # Prisma singleton
│  │  ├─ api-helpers.ts        # Auth guards, JSON errors, Zod errors
│  │  ├─ rate-limit.ts         # In-memory rate limiter
│  │  ├─ format.ts             # Currency + shipping helpers
│  │  ├─ product-query.ts      # Filtering / pagination helpers
│  │  ├─ slugify.ts
│  │  └─ validations/          # Zod schemas (auth, product, variant, order, …)
│  ├─ store/cart-store.ts      # Zustand cart store
│  ├─ types/                   # Shared types + next-auth augmentation
│  ├─ auth.ts                  # NextAuth v5 configuration
│  └─ middleware.ts            # Route protection
├─ next.config.ts
├─ components.json             # shadcn/ui config
├─ tsconfig.json
└─ package.json
```

---

## 🔌 API Reference

All responses are JSON. Errors use `{ "error": string, "details"?: unknown }`.

### Storefront & account

| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/register` | — | Register a new customer account (rate-limited). |
| `*` | `/api/auth/[...nextauth]` | — | NextAuth sign-in / sign-out / session endpoints. |
| `GET` | `/api/products` | — | List / filter products (pagination, category, search). |
| `POST` | `/api/products` | Admin | Create a product. |
| `GET` | `/api/products/[id]` | — | Get a single product. |
| `PUT` | `/api/products/[id]` | Admin | Update a product. |
| `DELETE` | `/api/products/[id]` | Admin | Delete a product. |
| `GET` | `/api/categories` | — | List categories. |
| `POST` | `/api/categories` | Admin | Create a category. |
| `PUT` | `/api/categories/[id]` | Admin | Update a category. |
| `DELETE` | `/api/categories/[id]` | Admin | Delete a category. |
| `POST` | `/api/checkout` | Customer | Place an order — recomputes totals, checks stock, decrements in a transaction. |
| `GET` | `/api/orders` | Customer | List the signed-in user's orders. |
| `GET` | `/api/orders/[id]` | Customer | Get one of the user's orders. |
| `POST` | `/api/upload` | Admin | Upload an image (JPEG/PNG/WebP/GIF/AVIF, ≤ 5 MB, rate-limited). |

### Admin

| Method | Route | Description |
|---|---|---|
| `GET` / `POST` | `/api/admin/bundles` | List / create bundles. |
| `PUT` / `DELETE` | `/api/admin/bundles/[id]` | Update / delete a bundle. |
| `GET` / `PUT` | `/api/admin/products/[id]/variants` | List / replace a product's variants. |
| `PATCH` | `/api/admin/orders/[id]/status` | Advance an order's status. |
| `GET` | `/api/admin/users` | List users. |

---

## 🗃️ Data Model

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email
        string password
        Role role
        boolean isActive
    }
    ORDER {
        string id PK
        string orderNumber
        OrderStatus status
        decimal subtotal
        decimal shipping
        decimal tax
        decimal total
    }
    ORDER_ITEM {
        string id PK
        string name
        decimal price
        int quantity
        decimal total
    }
    PRODUCT {
        string id PK
        string name
        string slug
        decimal price
        int stock
        boolean isFeatured
        boolean isActive
    }
    PRODUCT_VARIANT {
        string id PK
        string name
        decimal price
        int stock
    }
    CATEGORY {
        string id PK
        string name
        string slug
    }
    BUNDLE {
        string id PK
        string name
        string slug
        decimal price
    }
    BUNDLE_ITEM {
        string id PK
        int quantity
    }

    USER ||--o{ ORDER : places
    ORDER ||--o{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : "sold as"
    CATEGORY ||--o{ PRODUCT : groups
    PRODUCT ||--o{ PRODUCT_VARIANT : has
    PRODUCT ||--o{ BUNDLE_ITEM : "part of"
    BUNDLE ||--o{ BUNDLE_ITEM : includes
```

**Design notes**

- `OrderItem` snapshots product name, image, and price so history survives catalog edits/deletes.
- `Order.userId` is nullable (`onDelete: SetNull`) so orders outlive user deletion.
- `ProductVariant.price` is nullable — `null` means “inherit the parent product's price”.
- `Bundle.price` is nullable — `null` means “sum of the included items”.
- All totals are stored as `Decimal(10, 2)` and recomputed server-side at checkout.

---

## 🔒 Security Notes

- **Never trust client totals.** Checkout recalculates subtotal, shipping, and total from database
  prices, and runs inside `prisma.$transaction`.
- **Stock is enforced.** Quantities are validated and decremented atomically; insufficient stock
  returns `409`.
- **Passwords** are hashed with `bcryptjs`; sessions are signed JWTs.
- **Authorization in depth.** Middleware guards pages, and API handlers re-check the session/role.
- **Validation.** Every write goes through a Zod schema; validation errors return `422`.
- **Uploads** are type- and size-checked before writing to disk.
- **Rate limiting** is **in-memory** — great for a single instance, but it resets on restart and is
  not shared across instances. Use a Redis-backed limiter for horizontal scaling.

---

## 🚢 Deployment Notes

- Provide `DATABASE_URL` and `AUTH_SECRET` in the environment.
- Apply the schema on deploy with `prisma migrate deploy` (if you use migrations) or
  `prisma db push`.
- **Local uploads require a writable filesystem.** On serverless platforms (e.g. Vercel) the
  `public/uploads` directory is ephemeral/read-only — switch `src/app/api/upload/route.ts` to an
  object store (S3, Cloudinary, Vercel Blob, etc.).
- Seed data is for development only; never run the demo seed in production.

---

## 🗺️ Roadmap Ideas

- [ ] Real payment provider (Stripe / PayPal) at checkout
- [ ] Customer reviews & ratings
- [ ] Discount codes and promotions
- [ ] Email notifications (order confirmation, shipping updates)
- [ ] Redis-backed rate limiting and caching
- [ ] Automated tests (unit + E2E)

---

## 👤 Author

**Yousif Magdy** — [@netrojo](https://github.com/netrojo)

> Full-stack web developer from Egypt 🇪🇬 — e-commerce, POS, and Arabic RTL web apps.

---

<div align="center">

**Seamart** — built with Next.js, Prisma, and a lot of care. ⭐ Star it if you find it useful!

<sub>No license has been specified for this repository. Add one (e.g. MIT) if you plan to share or reuse it.</sub>

</div>
