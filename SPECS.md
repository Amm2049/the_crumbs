# 🥐 The Crumbs — Project Specifications

> Reference document for AI assistants. Read this first before writing any code.

---

## 🏗️ Project Overview

**The Crumbs** is a full-stack **bakery e-commerce web app** built as a university full-stack learning project.
It has a customer-facing storefront and an admin management dashboard, all in one Next.js monorepo.

- **Design theme:** "Honey & Cream" — warm ambers, creamy whites, dark zinc for dark mode
- **Style:** Premium, artisanal feel. Glassmorphism, smooth transitions, micro-animations.
- **Dev server:** `npm run dev` at `http://localhost:3000`

---

## ⚙️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15/16 (App Router) |
| Language | JavaScript (JSX) — no TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Auth | Auth.js v5 (NextAuth) — Credentials + Google OAuth |
| Database | PostgreSQL via Prisma ORM |
| DB Client | Custom output path: `@/lib/generated/prisma` (NOT `@prisma/client`) |
| Images | Cloudinary (browser-side uploads via `CldUploadWidget`) |
| Data fetching | SWR for cart; plain `fetch` in client components for orders/profile |
| Deployment | Vercel + Neon PostgreSQL |

---

## 📁 Project Structure

```
app/
  (client)/           # Storefront pages (Navbar + Footer layout)
    page.jsx          # Home / landing page
    products/         # Product listing + detail pages
    cart/             # Cart & checkout page
    orders/           # Customer order history
    profile/          # Customer profile settings
  (admin)/            # Admin dashboard (sidebar layout)
    admin/
      dashboard/      # Stats + recent orders overview
      products/       # Product CRUD with server-side pagination
      categories/     # Category CRUD
      orders/         # Order management (status updates)
      customers/      # Customer list
  (auth)/             # Login + Register pages
  api/
    auth/             # NextAuth handlers + register endpoint
    products/         # Public product list + single product
    categories/       # Public category list + CRUD
    cart/             # Cart read/write (auth required)
    orders/           # Order list + place order + single order
    admin/            # Admin-only secured endpoints
      products/       # Paginated admin product list
      categories/
      customers/
      dashboard/

components/
  client/             # Storefront components
  admin/              # Admin dashboard components
  shared/             # Reusable (Pagination, etc.)
  ui/                 # shadcn/ui primitives

lib/
  db.js               # Prisma singleton
  auth.js             # Auth.js config (Credentials + Google)
  api-helper.js       # Shared API utilities (handleUpdate, OwnershipCheck, etc.)
  utils.js            # response() and handleApiError() helpers
  generated/prisma/   # Prisma generated client (custom output path)

prisma/
  schema.prisma       # DB schema
  seed.js             # Seed script (admin user + 4 categories + 12 products)
```

---

## 🗄️ Database Schema (Prisma)

### Models

**User** — customers and admins
- `id`, `name`, `email` (unique), `image?`, `password?` (null for OAuth), `role` (CUSTOMER | ADMIN), timestamps

**Category**
- `id`, `name`, `slug` (unique), `description?`, `image?` (Cloudinary URL), `createdAt`
- Has many `Product`

**Product**
- `id`, `name`, `slug` (unique), `description`, `price` (Float), `stock` (Int), `images` (String[]), `isAvailable` (Bool), timestamps
- Belongs to `Category` (onDelete: Restrict)

**Order**
- `id`, `status` (PENDING | PROCESSING | READY | DELIVERED | CANCELLED), `total` (Float, snapshotted), `address?` (delivery address — required at checkout via API), `notes?` (optional special instructions), timestamps
- Belongs to `User`
- Has many `OrderItem`

**OrderItem**
- `id`, `quantity`, `price` (Float, snapshotted at order time)
- Belongs to `Order` (onDelete: Cascade), `Product`

**CartItem**
- `id`, `quantity`, timestamps
- Belongs to `User` (onDelete: Cascade), `Product`
- `@@unique([userId, productId])` — upsert pattern for add-to-cart

### Enums
```
Role:        ADMIN | CUSTOMER
OrderStatus: PENDING | PROCESSING | READY | DELIVERED | CANCELLED
```

