# DirectFarm — Split Staging Deployment Runbook (Vercel + Render + Managed MySQL)

This guide configures an **isolated staging environment** without touching your local development `directfarm` database.

---

## 1. Managed MySQL Staging Database

1. Provision a **separate** MySQL 8 staging database (do **not** reuse local `directfarm`).
2. Require TLS where supported (e.g., `?sslaccept=strict` or provider CA parameters in `DATABASE_URL`).
3. Verify the target host and database name belong to **staging** before running migrations.
4. Apply migrations safely:
   ```bash
   npx prisma validate --schema=server/prisma/schema.prisma
   npx prisma generate --schema=server/prisma/schema.prisma
   DATABASE_URL="<STAGING_MYSQL_URL>" npm run prisma:deploy
   ```
5. **Never** run `prisma migrate dev`, `prisma migrate reset`, or `seed.ts` against staging or production.

---

## 2. Backend — Render Web Service

Defined in [`render.yaml`](./render.yaml):

- **Runtime:** Node.js `22`
- **Build Command:** `npm ci && npm run prisma:generate && npm run server:build`
- **Start Command:** `npm run server:start` *(API-only; `SERVE_FRONTEND=false`, does not require `dist/`)*
- **Health Check Path:** `/api/health` (`200` when MySQL connected, `503` when degraded)

### Required Render Environment Variables

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `SERVE_FRONTEND` | `false` |
| `PORT` | Provided automatically by Render |
| `DATABASE_URL` | Managed MySQL staging URL (with TLS) |
| `JWT_SECRET` | Random secret, **≥32 chars**, distinct from `JWT_REFRESH_SECRET` |
| `JWT_REFRESH_SECRET` | Random secret, **≥32 chars**, distinct from `JWT_SECRET` |
| `JWT_ACCESS_EXPIRES_IN` | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `CORS_ORIGINS` | Exact Vercel staging origin, e.g. `https://directfarm-staging.vercel.app` *(comma-separated, no trailing slash, no wildcards)* |
| `CLIENT_URL` | Exact Vercel staging origin |
| `APP_URL` | Exact Render backend origin, e.g. `https://directfarm-api-staging.onrender.com` |

---

## 3. Frontend — Vercel

Defined in [`vercel.json`](./vercel.json):

- **Root Directory:** repository root
- **Framework:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Fallback:** Rewrites non-asset routes to `/index.html` so direct refreshes work.

### Vercel Environment Variables

| Scope | Variable | Value |
|---|---|---|
| **Preview / Staging** | `VITE_API_BASE_URL` | `https://<render-staging-service>.onrender.com/api` |
| **Production (later)** | `VITE_API_BASE_URL` | `https://<render-prod-service>.onrender.com/api` |

> **Security:** Never prefix secrets (`JWT_*`, `DATABASE_URL`) with `VITE_`. Never use `localhost` as a production/staging API URL.

---

## 4. Cross-Origin Authentication & Custom Domain Note

- Because Vercel and Render use different domains, the backend issues refresh cookies with:
  `HttpOnly; Secure; SameSite=None; Partitioned; Path=/api/auth`
- Both services **must** run over HTTPS.
- `CORS_ORIGINS` enforces exact origin matching with `credentials: true` and no wildcard origins.
- CSRF validation checks `Origin` against `env.ALLOWED_ORIGINS` on refresh and logout.
- **Future custom domain simplification:** Hosting `app.directfarm.in` and `api.directfarm.in` under the same registrable domain allows switching cookies to same-site (`SameSite=Lax`) and simplifies cross-browser cookie policies.

---

## 5. Staging E2E Verification Checklist (Use Dedicated Staging Accounts Only)

- **Customer:** Register/login → browse marketplace → search/filter → add to cart → checkout → verify order created & stock deducted.
- **Farmer:** Login → view open RFQs → submit quotation → check My Quotations → verify ownership restrictions.
- **Business:** Login → create Bulk RFQ → view farmer quotations → accept linked-product quotation with address → verify business order created, competing quote rejected, and stock deducted.
- **Security:** Cross-user RFQ/quote/order access blocked (`403`/`404`), duplicate acceptance blocked (`409`), negative stock prevented, failed transactions rolled back, Customer/Farmer blocked from Admin endpoints, refresh cookie issued/rotated/cleared on logout.
