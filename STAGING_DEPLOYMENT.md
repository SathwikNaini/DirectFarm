# DirectFarm — Split Staging Deployment Runbook (Vercel + Render + Managed MySQL)

This guide configures an **isolated staging environment** without touching your local development `directfarm` database.

---

## 1. Managed MySQL Staging Database (TiDB Cloud)

1. Provision a **separate** TiDB Cloud Serverless / Starter (or Dedicated) MySQL-compatible staging database named `directfarm_staging` (do **not** reuse local `directfarm`).
2. **TiDB Cloud connection string syntax (Prisma 6.19.3):**
   - Port: `4000`
   - Username format: `<cluster-prefix>.<user>` (e.g. `2abcde123456.root`)
   - Database name: `directfarm_staging`
   - **TiDB Cloud Serverless / Starter (public CA trust):**
     ```text
     mysql://<CLUSTER_PREFIX>.<USERNAME>:<PASSWORD>@<HOST>:4000/directfarm_staging?sslaccept=strict
     ```
   - **TiDB Cloud Dedicated / custom downloaded CA certificate:**
     ```text
     mysql://<CLUSTER_PREFIX>.<USERNAME>:<PASSWORD>@<HOST>:4000/directfarm_staging?sslaccept=strict&sslcert=/absolute/path/to/ca.pem
     ```
3. **Important TLS verification note:**
   - `sslaccept=strict` instructs Prisma's MySQL driver to require TLS and verify the server certificate against the **OS/system root CA trust store**. It does **not** automatically load a separately downloaded CA file.
   - If your TiDB cluster requires a downloaded CA certificate (not trusted by the container's default CA bundle, such as TiDB Cloud Dedicated), you **must** mount/provide that `.pem` file on the runtime host (e.g. Render Secret File) and explicitly pass `&sslcert=/etc/secrets/ca.pem` (or your absolute CA path) in `DATABASE_URL`.
   - On Render's standard Linux Node 22 runtime, verify TLS connectivity during staging setup without disabling strict verification (never use `sslaccept=accept_invalid_certs` in staging/production).
   - Never commit passwords, connection strings, or private keys to Git.
4. Verify the target host and database name belong to `directfarm_staging` before running migrations.
5. Apply migrations safely (staging only):
   ```bash
   npx prisma validate --schema=server/prisma/schema.prisma
   npx prisma generate --schema=server/prisma/schema.prisma
   DATABASE_URL="<STAGING_TIDB_MYSQL_URL>" npm run prisma:deploy
   ```
6. **Never** run `prisma migrate dev`, `prisma migrate reset`, or `seed.ts` against staging or production.

---

## 2. Backend — Render Web Service

Defined in [`render.yaml`](./render.yaml):

- **Service Name:** `directfarm-api-staging` *(do not modify unrelated Render services)*
- **Runtime:** Node.js `22`
- **Build Command:** `npm ci --include=dev && npm run prisma:generate && npm run server:build`
  *(`--include=dev` is required because `NODE_ENV=production` otherwise causes `npm ci` to skip `typescript`, `@types/express`, and `@types/node` needed by `server:build`.)*
- **Start Command:** `npm run server:start` *(API-only; `SERVE_FRONTEND=false`, does not require `dist/`)*
- **Health Check Path:** `/api/health` (`200` when MySQL connected, `503` when degraded)
- **Auto-Deploy:** `false` *(manual controlled deploys)*

### Required Render Environment Variables

| Variable | Value |
|---|---|
| `NODE_VERSION` | `22` |
| `NODE_ENV` | `production` |
| `SERVE_FRONTEND` | `false` |
| `PORT` | Provided automatically by Render |
| `DATABASE_URL` | TiDB Cloud `directfarm_staging` URL with TLS (`?sslaccept=strict`, plus `&sslcert=...` if using a custom CA file) |
| `JWT_SECRET` | Random secret, **≥32 chars**, distinct from `JWT_REFRESH_SECRET` |
| `JWT_REFRESH_SECRET` | Random secret, **≥32 chars**, distinct from `JWT_SECRET` |
| `JWT_ACCESS_EXPIRES_IN` | `15m` |
| `JWT_REFRESH_EXPIRES_IN` | `7d` |
| `CORS_ORIGINS` | Exact Vercel staging origin, e.g. `https://directfarm-staging.vercel.app` *(comma-separated, exact protocol + host, no trailing slash, no wildcards)* |
| `CLIENT_URL` | Exact Vercel staging origin (same exact origin format) |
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

> **Notes:**
> - `VITE_API_BASE_URL` **must** include the `/api` suffix (`src/services/api.ts` strips trailing slashes and appends routes such as `/auth/refresh`).
> - After deploying Vercel and obtaining its exact origin (e.g. `https://directfarm-staging.vercel.app`), set Render's `CORS_ORIGINS` and `CLIENT_URL` to that exact origin (no trailing slash, no wildcards) and redeploy Render.
> - **Security:** Never prefix secrets (`JWT_*`, `DATABASE_URL`) with `VITE_`. Never use `localhost` as a production/staging API URL.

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
