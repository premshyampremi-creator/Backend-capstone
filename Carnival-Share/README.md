# CARNIVAL — Editorial Full-Stack E-Commerce Platform

A full-stack MERN e-commerce storefront and inventory administration platform featuring an editorial design system (**Carnival**), atomic MongoDB stock checkout, persistent cart & wishlist state, role-based access control (JWT + `admin`/`customer` RBAC), and serverless production deployment on **Vercel** + **MongoDB Atlas**.

- **Live Storefront:** `https://carnival-ochre.vercel.app`
- **Live REST API:** `https://carnivalserver.vercel.app/api/health`
- **Challenges & Debugging Log:** See [challenges.md](./challenges.md) for architecture tradeoffs, CORS/SSO troubleshooting, and Vercel serverless fixes.

---

## Key Features

### Customer Storefront
- **Editorial Landing Showcase (`/`):** Asymmetric hero showcase, 4-column **Read the label** live metrics strip (`tabular-nums`), department craft cards, filterable featured grid, seamless scrolling announcement ribbon, and **Collectors ask** Q&A.
- **Full Catalogue (`/shop`):** Debounced keyword search, category tabs synced with URL query params, min/max price filtering, in-stock filter, sorting (`newest`, `price_asc`, `price_desc`, `name_asc`), and paginated browsing across 160+ seeded items.
- **Product Detail (`/products/:id`):** Multi-image gallery, 4-cell spec strip, interactive variant/edition selector, stock-bounded quantity stepper with live price total, wishlist toggle, and verified customer reviews.
- **Persistent Bag & Wishlist (`/cart`, `/wishlist`):** MongoDB-backed cart and wishlist with quantity controls, free-delivery threshold calculation (`Free Delivery Above ₹999`, otherwise flat `₹99`), and confirmation modals before clearing.
- **Simulated Checkout & Order Tracking (`/checkout`, `/orders`, `/orders/:id`, `/profile`):** Saved delivery address selector + address book CRUD, **Test / Simulated Payment Mode** (`MOCK_CARD`, `MOCK_UPI`, `COD` with Success/Declined toggle—no real card inputs), immutable order/address snapshots, step-by-step order lifecycle tracker, and customer self-cancellation with automatic stock restoration.

