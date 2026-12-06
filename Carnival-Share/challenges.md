# Engineering Challenges & Solutions Log

This document records the real technical, UX, and deployment challenges encountered while building and shipping **CARNIVAL** (full-stack React + Express + MongoDB Atlas e-commerce platform) and how each was resolved.

---

## 1. Root Probe `GET /` Returned `404 Not Found` on the Backend

- **Symptom:** Hitting the backend root URL (`/`) returned `{"success":false,"message":"Not Found - /"}` from `notFound` middleware in `server/middleware/errorMiddleware.js`.
- **Root Cause:** All routes were mounted strictly under `/api/*` (`/api/health`, `/api/auth`, `/api/products`, etc.), leaving `/` unhandled when hosting providers or browsers visited the base URL.
- **Fix:** Added a dedicated `GET /` JSON response in `server/server.js` pointing to `/api/health`, and upgraded `GET /api/health` to report live Mongoose connection state (`db: "connected" | "disconnected"`).

---

## 2. Frosted Glass & Heavy Motion UI Overhaul → Hallmark "Carnival" Editorial System

- **Symptom:** Earlier UI prototypes suffered from broken `backdrop-filter` glass rendering (caused by ordering an SVG `feDisplacementMap` filter in CSS), jarring full-screen WebGL motion, disproportional tabs, and generic AI-templated styling.
- **Fix:** Removed third-party motion/icon bloat completely and rebuilt `client/` from scratch in an editorial **Carnival** aesthetic (`#FAF6EE` tactile paper, `#F2EBDD` warm surface, `#14110F` espresso ink, `#E63926` vermilion accent, `#F46B27` orange, `#D99B26` harvest gold, paired with `Fraunces` display typography, `Plus Jakarta Sans`, and `tabular-nums`):
  - Enforced strict CSS tokens in `:root` inside `client/src/index.css` (zero ad-hoc hex colors in JSX).
  - Replaced heavy JS animation libraries with GPU-composited `transform`/`opacity` CSS rules, eliminated `transition: all` and `100vw`, set `overflow-x: clip` on `html, body`, and added explicit `:focus-visible` vermilion outlines across all interactive controls.
  - Replaced inline pause/play clutter on the announcement ribbon (`MarqueeTicker.jsx`) with a continuous edge-to-edge scrolling ticker that honors `@media (prefers-reduced-motion: reduce)` automatically.

---

## 3. Silent API Errors Masked Behind Empty Storefront States

- **Symptom:** When the deployed frontend failed to fetch `/api/categories` or `/api/products` on the landing page, `HomePage.jsx` rendered `"No objects in this department"`, making network/CORS/env issues look like an empty database.
- **Root Cause:** `HomePage.jsx` caught fetch rejections silently (`setProducts([])`) without storing or rendering an error state.
- **Fix:** Added explicit `error` state to `HomePage.jsx` (matching `ShopPage.jsx`) so any failed request, CORS block, or invalid HTML response surfaces an immediate, readable diagnostic banner on screen.

---

## 4. Separating Internal Project Jargon from Storefront UX

- **Symptom:** User-facing views originally leaked implementation details such as `PORT 5001 API`, `PROJECT 3 CAPSTONE`, and `MongoDB` in footer notes, marquee text, FAQ answers, and modal prompts.
- **Fix:** Audited `client/src/` and rewrote customer-facing copy to clean editorial retail language while preserving required safety/compliance messaging (`Test / Simulated Payment Mode — Do Not Enter Real Card Details` and confirmation modals before destructive actions).

---

## 5. Catalogue Scale & Diverse Inventory Coverage

- **Symptom:** Initial seed data contained only 12 products, limiting verification of multi-page pagination, price-range filters, low-stock admin alerts, and sold-out safeguards.
- **Fix:** Populated 150 additional distinct items across `Electronics`, `Apparel`, `Footwear`, and `Accessories` (bringing live MongoDB inventory to **162 active products** across 18 shop pages) with varied INR pricing spanning above and below the `₹999` free-delivery threshold, multi-option variants, low-stock (`<= 5`), and sold-out (`0`) items.

---

## 6. Clarifying Hosting Roles (Neon PostgreSQL vs. Express + MongoDB on Vercel)

- **Challenge:** Neon (`neon.tech`) was initially considered for backend hosting, but Neon is a serverless PostgreSQL database—not a Node.js/Express application server—whereas our application relies on Express + Mongoose schemas against MongoDB Atlas.
- **Resolution:** Kept MongoDB Atlas as the persistent database and deployed both `server/` and `client/` as separate Vercel projects (`carnivalserver.vercel.app` and `carnival-ochre.vercel.app`).

