# DirectFarm Phase 2 REST API Documentation

Base URLs:
- Standalone backend: `http://localhost:5000/api`
- Unified dev/production server: `/api`

## Standard Response Format

Success:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Meaningful error message",
  "errors": {
    "field": ["Validation message"]
  }
}
```

---

## Health

### `GET /api/health`
Verifies Express service availability and MySQL database connectivity (`SELECT 1`).

---

## Authentication (`/api/auth`)

Access tokens are short-lived JWTs (`15m`) passed via `Authorization: Bearer <token>`. Refresh tokens (`7d`) are issued as `HttpOnly` cookies (`df_refresh_token`), stored as SHA-256 hashes in the `refresh_tokens` MySQL table, rotated on every refresh, and revoked on logout.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register `FARMER`, `CUSTOMER`, or `BUSINESS` and create role profile in a single Prisma transaction. |
| `POST` | `/api/auth/login` | Public | Verify bcrypt password, return access token, user profile (no `passwordHash`), role `redirectPath`, and `HttpOnly` refresh cookie. |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user and profile from MySQL. |
| `POST` | `/api/auth/refresh` | HttpOnly Cookie | Verify & rotate refresh token; returns fresh access token and user. |
| `POST` | `/api/auth/logout` | Optional Cookie | Revoke active refresh token in MySQL and clear `HttpOnly` cookie. |

> **Note**: Email OTP and SMS OTP verification are not enabled until a real delivery provider is integrated in a later phase.

---

## Categories & Products

| Method | Endpoint | Query / Params | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/categories` | — | Lists all active categories (`Rice`, `Jowar`, `Wheat`, `Maize`, `Pulses`, `Groundnuts`, `Vegetables`, `Fruits`) with product counts. |
| `GET` | `/api/products` | `q`, `category`, `district`, `state`, `minPrice`, `maxPrice`, `sort` (`newest` \| `price-asc` \| `price-desc`), `page`, `limit` (1–50) | Paginated catalog using exact Decimal pricing (`pricePerKg`) and kg-to-quintal display (`1 quintal = 100 kg`). |
| `GET` | `/api/products/search` | `q` (required) + filters above | Dedicated full-text search across crop name, variety, description, village, district, and category. |
| `GET` | `/api/products/category/:slug` | `:slug` + filters above | Lists active products belonging to a category slug (`404` if category does not exist). |
| `GET` | `/api/products/:slug` | `:slug` | Full product detail with verified farmer profile, images, and quintal conversion (`404` if not found). |

---

## Role-Protected Dashboard APIs (`/api/dashboards`)

Every endpoint enforces both `requireAuth` (JWT verification) and `requireRole(...)` (RBAC, returning `403` for mismatched roles):

- `GET /api/dashboards/farmer` (`FARMER` only) — Farmer profile & owned MySQL product listings.
- `GET /api/dashboards/customer` (`CUSTOMER` only) — Customer profile & saved addresses.
- `GET /api/dashboards/business` (`BUSINESS` only) — Business buyer profile & verification status.
- `GET /api/dashboards/admin` (`ADMIN` only) — Live MySQL counts (`users`, `pendingFarmers`, `products`, `categories`) and recent user directory.