---

## 🔐 Authentication

- **Credentials provider** — email + password (bcrypt hashed, cost 10)
- **Google OAuth provider** — added, `password` field is null for OAuth users
- **JWT strategy** — `id` and `role` passed through token → session callbacks
- **Middleware** (`middleware.js`) — protects routes:
  - `/admin/*` → must be ADMIN
  - `/cart`, `/orders/*` → must be logged in
  - `/login`, `/register` → redirects if already logged in
- **Seed admin:** `admin@thecrumbs.com`; password from `SEED_ADMIN_PASSWORD` in `.env` (never commit it). The seed only sets it when creating the admin; it never overwrites an existing password.

---

## 🛠️ Key Patterns & Conventions

### API Helpers (`lib/api-helper.js`)
Always use these instead of raw Prisma calls where possible:
- `response(data, status?)` — wraps JSON response
- `handleApiError(error)` — catches Prisma errors, returns appropriate status
- `handleUpdate(id, model, options)` — generic update by ID
- `handleDelete(id, model, constraints?)` — delete with optional constraint check
- `OwnershipCheck(id, model, session, options)` — fetch + verify owner OR admin

### Next.js 15 — `params` is a Promise
Always `await params` in route handlers:
```js
export async function GET(request, { params }) {
  const { id } = await params  // ✅ must await
}
```

### Prisma Import Path
```js
import { PrismaClient } from '@/lib/generated/prisma'  // ✅
// NOT: import { PrismaClient } from '@prisma/client'   // ❌
```

### Auth Check Pattern
```js
const session = await auth()
if (!session) return response({ error: 'Unauthorized' }, 401)
const isAdmin = session.user.role === 'ADMIN'
```

### Pagination Pattern (API)
```js
const page  = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))
const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') ?? '10', 10)))
const skip  = (page - 1) * limit
// Returns: { data, total, page, totalPages }
return response({ data: items, total, page, totalPages: Math.ceil(total / limit) })
```

### CSS Variables (Design Tokens)
The app uses CSS variables defined in `app/globals.css`:
- `--bakery-text` — primary text color
- `--bakery-text-muted` — secondary/muted text
- `--background` — page background

### Status Badge Colors (used in multiple components)
```js
const statusClasses = {
  PENDING:    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400',
  PROCESSING: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400',
  READY:      'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-400',
  DELIVERED:  'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400',
  CANCELLED:  'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
}
```

---

## ✅ Features Completed

