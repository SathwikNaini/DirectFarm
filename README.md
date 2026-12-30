# DirectFarm — Full-Stack Agricultural Marketplace (Phase 1 + Phase 2)

**Tagline:** *From Farmers to Customers. Fair Prices. Direct Connections.*

DirectFarm connects farmers across **Telangana, India** (launching in Nizamabad, Karimnagar, Warangal, Khammam, Nalgonda, Medak, Ranga Reddy, and Adilabad, with nationwide expansion planned) directly with households, retailers, restaurants, and wholesalers—eliminating unnecessary middlemen.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, React Router DOM, Axios, Lucide React
- **Backend**: Node.js, Express.js, TypeScript
- **Database & ORM**: MySQL + Prisma ORM v6 (exact `DECIMAL` columns for currency & kg quantities)
- **Security**: `bcryptjs` password hashing, JWT access + rotated SHA-256 `RefreshToken` (`HttpOnly` cookie), Zod validation, Helmet, CORS allowlist, `express-rate-limit`, server-side RBAC
- **Testing**: Vitest + Supertest + Postman collection

---

## Project Architecture

Adapted cleanly to support both unified AI Studio deployment (port `3000`) and standalone local frontend/backend development while maintaining strict frontend/backend separation:

```text
directfarm/
├── src/                        # Frontend React + TypeScript application
│   ├── assets/                 # Generated agricultural photography & manifest
│   ├── components/             # Navbar, Footer, ProductCard, FilterSidebar, ProtectedRoute, etc.
│   ├── context/                # AuthContext, CartContext, ThemeContext, LanguageContext
│   ├── data/                   # Fallback Phase 1 datasets & bilingual translations
│   ├── hooks/                  # useProductFilters
│   ├── layouts/                # MainLayout, DashboardLayout
│   ├── pages/                  # Landing, Marketplace, ProductDetail, Auth, Cart, Dashboards
│   ├── services/api.ts         # Centralized Axios client with refresh interceptor
│   └── types/                  # Strict domain & Phase 2 API types
├── server/                     # Express + Prisma + MySQL backend
│   ├── prisma/
│   │   ├── schema.prisma       # 9 MySQL models (User, Profiles, Address, Category, Product, Images, RefreshToken)
│   │   ├── migrations/         # Prisma MySQL migration SQL + migration_lock.toml
│   │   └── seed.ts             # Idempotent Telangana development seed script
│   ├── src/
│   │   ├── config/             # env.ts, prisma.ts
│   │   ├── controllers/        # auth, category, product, dashboard
│   │   ├── middleware/         # auth/RBAC, validate (Zod), error, rateLimit, requestLogger
│   │   ├── routes/             # auth, category, product, dashboard, index
│   │   ├── services/           # auth, category, product
│   │   ├── utils/              # apiResponse, cookies, decimal, jwt, password
│   │   ├── validators/         # auth.validator, product.validator
│   │   ├── app.ts              # Express middleware & API router factory
│   │   └── server.ts           # Standalone backend server (PORT=5000)
│   ├── tests/                  # Vitest + Supertest automated API suite
│   ├── postman/                # DirectFarm_Phase2.postman_collection.json
│   ├── .env.example
│   └── package.json
├── client/.env.example         # Frontend VITE_API_BASE_URL template
├── docs/API.md                 # Full REST API documentation
└── server.ts                   # Root full-stack Express + Vite server (port 3000)
```

---

## MySQL Database & Local Setup Instructions

### 1. Install MySQL & Create the `directfarm` Database

Install MySQL 8+ for your OS (macOS via `brew install mysql`, Ubuntu via `sudo apt install mysql-server`, or Windows via MySQL Installer), start the service, and create the database:

```sql
CREATE DATABASE directfarm
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### 2. Configure Environment Files

Copy the templates and fill in your local MySQL credentials and strong random JWT secrets:

```bash
cp server/.env.example server/.env
cp .env.example .env
```

In `server/.env`:
```env
PORT=5000
DATABASE_URL="mysql://YOUR_MYSQL_USER:YOUR_MYSQL_PASSWORD@localhost:3306/directfarm"
JWT_SECRET="generate_a_strong_32_byte_random_hex_secret"
JWT_REFRESH_SECRET="generate_a_second_32_byte_random_hex_secret"
CLIENT_URL="http://localhost:5173"
SEED_DEFAULT_PASSWORD="YourLocalDevSeedPassword123!"
```

> Never commit `.env` files and never place `DATABASE_URL` or JWT secrets in `VITE_*` variables.

### 3. Install Dependencies, Generate Prisma Client & Run Migrations

```bash
npm install
npm run prisma:generate
npm run prisma:deploy   # Production / existing migrations
# Or for local schema development:
# npm run prisma:migrate
```

### 4. Seed Development Telangana Data

```bash
npm run prisma:seed
```

This creates development-only categories (Rice, Jowar, Wheat, Maize, Pulses, Groundnuts, Vegetables, Fruits), clearly labeled `(Dev Seed)` Farmer/Customer/Business/Admin accounts, and 10 Telangana sample products.

### 5. Start the Application

**Option A — Unified Full-Stack Server (Port 3000, API at `/api`):**
```bash
npm run dev
```

**Option B — Split Backend (Port 5000) + Frontend:**
```bash
# Terminal 1: Backend API on http://localhost:5000/api
npm run server:dev

# Terminal 2: Frontend with VITE_API_BASE_URL=http://localhost:5000/api
npx vite --port 5173
```

---

## Automated & Manual API Testing

Run the 15-case Vitest + Supertest suite (covers DB health, Farmer/Customer/Business registration, duplicate rejection, login, invalid password, JWT + refresh rotation + logout, unauthorized access, RBAC 403/200, categories, search, slug detail, pagination, and Zod validation):

```bash
npm test
```

Import `server/postman/DirectFarm_Phase2.postman_collection.json` into Postman to run requests directly against your local MySQL-backed server. See [`docs/API.md`](docs/API.md) for endpoint schemas.

---

## Completed vs. Pending Features

### Completed (Phase 1 + Phase 2)
- Full responsive DirectFarm React + TypeScript storefront, Light/Dark theme, English/Telugu switcher, and demo cart.
- Complete MySQL Prisma schema (9 models, exact `DECIMAL` pricing & kg quantities, kg-to-quintal conversion), initial SQL migration, and idempotent Telangana development seed script.
- Real Express backend with `bcrypt` hashing, JWT access tokens (kept in memory on frontend), rotated `HttpOnly` refresh cookies, Zod validation, Helmet, CORS allowlist, rate limiting, and centralized error handling.
- Real transactional registration for `FARMER`, `CUSTOMER`, and `BUSINESS`, real login/logout/refresh/me, frontend `AuthContext`, `ProtectedRoute`, role-based dashboard redirection, and server-side RBAC enforcement.
- Live Category and Product read APIs (`GET /api/categories`, `GET /api/products`, `GET /api/products/search`, `GET /api/products/category/:slug`, `GET /api/products/:slug`) connected to the frontend Marketplace and Product Details pages.

### Pending (Phase 3+)
- Farmer product CRUD endpoints (create/edit/delete harvest listings and image upload storage).
- Transactional Order creation, stock reservation, cart persistence in MySQL, and real payment gateway / COD verification.
- Wholesale RFQ persistence and negotiation workflow.
- Admin verification actions (`APPROVE`/`REJECT` farmers and businesses).
- Email/SMS OTP verification using a configured delivery provider.