### Admin Portal (`/admin`)
- **Overview Dashboard (`/admin`):** 4-column KPI strip (Total Revenue, Total Orders, Total Products, Low Stock alerts), order breakdown by status, low-stock restock shortcuts, and recent orders.
- **Inventory & Category CRUD (`/admin/products`, `/admin/categories`):** Full search/pagination table, multi-image and variant editor, active/inactive visibility toggle, category/slug management (preventing deletion of in-use categories), and delete confirmation modals.
- **Order Lifecycle Management (`/admin/orders`):** Status filter tabs (`Placed`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`), live status updates with automatic stock restock on cancellation and COD payment settlement on delivery, and snapshot inspection dialog.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend (`client/`)** | React 19, Vite 6, React Router DOM 7, Tailwind CSS v4, Axios, inline vector SVGs (`Fraunces` + `Plus Jakarta Sans`) |
| **Backend (`server/`)** | Node.js (>=20), Express 4, MongoDB Atlas, Mongoose 8, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv` |
| **Deployment** | Two Vercel projects (`client/` static SPA + `server/` Express serverless) connected to MongoDB Atlas |

---

## Repository Structure

```text
.
├── client/
│   ├── src/
│   │   ├── assets/          # Static SVG fallback plate
│   │   ├── components/      # Editorial UI (Navbar, SpecStrip, MarqueeTicker, ProductCard, ConfirmModal, ...)
│   │   ├── context/         # AuthContext, CartContext, ToastContext
│   │   ├── hooks/           # useAuth, useCart, useToast, useDebounce
│   │   ├── pages/           # Storefront, checkout, customer account, and admin pages
│   │   └── services/        # Axios instance + domain API wrappers & formatters
│   ├── .env.example
│   ├── package.json
│   └── vercel.json          # SPA fallback rewrites & immutable asset cache headers
├── server/
│   ├── api/index.js         # Vercel serverless Express entrypoint
│   ├── config/db.js         # Cached Mongoose Atlas connection helper
│   ├── controllers/         # Auth, Category, Product, Cart, Wishlist, Order logic
│   ├── middleware/          # verifyJWT, requireAdmin, notFound, centralized errorHandler
│   ├── models/              # User, Address, Category, Product, Cart, Wishlist, Order, Review
│   ├── routes/              # REST route definitions mounted under /api/*
│   ├── utils/               # AppError, generateToken, validators, seed.js
│   ├── .env.example
│   ├── package.json
│   └── vercel.json          # Routes all requests into server/api/index.js
├── challenges.md            # Engineering & deployment issues encountered + fixes
└── README.md
```

---

## Local Development Setup

### 1. Prerequisites
- Node.js `>= 20.0.0`
- A MongoDB local instance or MongoDB Atlas connection string (`MONGO_URI`)

### 2. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env   # Fill in MONGO_URI, JWT_SECRET, PORT=5001, CLIENT_URL=http://localhost:5173
npm run seed           # Seeds demo accounts, categories, and initial products
npm run dev            # Starts Express API on http://localhost:5001
```

### 3. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env   # Set VITE_API_URL=http://localhost:5001/api for local dev
npm run dev            # Starts Vite dev server on http://localhost:5173
```

---

## Environment Variables

### `server/.env`
| Variable | Description | Example |
| :--- | :--- | :--- |
| `NODE_ENV` | Runtime mode (`development` or `production`) | `production` |
| `PORT` | Local HTTP port (`5001` recommended on macOS) | `5001` |
| `MONGO_URI` | MongoDB Atlas / local connection URI | `mongodb+srv://.../ecommerce_platform` |
| `JWT_SECRET` | Cryptographic secret for signing JWTs | `64-char-random-hex` |
| `JWT_EXPIRES_IN` | Token expiration window | `7d` |
| `CLIENT_URL` | Allowed CORS origins (comma-separated, no trailing slash) | `http://localhost:5173,https://carnival-ochre.vercel.app` |

### `client/.env`
| Variable | Description | Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Base URL of the Express `/api` endpoint | `http://localhost:5001/api` (local) / `https://carnivalserver.vercel.app/api` (prod) |

---

## Demo Accounts

One-click **Customer Demo** and **Admin Demo** fill buttons are built directly into `/login`:

- **Customer:** `customer@demo.com` / `Customer@123`
- **Admin:** `admin@demo.com` / `Admin@123`

---

## REST API Reference

| Resource | Endpoints | Access |
| :--- | :--- | :--- |
| **Health** | `GET /`, `GET /api/health` | Public |
| **Auth & Addresses** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `GET\|POST /api/auth/addresses`, `PUT\|DELETE /api/auth/addresses/:id` | Public (auth) / Protected (me, logout, addresses) |
| **Categories** | `GET /api/categories`, `POST /api/categories`, `PUT\|DELETE /api/categories/:id` | Public (GET) / Admin (Write) |
| **Products & Reviews** | `GET /api/products` (`search`, `category`, `minPrice`, `maxPrice`, `inStock`, `status`, `sort`, `page`, `limit`), `GET /api/products/:id`, `POST\|PUT\|DELETE /api/products`, `POST /api/products/:id/reviews` | Public (GET) / Auth (Review) / Admin (Write) |
| **Cart** | `GET /api/cart`, `POST /api/cart/items`, `PUT\|DELETE /api/cart/items/:itemId`, `DELETE /api/cart` | Protected |
| **Wishlist** | `GET /api/wishlist`, `POST /api/wishlist/toggle`, `DELETE /api/wishlist/:productId` | Protected |
| **Orders & Metrics** | `POST /api/orders`, `GET /api/orders/my`, `GET /api/orders/:id`, `PUT /api/orders/:id/cancel`, `GET /api/orders`, `GET /api/orders/admin/stats`, `PUT /api/orders/:id/status` | Protected (Owner/Admin) / Admin (`admin/stats`, `GET /`, `status`) |

> **Simulated Checkout Notice:** `POST /api/orders` rejects raw credit/debit card payload keys (`cardNumber`, `cvv`, etc.) on the server and operates strictly via `paymentMethod` (`MOCK_CARD`, `MOCK_UPI`, `COD`) + `simulateSuccess` boolean.

---

## Production Deployment (Vercel + MongoDB Atlas)

Deploy **backend (`server/`)** and **frontend (`client/`)** as two separate Vercel projects from this repository:

1. **MongoDB Atlas:** Allow `0.0.0.0/0` under **Network Access** so Vercel serverless functions can connect to your cluster.
2. **Backend Project (`Root Directory: server`):**
   - Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, and `CLIENT_URL=https://<your-frontend>.vercel.app`.
   - Verify `https://<your-backend>.vercel.app/api/health` returns `{"success":true,"message":"API running","db":"connected"}`.
3. **Frontend Project (`Root Directory: client`):**
   - Set `VITE_API_URL=https://<your-backend>.vercel.app/api` for **Production and Preview**.
   - Redeploy without build cache so Vite compiles the live API URL into `client/dist`.

*(Optional `render.yaml` and `server/railway.toml` manifests are also included in the repo for persistent Node hosts.)*