---

## 7. Vercel Single-Project Services vs. Two-Project Routing Collision (`404` & HTML-as-JSON)

- **Symptom:** Deploying frontend and backend as two independent Vercel projects initially broke catalogue loading and admin login cleanly.
- **Root Causes:**
  1. Switching briefly to a root `vercel.json` (`services` mode) removed `server/vercel.json` and `server/api/index.js`, leaving the standalone `server/` project without a Vercel serverless rewrite/entrypoint.
  2. Setting `client/src/services/api.js` fallback to relative `'/api'` caused a standalone frontend deployment (without `VITE_API_URL` baked in) to hit `https://<frontend>.vercel.app/api/...`, which matched `client/vercel.json`'s SPA rewrite `/(.*) -> /index.html` and returned HTML instead of JSON.
- **Fix:**
  - Restored `server/api/index.js` (exporting the Express `app`) and `server/vercel.json` (`/(.*)` → `/api/index`), and removed the conflicting root `vercel.json`.
  - Updated `client/src/services/api.js` to guard against `text/html` fallback responses (`typeof response.data === 'string' && response.data.trim().startsWith('<')`) and throw a clear error pointing to `VITE_API_URL`.

---

## 8. Vercel Serverless Cold Starts & Missing Environment Variables (`MONGO_URI`)

- **Symptom:** Initial live request to `https://<backend>.vercel.app/api/health` returned:
  ```json
  {"success":false,"message":"MONGO_URI is not defined in environment variables"}
  ```
- **Root Causes:**
  1. Local `.env` files are excluded from Git for security, so Vercel projects have no environment variables until added in the Vercel Dashboard.
  2. In `server/server.js`, `connectDB()` originally only executed inside `startServer()` (which is skipped when Vercel imports `app` directly as a serverless function). Without connection caching and pre-route DB middleware, serverless cold starts never connected to Atlas.
- **Fix:**
  - Added a `globalThis.__mongooseCache` connection/promise cache in `server/config/db.js` (returning errors cleanly on serverless instead of calling `process.exit(1)` mid-request) and added `app.use('/api', ...)` in `server/server.js` to await `connectDB()` before route handlers run.
  - Configured `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` in Vercel (plus MongoDB Atlas `0.0.0.0/0` Network Access) and triggered fresh redeploys.

---

## 9. Vercel SSO Deployment Protection (`302`) & Cross-Domain CORS Mismatch (`403`)

- **Symptom:** Even after `GET /api/health` returned `{"success":true,"message":"API running","db":"connected"}`, `/shop` and login still failed with a browser `"Network Error"`.
- **Root Causes Revealed by Live HTTP Probes:**
  1. **Vercel SSO Protection on Deployment URLs:** Deployment-specific/team URLs (e.g. `carnivalserver-1lopi50r1-ansh-raj08s-projects.vercel.app` and `carnival-ansh-raj08s-projects.vercel.app`) returned `HTTP 302` redirects to `vercel.com/sso-api` (`Protected by Vercel Authentication`). Cross-origin XHR/fetch requests from the browser failed immediately on the redirect without CORS headers.
  2. **Production Origin CORS Mismatch (`HTTP 403`):** Setting `CLIENT_URL` on `carnivalserver` to a single preview/team URL caused requests from the public production alias `https://carnival-ochre.vercel.app` to fail with:
     `HTTP 403 {"success":false,"message":"CORS policy: Origin https://carnival-ochre.vercel.app is not allowed"}`.
  3. **Build-Time `VITE_*` Env Scoping:** Vite compiles `VITE_API_URL` at build time—updating it on Vercel requires redeploying without build cache and enabling it for both **Production** and **Preview** environments.
- **Fix:**
  - Updated `normalizeOrigin` in `server/server.js` to strip accidental quotes/trailing slashes from `CLIENT_URL` and added `VERCEL_CARNIVAL_ORIGIN_RE` (`/^https:\/\/carnival(?:-[a-z0-9-]+)*\.vercel\.app$/i`) alongside `CLIENT_URL` and same-host checks so both production and preview Vercel URLs authenticate cleanly over CORS.
  - Set `VITE_API_URL=https://carnivalserver.vercel.app/api` across Production & Preview on the frontend Vercel project, redeployed, and served live traffic via the public production URLs (`https://carnival-ochre.vercel.app` → `https://carnivalserver.vercel.app`).