| Feature | Files |
|---------|-------|
| Prisma singleton | `lib/db.js` |
| Auth.js (credentials + Google OAuth) | `lib/auth.js`, `app/api/auth/` |
| Route protection middleware | `middleware.js` |
| Full products CRUD API | `app/api/products/`, `app/api/admin/products/` |
| Full categories CRUD API | `app/api/categories/` |
| DB-backed cart (upsert pattern) | `app/api/cart/` |
| Order placement (atomic transaction, stock decrement) | `app/api/orders/route.js` |
| Admin dashboard (stats, charts placeholder) | `app/(admin)/admin/dashboard/` |
| Admin products/categories/orders/customers pages | `app/(admin)/admin/` |
| Cloudinary image uploads | via `CldUploadWidget` in admin forms |
| Customer storefront (home, products, cart, profile) | `app/(client)/` |
| **Order cancellation by customer** | `app/api/orders/[id]/route.js` PATCH handler |
| **Order detail modal** (`OrderDetailModal.jsx`) | `components/client/OrderDetailModal.jsx` |
| **Server-driven pagination on orders page** | `components/client/OrdersClient.jsx` |
| **Compact order cards** (pills preview, two-column layout) | `components/client/OrdersClient.jsx` |
| **#4 Checkout delivery address + special instructions** | `app/(client)/cart/page.jsx`, `app/api/orders/route.js`, `components/admin/OrderModal.jsx`, `components/client/OrderDetailModal.jsx` |
| **#0 Backend product search & pagination** | `app/api/products/route.js`, `components/client/ShopProductsClient.jsx`, `components/client/ProductGrid.jsx` |
| **#1 Admin analytics charts** | `app/api/admin/dashboard/analytics/route.js`, `components/admin/AnalyticsCharts.jsx`, `app/(admin)/admin/dashboard/page.jsx` |
| **#2 Low stock alerts in admin** | `app/api/admin/dashboard/low-stock/route.js`, `components/admin/StockAlertBell.jsx`, `components/admin/StatsCard.jsx`, `components/admin/ProductsTable.jsx` |
| **#3 Real-time order tracking & Admin notifications (Pusher)** | `lib/pusher.js`, `lib/pusher-constants.js`, `lib/pusher-broadcast.js`, `app/api/pusher/auth/route.js`, `hooks/usePusher.js`, `components/client/OrderStatusTimeline.jsx`, `components/client/OrderDetailModal.jsx`, `components/client/OrdersClient.jsx`, `components/admin/AdminNavbar.jsx`, `components/admin/OrdersTable.jsx`, `components/client/ProductGrid.jsx`, `components/client/ShopProductsClient.jsx` |
| **#4 Stripe Payments (Credit Cards & PromptPay)** | `app/api/payment/`, `components/client/payment/`, `app/(client)/checkout/` |
| **#5 Product recommendations** | `app/api/products/recommendations/`, `components/client/RecommendedProducts.jsx`, `app/(client)/page.jsx`, `components/client/ProductDetailClient.jsx`, `app/(client)/cart/page.jsx` |
| **#6 Final Launch Review — Phase 1: QA & Security Fixes** | `app/(client)/cart/page.jsx`, `app/api/orders/route.js`, `app/api/cart/[id]/route.js` |
| **#7 Final Launch Review — Phase 2: Honey & Cream Theme & WCAG AA** | `context/ToastContext.jsx`, `components/client/ShopProductsClient.jsx`, `components/shared/UserAvatar.jsx`, `components/client/Navbar.jsx`, `components/admin/AdminNavbar.jsx`, `components/client/OrderDetailModal.jsx`, `components/admin/ProductModal.jsx`, `components/admin/OrderModal.jsx`, `components/admin/CategoriesManager.jsx` |
| **#8 Final Launch Review — Phase 3: Security Hardening & Error Masking** | `proxy.js`, `lib/utils.js`, `lib/api-helper.js`, `app/api/orders/route.js` |
| **#9 API Helper Refactoring & Prisma Indexing** | `lib/api-helper.js`, `prisma/schema.prisma`, `app/api/products/route.js`, `app/api/orders/route.js`, `app/api/admin/customers/route.js` |
| **#10 Admin Product Modal Hook & Validation Fix** | `components/admin/ProductModal.jsx`, `app/api/products/[id]/route.js` |
| **#11 Debounced Optimistic Cart Quantity Updates** | `hooks/useCart.js`, `components/client/CartItemRow.jsx`, `app/(client)/cart/CartPage.jsx` |
| **#12 Stripe Safe Dynamic Initialization & Error Hardening** | `app/(client)/checkout/[id]/pay/page.js`, `app/api/payment/create-intent/route.js` |
| **#13 Multi-Item Add-to-Cart Race Condition Resolution & Skeleton Harmonization** | `hooks/useCart.js`, `app/api/cart/route.js`, `components/shared/Skeletons.jsx`, `components/client/OrdersClient.jsx`, `app/(client)/products/loading.jsx` |
| **#14 Minimum Order Amount (Stripe ฿10)** | `lib/config.js`, `app/api/orders/route.js`, `app/api/payment/create-intent/route.js`, `app/(client)/cart/CartPage.jsx`, `app/(client)/checkout/[id]/pay/page.js` |

### Order Cancellation — Key Details
- Customer can only cancel **their own PENDING orders**
- API verifies ownership before allowing status change to `CANCELLED`
- On cancellation: **stock is restored** via `db.$transaction` incrementing each `OrderItem.quantity` back to the product
- Admin can change order to any status freely

### Order Detail Modal — Key Details
- Triggered by clicking any order card on `/orders`
- Shows: full item list with per-item price, line total, order total, status badge
- Cancel button only visible for `PENDING` orders
- On cancel success: re-fetches current page and closes modal automatically
- Props: `order`, `onClose`, `onCancelled`

