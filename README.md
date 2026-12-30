# DirectFarm

**From Farmers to Customers. Fair Prices. Direct Connections.**

DirectFarm is a full-stack agricultural marketplace built for **Telangana, India** (focusing on Nizamabad, Karimnagar, Warangal, Khammam, Nalgonda, Medak, Ranga Reddy, and Adilabad). It connects farmers directly with households, retailers, restaurants, and wholesale business buyers with transparent per-kilogram pricing, transactional inventory protection, live order tracking, and business RFQ/quotation workflows.

---

## Table of Contents

- [Overview & Objectives](#overview--objectives)
- [Features by Role](#features-by-role)
- [Key Workflows](#key-workflows)
- [Authentication & Security](#authentication--security)
- [Technology Stack](#technology-stack)
- [Internationalization, Theme & Performance](#internationalization-theme--performance)
- [Architecture](#architecture)
- [Database Schema & Migrations](#database-schema--migrations)
- [Project Structure](#project-structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Available Commands](#available-commands)
- [Automated Test Results](#automated-test-results)
- [Planned Staging Deployment (Vercel + Render + TiDB Cloud)](#planned-staging-deployment-vercel--render--tidb-cloud)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)
- [Additional Documentation](#additional-documentation)

---

## Overview & Objectives

- **Direct farm-to-buyer commerce:** Reduce dependence on intermediaries by enabling Telangana farmers to list crops directly with district and village provenance.
- **Transparent pricing & inventory:** Display per-kg and per-quintal (`100 kg = 1 quintal`) pricing, minimum order quantities (MOQs), and real-time stock levels backed by MySQL `DECIMAL` arithmetic.
- **Retail and wholesale support:** Serve both household consumers (cart, COD checkout, multi-farmer order splitting) and business buyers (bulk RFQs, farmer quotation comparison, and atomic order conversion for linked product lots).
- **Accessible bilingual UX:** Provide full English and Telugu (`తెలుగు`) support across public pages, navigation, footer, category cards, marketplace controls, and RFQ/quotation status flows.

---

## Features by Role

| Role | Implemented Capabilities |
|---|---|
| **Farmer** | Dedicated login (`/login/farmer`), dashboard KPI summary (`totalListings`, `activeListings`, `totalStockKg`), create/edit/status/soft-archive product listings, image URL previews, browse open business RFQs with category/district/quantity filters, submit quotations with live total preview, view **My Quotations**, and fulfill incoming retail & business orders (`ACCEPTED`, `REJECTED`, `PACKED`, `SHIPPED`, `DELIVERED`). |
| **Customer** | Dedicated login (`/login/customer`), browse/search/filter/sort marketplace (`category`, `district`, price range `₹0–₹500/kg`, `inStockOnly`), product image gallery & live related products, cart with MOQ/stock enforcement and demo-item blocking, delivery address management, COD checkout with multi-farmer order splitting, live order tracking timeline, and cancellation of `PENDING` orders with atomic stock restoration. |
| **Business Buyer** | Dedicated login (`/login/business`), business profile (type, district, optional GSTIN, verification status), shared buyer address & checkout/order access, create/view/cancel **Bulk RFQs**, compare farmer quotations side by side, reject quotations, and accept quotations—atomically creating a business order and deducting stock when linked to an active product owned by the quoting farmer. |
| **Admin** | Role-protected backend endpoint (`GET /api/dashboards/admin`) and dashboard view (`/dashboard/admin`) displaying live metrics (`totalUsers`, `pendingFarmers`, `totalProducts`, `totalCategories`) and recent accounts. *No public Admin portal or Admin navigation link is exposed anywhere in the UI.* |

---

## Key Workflows

### Farmer Product Management & Marketplace
- Farmers manage listings through `/api/products/mine`, `POST /api/products`, `PATCH /api/products/:id`, `PATCH /api/products/:id/status`, and soft-archive `DELETE /api/products/:id`.
- Business rules enforce `availableQuantityKg > 0` and `minimumOrderQuantityKg <= availableQuantityKg` for `ACTIVE` products, prevent reactivating `ARCHIVED` listings directly, and hide products in inactive categories from public marketplace queries.
- Categories supported: **Rice**, **Jowar**, **Wheat**, **Maize**, **Pulses**, **Groundnuts**, **Vegetables**, and **Fruits** — all with local WebP photography.

### Cart, Checkout & Order Management
- Cart persists locally in browser storage, deduplicates items, enforces MOQ/stock limits, and blocks fallback demo products from entering live checkout.
- Both `CUSTOMER` and `BUSINESS` users can manage saved delivery addresses (`/api/addresses`), place COD orders (`/api/orders`), view their own orders (`/api/orders/mine`), and cancel `PENDING` orders (`/api/orders/:id/cancel`).
- Multi-farmer carts automatically split into per-farmer orders sharing a `checkoutGroupId`.
- Order totals and stock deductions run inside Prisma interactive transactions using `Prisma.Decimal` and conditional atomic `updateMany` guards.

### Business RFQ, Quotations & Wholesale Orders
- Businesses create and manage `OPEN` / `QUOTED` / `ACCEPTED` / `CLOSED` / `CANCELLED` RFQs (`/api/rfqs`).
- Farmers browse eligible open RFQs (`/api/rfqs/open`), submit at most one quotation per RFQ (`@@unique([rfqId, farmerId])`, `/api/rfqs/:id/quotations`), and track their offers (`/api/quotations/mine`).
- Accepting a quotation with a valid `addressId` and linked active product from the quoting farmer executes a single atomic transaction:
  1. Verifies RFQ, address, and product/farmer ownership.
  2. Transitions `BulkRfq` to `ACCEPTED`, winning `RfqQuotation` to `ACCEPTED`, and competing `SUBMITTED` quotes to `REJECTED`.
  3. Conditionally decrements product stock (marking `OUT_OF_STOCK` at `0`).
  4. Creates the business `Order` (`status: ACCEPTED`, `paymentMethod: COD`, `paymentStatus: PENDING`) referencing the RFQ and quotation IDs.
- Generic (unlinked) RFQs without a linked product from the quoting farmer mark the quotation `ACCEPTED` without fabricating products or deducting inventory.

---

## Authentication & Security

- **Password hashing:** `bcryptjs` (12 salt rounds).
- **Tokens & cookies:** Short-lived JWT access tokens (`HS256`, stored strictly in JS memory) paired with rotating SHA-256 hashed refresh tokens in `HttpOnly` cookies (`Secure; SameSite=None; Partitioned; Path=/api/auth` under HTTPS/production).
- **Atomic refresh rotation & replay protection:** Concurrent refreshes use conditional `updateMany({ where: { id, userId, revokedAt: null } })`; replaying a revoked token revokes that user's active refresh tokens without affecting other users.
- **Role-based access control (RBAC):** Server-side `requireAuth` and `requireRole` middleware enforce access on every protected endpoint; ownership (`userId`, `farmerId`, `businessId`) is always derived from the authenticated session.
- **Hardening:** Explicit `CORS_ORIGINS` allowlist (no wildcard production origins, `403` on rejected origins), CSRF `Origin` validation (no arbitrary `X-Forwarded-Host` trust), Helmet (`frameguard: DENY` + CSP), `express-rate-limit` on `/api` and auth routes (including `/logout`), strict Zod validation, `1mb` body limits, safe `400`/`404`/`409`/`503` error mapping without stack traces, and non-enumerating auth errors.
- **Frontend safety:** Single-flight Axios refresh interceptor prevents refresh stampedes; universal `/login` and dedicated `/login/farmer`, `/login/customer`, `/login/business` portals enforce role matching and preserve safe `/checkout` return redirects for both `CUSTOMER` and `BUSINESS` users.

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React
- **Backend:** Node.js 22, Express 4, TypeScript
- **Database & ORM:** MySQL 8, Prisma ORM `6.19.3` (exact `DECIMAL` columns for money & kg quantities)
- **Validation & Security:** Zod, `bcryptjs`, `jsonwebtoken`, Helmet, CORS, `cookie-parser`, `express-rate-limit`
- **Testing:** Vitest + Supertest (plus Postman collection in `server/postman/`)

---

## Internationalization, Theme & Performance

- **English & Telugu (`తెలుగు`):** Toggleable via the navbar/mobile menu across Home, Marketplace, Product Detail, For Farmers, For Businesses, About, Footer, Category cards, Farmer cards, and RFQ/Quotation status badges. Loads `Noto Sans Telugu` non-blocking via Google Fonts (`display=swap`) alongside `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono`.
- **Responsive UI & Themes:** Dark and light themes persisted in `localStorage`, mobile hamburger navigation, collapsible marketplace filters, responsive tables/cards, and keyboard focus trapping (`useFocusTrap`) on dialogs and modals.
- **Route-level code splitting:** All secondary pages and all four dashboards are lazy-loaded via `React.lazy()` + `Suspense`. Current initial JS chunk: **`463.52 kB`** (gzip **`139.41 kB`**), with **0 Vite chunk warnings**.
- **Image optimization:** All 8 local category/editorial/product JPGs were converted to WebP (`6,716.7 KB` → **`1,024.6 KB`**, **−84.7%**) while preserving the original `.jpg` files.

---

## Architecture

```mermaid
flowchart LR
    User["Browser (Customer / Farmer / Business)"]

    subgraph FE["Frontend — React + Vite + Tailwind"]
        UI["Lazy-Loaded Pages & Dashboards"]
        API["Axios Client (In-Memory JWT + Refresh Queue)"]
        UI --> API
    end

    subgraph BE["Backend — Express + TypeScript (Node 22)"]
        MW["Helmet · CORS · Rate Limit · Zod · RBAC"]
        Routes["/api/auth · /categories · /products\n/addresses · /orders · /rfqs · /quotations · /dashboards"]
        Services["Transactional Services\n(Auth · Product · Order · RFQ · Address)"]
        MW --> Routes --> Services
    end

    subgraph DB["Database — MySQL 8 (Prisma 6.19.3)"]
        Tables["Users & Profiles · Addresses · RefreshTokens\nCategories · Products & Images\nOrders & OrderItems · BulkRfqs & RfqQuotations"]
    end

    User --> UI
    API -- "HTTPS + Bearer JWT\n+ HttpOnly Refresh Cookie" --> MW
    Services --> Tables
```

---

## Database Schema & Migrations

Prisma schema: [`server/prisma/schema.prisma`](server/prisma/schema.prisma) (MySQL, **13 models**, **8 enums**).

**Models:** `User`, `FarmerProfile`, `CustomerProfile`, `BusinessProfile`, `Address`, `Category`, `Product`, `ProductImage`, `RefreshToken`, `Order`, `OrderItem`, `BulkRfq`, `RfqQuotation`.

**Enums:** `UserRole`, `VerificationStatus`, `ProductStatus`, `OrderStatus`, `PaymentMethod`, `PaymentStatus`, `RfqStatus`, `QuotationStatus`.

**Applied additive migrations (`server/prisma/migrations/`):**
1. `20261205000000_init_directfarm`
2. `20261224073640_add_order_management`
3. `20261226163127_add_business_rfq_quotation`

---

## Project Structure

```text
DirectFarm/
├── src/
│   ├── assets/                 # WebP + preserved JPG images & media.ts manifest
│   ├── components/
│   │   ├── auth/               # RoleLoginForm
│   │   ├── business/           # BusinessRfqsSection
│   │   ├── farmer/             # ProductFormModal, DeleteProductDialog, FarmerOrdersSection, FarmerRfqsSection
│   │   ├── orders/             # OrderStatusBadge, OrderStatusTimeline, OrderActionDialog
│   │   ├── rfq/                # RfqStatusBadge, QuotationStatusBadge
│   │   └── ...                 # Navbar, Footer, ProductCard, CategoryCard, FarmerCard, SafeImage, ProtectedRoute
│   ├── context/                # AuthContext, CartContext, LanguageContext, ThemeContext
│   ├── data/                   # translations.ts (EN/TE), categories.ts, fallback sample data
│   ├── hooks/                  # useProductFilters, useFocusTrap
│   ├── layouts/                # MainLayout, DashboardLayout
│   ├── pages/                  # Landing, Marketplace, ProductDetail, Cart, Checkout, About, Auth, Dashboards
│   ├── services/api.ts         # Centralized Axios API client & DTO mappers
│   ├── types/                  # Shared frontend/API TypeScript types
│   └── utils/format.ts         # Shared INR, date, and kg quantity formatters
├── server/
│   ├── prisma/                 # schema.prisma, migrations/, seed.ts
│   ├── src/
│   │   ├── config/             # env.ts, prisma.ts
│   │   ├── controllers/        # auth, address, category, product, order, rfq, dashboard
│   │   ├── middleware/         # auth/RBAC, validate, error, rateLimit, requestLogger, spaStatic
│   │   ├── routes/             # auth, address, category, product, order, rfq, quotation, dashboard
│   │   ├── services/           # auth, address, category, product, order, rfq
│   │   ├── utils/              # apiResponse, cookies, decimal, jwt, password
│   │   ├── validators/         # Zod schemas
│   │   ├── app.ts              # Express app factory
│   │   └── server.ts           # Compiled production & standalone server entry
│   ├── tests/                  # api.test.ts, spaStatic.test.ts, crossOriginAuth.test.ts
│   └── tsconfig.json           # Strict backend compilation -> server/dist/
├── docs/API.md                 # REST API reference
├── render.yaml                 # Render backend Web Service blueprint
├── vercel.json                 # Vercel frontend SPA & headers config
├── STAGING_DEPLOYMENT.md       # Staging deployment runbook
└── server.ts                   # Unified local dev server (Express + Vite middleware)
```

---

## Local Development Setup

### 1. Prerequisites
- **Node.js 22+** and **npm 10+**
- **MySQL 8+**

### 2. Create the Local Database
```sql
CREATE DATABASE directfarm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 3. Configure Environment Files
```bash
cp server/.env.example server/.env
cp .env.example .env
```
Fill in your local MySQL `DATABASE_URL` and generate two **distinct** strong random secrets (`>= 32` characters) for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

### 4. Install Dependencies, Generate Prisma Client & Apply Migrations
```bash
npm install
npm run prisma:generate
npm run prisma:deploy
```

### 5. Seed Development Data (Local Dev Only)
```bash
npm run prisma:seed
```
> Never run `prisma:seed`, `prisma:migrate`, or `prisma migrate reset` against staging or production databases.

### 6. Start the App
**Option A — Unified dev server (Express + Vite on port `3000`):**
```bash
npm run dev
```

**Option B — Compiled production build locally:**
```bash
npm run build:all
npm start
```

**Option C — Split API-only backend:**
```bash
npm run server:dev     # Development watch mode
npm run server:start   # Compiled API-only (SERVE_FRONTEND=false)
```

---

## Environment Variables

See [`.env.example`](.env.example) and [`server/.env.example`](server/.env.example) for full templates.

| Variable | Scope | Notes |
|---|---|---|
| `NODE_ENV` | Backend | `development`, `production`, or `test`. |
| `PORT` | Backend | Validated integer (`1..65535`). |
| `SERVE_FRONTEND` | Backend | Set to `false` for split API-only deployments (Render). |
| `DATABASE_URL` | Backend | Required in production; MySQL connection string. |
| `JWT_SECRET` | Backend | Required in production (`>= 32` chars, distinct). |
| `JWT_REFRESH_SECRET` | Backend | Required in production (`>= 32` chars, distinct). |
| `JWT_ACCESS_EXPIRES_IN` | Backend | Optional (default `15m`). |
| `JWT_REFRESH_EXPIRES_IN` | Backend | Optional (default `7d`). |
| `CORS_ORIGINS` | Backend | Comma-separated exact origin allowlist (no wildcards). |
| `CLIENT_URL` / `APP_URL` | Backend | Exact origin URLs added to `ALLOWED_ORIGINS`. |
| `VITE_API_BASE_URL` | Frontend | Public build-time API URL (default `/api`). Never put secrets in `VITE_*`. |
| `SEED_DEFAULT_PASSWORD` | Dev Only | Used solely by `server/prisma/seed.ts`. |

---

## Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start unified Express + Vite dev server (`tsx server.ts`). |
| `npm run server:dev` | Start backend API in watch mode (`tsx watch server/src/server.ts`). |
| `npm run lint` | Run frontend TypeScript check (`tsc --noEmit`). |
| `npm run build` | Build frontend production bundle into `dist/`. |
| `npm run server:build` | Compile backend TypeScript (`strict: true`) into `server/dist/`. |
| `npm run build:all` | Run both `build` and `server:build`. |
| `npm start` | Start compiled unified server (`NODE_ENV=production node server/dist/server.js`). |
| `npm run server:start` | Start compiled API-only server (`SERVE_FRONTEND=false`). |
| `npm test` | Run Vitest + Supertest automated suite (`server/vitest.config.ts`). |
| `npm run prisma:generate` | Generate Prisma Client. |
| `npm run prisma:deploy` | Apply existing migrations safely (`prisma migrate deploy`). |
| `npm run prisma:migrate` | Create/apply local dev migration (`prisma migrate dev`). |
| `npm run prisma:seed` | Seed local development database (dev only). |
| `npm run clean` | Remove `dist/` and `server/dist/` (cross-platform). |

---

## Automated Test Results

Latest actual run (`npm test` via `vitest run --config server/vitest.config.ts`):

- **Test Files:** `3 passed (3)`
- **Tests:** **`80 passed (80)`**
- **Duration:** `11.26s`

| Test Suite | Tests | Scope |
|---|---:|---|
| `server/tests/api.test.ts` | **71/71** | Auth, RBAC, categories, products, farmer CRUD/stock/MOQ/archive rules, addresses, multi-farmer orders, atomic stock concurrency, Business RFQs, farmer quotations, atomic quotation-to-order conversion & rollback, Stage 1 security hardening, Stage 2 data integrity, Stage 3 Zod validation. |
| `server/tests/spaStatic.test.ts` | **5/5** | Production static serving, SPA fallback (`/`, `/about`, `/business`), `/api` JSON `404` precedence, `404` for missing static assets, and `enabled`/`dist_missing` guards. |
| `server/tests/crossOriginAuth.test.ts` | **4/4** | Credentialed CORS preflight allow/reject, HTTPS `HttpOnly; Secure; SameSite=None; Partitioned` refresh cookie flags, CSRF origin rejection on refresh/logout, and no wildcard origins. |

> **Note:** Automated Vitest tests run against the `inMemoryPrisma` test double, **not** against a live MySQL instance. Local live MySQL schema/migration status (`3 migrations — up to date`) and read-only compiled `/api/health` (`200 OK`) were verified separately.

---

## Planned Staging Deployment (Vercel + Render + TiDB Cloud)

Configuration files are ready in the repository (`vercel.json`, `render.yaml`, `STAGING_DEPLOYMENT.md`). **Staging has not yet been deployed to live cloud services.**

- **Frontend — Vercel:** React + Vite SPA (`npm run build` → `dist/`), configured with SPA rewrites, security headers, and `VITE_API_BASE_URL` pointing to the Render backend API.
- **Backend — Render Web Service:** Node.js 22 API-only service (`npm ci && npm run prisma:generate && npm run server:build` → `npm run server:start` with `SERVE_FRONTEND=false` and health check `/api/health`).
- **Database — TiDB Cloud (Managed MySQL-Compatible Staging DB):** Separate isolated staging database using TLS connection parameters and `npm run prisma:deploy`.
- **Cross-origin auth:** Exact `CORS_ORIGINS` allowlist with `credentials: true` and `HttpOnly; Secure; SameSite=None; Partitioned` refresh cookies over HTTPS.

---

## Known Limitations & Future Improvements

- **Online payments & logistics:** Cash on Delivery (COD) is the only supported payment method; payment gateways, escrow, refunds, invoices, and courier tracking are not yet implemented.
- **Admin approval workflows:** `PENDING` / `VERIFIED` / `REJECTED` statuses are stored and displayed, but admin approval/rejection endpoints and category management UI are not yet implemented.
- **RFQ/quotation lifecycle extensions:** RFQ editing (`PATCH /api/rfqs/:id`), quotation withdrawal (`WITHDRAWN` enum exists in schema), and automatic order creation for generic (unlinked) RFQs are not yet implemented.
- **Password recovery & image uploads:** Forgot-password OTP/email recovery and direct image file uploads are not yet implemented.
- **Partial Telugu translations on secondary dashboards:** Public pages, footer, categories, farmer cards, and RFQ badges support EN/TE; older dashboard tabs, Cart, Checkout, and Auth forms still contain English text.
- **Live cloud staging E2E:** Authenticated Customer, Farmer, and Business mutation workflows still need to be executed in a real browser against an isolated staging database once Vercel, Render, and TiDB Cloud are provisioned.

---

## Additional Documentation

- [REST API Reference (`docs/API.md`)](docs/API.md)
- [Staging Deployment Runbook (`STAGING_DEPLOYMENT.md`)](STAGING_DEPLOYMENT.md)
