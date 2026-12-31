# BUILDPLUS — Security Audit & Remediation Report

**Audit Date:** 2026-12-29  
**Scope:** Full-stack codebase (`backend/`, `frontend/`, root docs/configs)  
**Deployment Status:** Local fixes verified only — **NOT** pushed to GitHub or deployed automatically.

---

## 1. Vulnerabilities Discovered & Fixed

| # | Severity | Issue | Location | Fix Applied |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Critical** | Hardcoded MongoDB Atlas URI containing embedded credentials | `backend/src/config/db.js` | Removed hardcoded URI. Production now requires `process.env.MONGODB_URI`; development safely falls back to local in-memory MongoDB. |
| 2 | **Critical** | Hardcoded admin passkeys (`CG_ADMIN_2026`, `buildplus_secret_admin`, `admin123`) | `backend/src/controllers/authController.js` | Removed all hardcoded keys. `adminLogin` now requires `process.env.ADMIN_SECRET_KEY` (returns HTTP `503` if unset) and compares using `crypto.timingSafeEqual`. |
| 3 | **Critical** | Hardcoded fallback JWT signing secret across auth & middleware | `backend/src/middleware/authMiddleware.js`, `backend/src/controllers/authController.js` | Replaced with centralized `getJwtSecret()`. Production fails fast if `JWT_SECRET` (<16 chars) is missing; dev uses an ephemeral random CSPRNG secret per session. |
| 4 | **Critical** | Unauthenticated IDOR on `PATCH /api/orders/:id` (`adjustOrder`) | `backend/src/routes/orderRoutes.js`, `backend/src/controllers/orderController.js` | Added `requireAnyAuth` middleware and strict ownership enforcement: only `SUPER_ADMIN`, the order's owning Supplier (`ownerId`), or the owning Buyer (`buyerUserId`) may modify an order. |
| 5 | **High** | Publicly displayed & prefilled demo supplier credentials | `frontend/src/components/SupplierAuthModal.jsx`, `README.md`, `DEPLOY_RENDER.md` | Removed demo credential box, cleared prefilled login inputs, and replaced demo password tables in docs. |
| 6 | **High** | Hardcoded weak shared password (`password123`) in seed data & auto-seeding in production | `backend/src/utils/seedData.js`, `backend/src/server.js` | Seed passwords now use `SEED_DEFAULT_PASSWORD` or random CSPRNG bytes. Auto-seeding is disabled in production unless `ENABLE_SEED=true`. |
| 7 | **High** | Weak registration fallback (`password \|\| 'password123'`) & predictable WhatsApp auto-account password | `backend/src/controllers/authController.js` | `registerUser` now enforces a minimum 8-character password (HTTP `400`). `whatsappLogin` assigns a random 24-byte CSPRNG password. |
| 8 | **High** | Regex injection (ReDoS) on vendor search & buyer order phone lookup | `backend/src/controllers/vendorController.js`, `backend/src/controllers/orderController.js` | Added regex metacharacter escaping (`escapeRegex`) and search length capping (80 chars). |
| 9 | **High** | Missing explicit field projection on public vendor queries | `backend/src/controllers/vendorController.js` | Explicitly excluded `{ password: 0, __v: 0 }` in `Owner.find(...)`. |
| 10 | **High** | Permissive CORS (`origin: true` with `credentials: true`) & verbose 500 error leaks | `backend/src/server.js` | Replaced with explicit allowlist (`buildplus.shop`, `www.buildplus.shop`, `localhost`, `*.onrender.com`, `ALLOWED_ORIGINS`), disabled `x-powered-by`, and masked 500 details in production. |
| 11 | **Medium** | Missing dedicated rate limiter on order creation | `backend/src/middleware/rateLimiter.js`, `backend/src/routes/orderRoutes.js` | Added `orderLimiter` (30 requests / 10 min per IP) on `POST /api/orders`. |
| 12 | **Medium** | Token-type confusion between `SUPER_ADMIN` and Supplier routes | `backend/src/middleware/authMiddleware.js` | `requireAuth` now rejects `SUPER_ADMIN` tokens; `requireAdmin` strictly requires `role === 'SUPER_ADMIN' && isAdmin === true`. Added `requireUser` and `requireAnyAuth`. |

---

## 2. Verification Results

- **Backend Test Suite** (`node --test tests/analytics.test.js tests/security.test.js`): **9/9 Passed, 0 Failed**
  - Verified `getJwtSecret` fails in production without `JWT_SECRET`
  - Verified `adminLogin` returns `503` when `ADMIN_SECRET_KEY` is missing, rejects all legacy hardcoded keys (`401`), and accepts the configured env key (`200` + valid JWT)
  - Verified `registerUser` rejects missing/short passwords
  - Verified `requireAuth` / `requireAdmin` role isolation
  - Verified `sanitizeInputs` strips MongoDB `$` operators and dotted keys
  - Verified Excel export formula-injection escaping (`=`, `+`, `-`, `@`) and `.xlsx` ZIP/chart structure
- **Frontend Production Build** (`npm run build` in `frontend`): **Passed (`vite build` exited with code `0`)**

---

## 3. Required External / Production Actions (Cannot Be Done Locally)

Because these require your hosting, database, or third-party accounts, complete them before or during your **January 1, 2027** launch:

1. **Rotate MongoDB Atlas Password (HIGH PRIORITY):** Because a MongoDB Atlas URI was previously committed in `backend/src/config/db.js`, rotate the database user password in **MongoDB Atlas → Database Access** and update `MONGODB_URI` in Render.
2. **Set Required Render Environment Variables:**
   - `NODE_ENV=production`
   - `MONGODB_URI=<rotated-atlas-uri>`
   - `JWT_SECRET=<random-64-char-hex>`
   - `ADMIN_SECRET_KEY=<strong-random-admin-passkey>`
   - `ALLOWED_ORIGINS=https://buildplus.shop,https://www.buildplus.shop`
3. **Replace Client-Side WhatsApp OTP Simulation:** `UserAuthModal.jsx` and `SupplierAuthModal.jsx` currently verify a client-generated 6-digit code in the browser before calling `/api/auth/whatsapp-login`. For true production security, connect a real server-side OTP provider (e.g., Meta WhatsApp Cloud API, Twilio, or MSG91) that stores a hashed OTP with expiry in MongoDB/Redis and verifies it server-side before issuing a JWT.
4. **Optional Git History Scrubbing:** Removing the hardcoded Atlas URI from the current code fixes future deploys, but the rotated Atlas password ensures old commits cannot be abused.

---

## 4. Safe Deployment Checklist (When Ready to Push)

1. Confirm all required environment variables are set in Render.
2. Commit and push locally:
   ```powershell
   git add -A
   git commit -m "security: remove hardcoded secrets/demo creds and enforce strict auth"
   git push origin main
   ```
3. Confirm Render deploys cleanly and test `https://buildplus.shop/api/health`, login flows, supplier analytics, and admin login with your Render `ADMIN_SECRET_KEY`.