### Checkout Address + Notes — Key Details
- `Order.address String?` — delivery address, stored as a single text field. Required at checkout: API returns `400` if missing, UI shows inline error before firing the request.
- `Order.notes String?` — optional special instructions (e.g. "ring bell", "leave at door").
- Both fields shown in the **admin `OrderModal`** (📍 Delivery Address + 💬 Special Instructions blocks) and the **customer `OrderDetailModal`**.
- Migration baseline `0_init` + migration `20260630102115_add_address_and_notes_to_order` applied to DB.

### Admin Analytics Charts — Key Details
- High-performance API endpoint at `/api/admin/dashboard/analytics` running query-optimized native PostgreSQL database aggregations via `db.$queryRaw`.
- Renders 4 interactive, responsive SVG charts inside the dashboard utilizing Recharts: **Daily Revenue Trend** (Area), **Orders Volume by Status** (Stacked Bar), **Revenue by Category** (Donut Pie), and **Top 5 Products** (Horizontal Bar).
- Employs standard static imports in server component combined with client mount checks in React components to avoid SSR/hydration mismatches.

### Real-time Order Tracking & Admin Alerts (Pusher) — Key Details
- Integrates server-to-client websockets using **Pusher Channels** for instant status propagation and notifications.
- Subscribes to private user-specific channels (`private-user-{userId}`) to sync both the Orders list dashboard cards and the visual modal timelines in real-time.
- Subscribes to the private admin channel (`private-admin`) in the admin dashboard:
  - **New Order Alert:** plays a dual-tone audio chime, pops up an amber-colored toast alert, and refreshes the Admin Orders table (prepending the new order row with a golden fade highlight animation).
  - **Order Cancellation Alert:** plays a chime, displays a soft-red warning toast, and updates the order status in the Orders table and open modal live without page refresh.
  - **Low Stock warning:** displays an amber toast if any product's stock falls below 5 items upon checkout.
- Subscribes to the public products channel (`products`) on the customer shop page to sync storefront stock counts and availability states instantly across all online visitors.
- Employs secure Form-Data token authorization endpoint at `/api/pusher/auth` validating NextAuth session ownership before channel subscription.
- Features resilient client hook connection monitoring with automatic 15-second background HTTP API polling fallback.
- **Broadcast delivery (invariant):** every broadcast goes through `safeTrigger` in `lib/pusher-broadcast.js`, which schedules the send with `after()` from `next/server`. Never call `pusher.trigger` fire-and-forget from a route: on Vercel the function can be frozen once the response is sent, which silently dropped `new-order` events (missing admin chime). `new-order` is sent only from the Stripe webhook, so local testing needs `stripe listen`.
- **Admin chime:** one shared `AudioContext` in `AdminNavbar.jsx`, resumed on first user interaction and before each chime (browser autoplay policy); the toast timer restarts so an older toast can't hide a newer one.

### Stripe Payments (Credit Cards & PromptPay) — Key Details
- Full Stripe integration supporting Credit Cards and PromptPay QR codes.
- Server-side Payment Intent generation at `/api/payment/create-intent` calculating amount from DB order totals.
- Webhook handling at `/api/payment/webhook` with raw body signature verification and idempotency locks.

### Stripe Safe Dynamic Initialization & Error Hardening — Key Details
- **Dynamic Publishable Key Injection**: Removes static top-level `loadStripe(undefined)` execution on module load, initializing `loadStripe(key)` dynamically upon receiving configuration from the backend `/api/payment/create-intent`.
- **Graceful Customer Error State**: Replaces blank placeholders and raw uncaught promise crashes with a warm, user-friendly Honey & Cream themed *"Payment Temporarily Unavailable"* card equipped with non-reload retry (`[Try Again]`) and order navigation buttons.
- **Backend Environment Guards**: Added validation in `/api/payment/create-intent` checking `STRIPE_SECRET_KEY` prior to Stripe initialization to prevent unhandled 500 server crashes.

### Product Recommendations — Key Details
- **Intelligent Routing API**: Secure endpoint at `/api/products/recommendations` that processes dynamic category, cart, and user-personalized recommendations.
- **Related Products (Product Page)**: Displays products from the same category, excluding the product currently viewed, with a top-seller fallback.
- **Cross-selling (Cart Page)**: Recommends top-selling items dynamically, excluding any products already in the cart.
- **Personalized Recommendations (Home Page)**: Inspects the user session to query their most ordered category, then recommends items matching their taste. If guest, falls back to top-sellers.
- **Stock Guard**: Strict query filter checks `isAvailable: true` and `stock: { gt: 0 }` to avoid suggesting out-of-stock items.
- **Aesthetic Integration**: Reuses the existing storefront `ProductCard` component inside responsive layouts with loading skeletons support.

### Final Product Launch Review & Hardening — Key Details
- **Phase 1 (QA & Security Fixes)**: Resolved cart item modification guards during pending checkout loading states, enforced server-side cart line item total recalculation, and guarded against stale stock checkout collisions.
- **Phase 2 (Honey & Cream Theme & WCAG 2.1 AA)**: Added dark mode overrides (`dark:bg-zinc-900`, `dark:border-zinc-800`) to toast notifications and search reset controls. Unified profile avatars across storefront and admin navbars using `<UserAvatar />` for automatic Google OAuth picture error fallbacks. Upgraded all modals (`OrderDetailModal`, `ProductModal`, `OrderModal`, `CategoriesManager`) with WCAG `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and `Escape` key dismissal listeners. Configured `ToastContext` with `aria-live="polite"` live region announcements.
- **Phase 3 (Security Hardening & Error Masking)**: Configured Next.js 16 Edge proxy route protection (`proxy.js`) for `/admin/*`, `/cart`, `/orders/*`, `/profile`, and `/api/*` endpoints. Masked raw 500 server error stack traces in `lib/utils.js` (`console.error('[API Error]:', error)` returning generic 500 JSON). Added explicit session auth checks to `POST /api/orders` and `OwnershipCheck` in `lib/api-helper.js` returning clean 401 Unauthorized responses.
- **API Helper Refactoring & Prisma Database Indexes**: Created `parsePagination`, `withAuth`, and `withAdmin` utilities in `lib/api-helper.js`. Added foreign key & filter indexes in `prisma/schema.prisma` (`Product.@@index([categoryId, isAvailable])`, `Order.@@index([userId, status, createdAt])`, `OrderItem.@@index([orderId, productId])`, `CartItem.@@index([userId])`) and enabled `onDelete: Cascade` on `CartItem.product`.
- **Admin Product Modal Hook & Validation Fix**: Reorganized `ProductModal.jsx` hooks to strictly follow React Rules of Hooks, eliminating premature conditional returns before the `useEffect` Escape key handler. Added defensive `Array.isArray` guards for category dropdowns and inline form validation error messages for `slug`, `price`, `stock`, `categoryId`, and `description`. Removed stray `console.log(id)` from single product GET endpoint.

### Debounced Optimistic Cart Quantity Updates — Key Details
- **Optimistic SWR Cache Updates**: Increments and decrements immediately update local cache with `{ revalidate: false }`, dynamically recalculating item totals and order totals at 60fps.
- **400ms Debounce Sync**: Debounces `PATCH /api/cart/[id]` requests using a module-level tracker, resetting the timer on rapid consecutive clicks and transmitting only the final accumulated quantity.
- **In-Flight Race Condition Protection**: Employs an incremental version counter (`syncVersions`) per item so that responses from earlier in-flight requests that resolve after newer rapid clicks cannot overwrite or bounce back the local optimistic state.
- **Error Rollback**: Reverts local UI state and alerts the user with a toast message if the server rejects the quantity (e.g. stock unavailability).
- **Flushing Sync on Order**: Employs `flushCartSync()` before order placement or confirmation to commit pending updates before checking out.
- **Non-blocking Stepper Controls**: Removed loading lockouts on `+` and `-` buttons in `CartItemRow.jsx` while respecting stock boundaries (`quantity >= maxStock` and `quantity <= 1`).

### Multi-Item Add-to-Cart Race Condition Resolution — Key Details
- **Dual Race Condition Root Cause**:
  1. *Stale Cache Snapshot Overwrite*: When adding multiple items in rapid succession, passing an async mutator function `mutate(async (current) => ...)` captured an initial cart snapshot before the second item was clicked. When the first item's network response arrived, its closure returned its stale snapshot (`[Item 1]`), completely overwriting the local cache and wiping Item 2, reverting Item 2's button from "In Cart" back to `+`.
  2. *Premature Server Revalidation Race (`revalidate: true`)*: SWR revalidated the full cart (`GET /api/cart`) immediately after the first request completed. Because Item 2's `POST /api/cart` was still in flight on the network, the database returned only Item 1, overwriting the frontend cache and destroying Item 2's optimistic state.
  3. *Static Temp ID Collision*: Static `id: 'temp-id'` assigned to all optimistic items collided when multiple items were added rapidly.
- **Atomic Optimistic Mutations**: Immediate local cache updates with unique temporary keys (`temp-${productId}`) and `{ revalidate: false }`.
- **Live Cache Response Merging**: When each `POST /api/cart` request completes, the confirmed item is atomically merged into the *live current* cache state via `mutate((current) => ...)`.
- **Backend Product Inclusion**: Added `include: { product: true }` to `POST /api/cart` `handleUpsert` to provide full product metadata upon creation without requiring full cart revalidation.
- **Skeleton UI Harmonization**: Aligned product grid loading skeletons across `loading.jsx` and `Skeletons.jsx` to `grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5` preventing Cumulative Layout Shift (CLS), and integrated `<OrdersSkeleton />` in `OrdersClient.jsx`.

### Minimum Order Amount (Stripe ฿10) — Key Details
- **Problem**: Stripe can't charge below ฿10 (1000 satang). Orders were created (stock deducted, cart cleared) before the minimum was checked in `create-intent`, leaving customers with an unpayable PENDING order and the Cancel button hidden in the detail modal.
- **Single source of truth**: `APP_CONFIG.currency.minOrderTotal` + `isBelowMinOrder()` in `lib/config.js` (compares in satang, same rounding as the Stripe amount). Never hard-code `1000`.
- **Server rule**: `POST /api/orders` throws `BELOW_MINIMUM` inside the transaction, so stock deductions roll back and the cart is kept; responds `400 { code: 'BELOW_MINIMUM' }`.
- **Client mirror**: cart shows "add ฿X more" and disables Place Order (desktop + mobile). The server remains the rule.
- **Legacy stuck orders**: `create-intent` returns `code: 'BELOW_MINIMUM'`; the pay page then shows "Order Below Minimum" with a Cancel Order button (existing PATCH cancel API, restores stock).

---

## 📋 Features Pending (Current Roadmap)

* None. All features are completed or discarded.

---

## 🌿 Git Workflow (Git Flow)

| Branch | Purpose |
|--------|---------|
| `main` | 🌐 Production — hosted on Vercel. **Never push features directly here.** |
| `develop` | 🧪 Integration branch — all features branch from here and merge back here |
| `feature/*` | Individual feature work — always branched from `develop` |

**Starting a new feature:**
```bash
git checkout develop
git pull
git checkout -b feature/your-feature-name
```

**Merging back:** Open a PR targeting `develop` (not `main`).  
**Deploying:** Merge `develop → main` only when a stable version is ready.

---

## 📋 Developer Notes

- The student prefers to **write code themselves** with step-by-step guidance rather than having everything auto-generated. Provide guidance in small, testable chunks.
- Keep explanations **short and clear** — they are learning, not a beginner.
- The project is a **university full-stack learning project** — code quality and understanding matter.
- `npm run dev` is always running during sessions.
- Test API endpoints using the **browser console** (not Postman) since Auth.js uses HTTP-only session cookies.
- **Always update `SPECS.md`** after major features or structural changes.

---

> Last updated: 2026-12-19 — Minimum Order Amount (Stripe ฿10) and reliable Pusher broadcasts (`after()`) documented.
