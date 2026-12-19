# 🥐 The Crumbs — Artisanal Bakery E-Commerce Platform

<div align="center">

[![CI](https://github.com/Amm2049/the_crumbs/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Amm2049/the_crumbs/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/demo-live-d97706)](https://the-crumbs-bice.vercel.app/)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[![Next.js](https://img.shields.io/badge/Next.js_16-black?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Prisma](https://img.shields.io/badge/Prisma_ORM-2D3748?style=for-the-badge&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Auth.js](https://img.shields.io/badge/Auth.js_v5-purple?style=for-the-badge&logo=auth0&logoColor=white)](https://authjs.dev/)
[![Pusher](https://img.shields.io/badge/Pusher_Channels-300D4F?style=for-the-badge&logo=pusher&logoColor=white)](https://pusher.com/)
[![Stripe](https://img.shields.io/badge/Stripe_Payments-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)

**A production-deployed bakery e-commerce platform — customer storefront, Stripe checkout and a real-time admin dashboard — taken through the full software lifecycle by one engineer: requirements & spec, planning, risk analysis, data design, build, quality gates in CI, deployment and documentation.**

👉 **[Live Demo: the-crumbs-bice.vercel.app](https://the-crumbs-bice.vercel.app/)**

</div>

| Home | Shop | Product |
| :---: | :---: | :---: |
| ![Home page](docs/screenshots/home.png) | ![Product catalog](docs/screenshots/products.png) | ![Product detail](docs/screenshots/product-detail.png) |

| Admin Dashboard | Analytics | Order Management |
| :---: | :---: | :---: |
| ![Admin dashboard with KPI cards and charts](docs/screenshots/admin-dashboard.png) | ![Revenue by category and top products charts](docs/screenshots/admin-analytics.png) | ![Admin orders table with status filters](docs/screenshots/admin-orders.png) |

---

## 🥐 Project Overview

**The Crumbs** is an end-to-end bakery ordering platform built to provide a buttery-smooth customer shopping experience and a live operational dashboard for bakery staff.

- **Theme:** "Honey & Cream" — Warm ambers, creamy whites, and dark mode support.
- **Storefront:** Browse artisanal products, manage cart with optimistic updates, personalized recommendations, Stripe checkout, and track order progress live.
- **Admin Dashboard:** Real-time incoming order alerts with audio chimes, low-stock indicators, product/category management with Cloudinary uploads, and database analytics charts.

---

## 🌟 Key Features

### 🛍️ Customer Experience (Storefront)
- **Product Catalog & Search:** Server-paginated product listing with instant category filtering and search.
- **Optimistic Cart Updates:** Sub-second quantity updates using SWR cache with 400ms server debouncing to prevent UI lag.
- **Smart Recommendations:** Related products on item pages, cart cross-selling, and personalized category recommendations on the home page.
- **Stripe Checkout:** Integrated credit card payments and PromptPay QR codes with server-side validation and stock verification.
- **Live Order Tracking:** Real-time order progress timeline powered by Pusher Channels (`PENDING` → `PROCESSING` → `READY` → `DELIVERED`).
- **Customer Cancellation:** Self-service cancellation for pending orders with automated inventory restocking.

### 🛡️ Admin Management
- **Live Order Center:** Real-time event notifications via Pusher Channels (audio chime, toast alerts, and highlighted new order rows).
- **Interactive Analytics:** Four dashboard charts powered by Recharts using query-optimized PostgreSQL raw queries (`$queryRaw`):
  - Daily Revenue Trends (Area Chart)
  - Order Volume by Status (Stacked Bar Chart)
  - Revenue by Category (Donut Chart)
  - Top 5 Best-Selling Products (Horizontal Bar Chart)
- **Product & Category Management:** Complete CRUD with Cloudinary image uploads, slug auto-generation, and stock monitoring.
- **Customer Directory:** Paginated list of registered customers and account roles.

---

## 🏗️ Tech Stack & Architecture

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | **Next.js 16 (App Router)** | Full-stack framework with React Server Components & API Route Handlers |
| **Styling & UI** | **Tailwind CSS v4 + shadcn/ui** | Design system with dark mode & WCAG 2.1 AA accessibility |
| **Database** | **PostgreSQL (Neon Serverless)** | Relational database with composite indexing |
| **ORM** | **Prisma ORM 7** | Schema migrations, type-safe queries, and transactions |
| **Authentication** | **Auth.js v5 (NextAuth)** | Email/password (bcrypt) + Google OAuth with JWT session strategy |
| **Real-time Events** | **Pusher Channels** | Managed cloud event broadcasting for live order tracking & admin alerts |
| **Payments** | **Stripe API** | Payment Intents, card processing, and PromptPay QR codes |
| **Media Storage** | **Cloudinary** | Image uploads via `CldUploadWidget` |
| **State & Cache** | **SWR** | Client-side data fetching and optimistic mutations |
| **CI / Hosting** | **GitHub Actions + Vercel** | Lint & production build on every PR; `main` auto-deploys to Vercel |

---

## 🧭 Software Engineering Process

How the project moved from idea to production, and what each stage produced.

| SDLC stage | What was produced | Where |
| :--- | :--- | :--- |
| **Requirements** | Living specification: data model, auth rules, conventions, and a features table tracking **30 delivered features** with the files that implement each one | [`SPECS.md`](SPECS.md) |
| **Planning** | Numbered roadmap (#0–#13) worked feature by feature; Git Flow with one `feature/*` branch per item, merged into `develop` via PR, released `develop → main` | [`SPECS.md`](SPECS.md) · [Git Workflow](#-git-workflow) |
| **Risk analysis** | Risks identified up front or found in a dedicated launch review, each with a mitigation in code (table below) | `app/api/`, `hooks/useCart.js`, `proxy.js` |
| **Design** | Relational schema of **6 models + 2 enums** with cascade/restrict rules and composite indexes; **3 versioned migrations**; API helper layer (`withAuth`, `withAdmin`, `parsePagination`); private/public real-time channel design | [`prisma/schema.prisma`](prisma/schema.prisma) · [`prisma/migrations/`](prisma/migrations) · [`lib/api-helper.js`](lib/api-helper.js) |
| **Implementation** | Next.js App Router storefront + admin, 22 API route handlers, Stripe and Pusher integrations | `app/`, `components/`, `lib/` |
| **Quality & testing** | ESLint + production build as a CI gate on every PR; a three-phase launch review (QA & security fixes → theme & WCAG 2.1 AA → security hardening & error masking); manual end-to-end checks against the live deployment | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) |
| **Deployment** | Vercel (production = `main`), Neon serverless PostgreSQL, Prisma migrations, environment-based secrets with a committed template | [`.env.example`](.env.example) |
| **Documentation** | This README, the specification, environment template, and contributor/agent rules | [`SPECS.md`](SPECS.md) · [`AGENTS.md`](AGENTS.md) |

### Risk register

| Risk | Impact | Mitigation |
| :--- | :--- | :--- |
| Two customers buy the last item at once | Overselling, negative stock | Order placement runs in a single `db.$transaction` that verifies and decrements stock atomically |
| Client tampers with the price or total | Under-payment | Stripe Payment Intent amount is calculated **server-side** from the DB order total; line totals recalculated on the server |
| Forged or replayed Stripe webhooks | Orders marked paid without payment | Raw-body **signature verification** plus idempotency locks in `/api/payment/webhook` |
| Rapid cart clicks resolve out of order | Stale quantities, items disappearing from cart | 400ms debounce + per-item `syncVersion` counter; atomic merge into the live SWR cache (see Highlights) |
| Unauthorized access to admin or another user's data | Data leak / tampering | `proxy.js` route protection, `withAuth` / `withAdmin` guards and ownership checks on every API; private Pusher channels authorized against the session |
| Internal errors leak stack traces | Information disclosure | Errors are logged server-side and masked as generic 500 responses |
| Secrets committed to the repo | Credential compromise | All keys read from environment variables; `.env*` gitignored, only `.env.example` committed |
| Real-time connection drops | Stale order status | Orders page detects when Pusher is offline and falls back to 15-second HTTP polling |

### Quality checks

| Check | How | Result |
| :--- | :--- | :--- |
| Static analysis | ESLint (`eslint-config-next` core-web-vitals) in CI | ✅ 0 errors |
| Production build | `next build` in CI on every PR to `develop` / `main` | ✅ Passing |
| Access control | Admin API requested without a session on the live site | ✅ `403 Forbidden` |
| Live smoke test | Home, shop, login pages and public product/category APIs on the live site | ✅ All `200 OK` with data |
| Automated unit / E2E tests | — | Not yet implemented — next on the roadmap |

---

## 💡 Engineering Highlights

### 1. Debounced Optimistic UI & Race-Condition Prevention
*Challenge:* Rapidly clicking `+` / `-` buttons on cart items can cause out-of-order network responses, resulting in UI jitter or stale server data overwriting the latest user action.  
*Solution:*
- Configured local SWR cache updates with `{ revalidate: false }` for instant 60fps responsiveness.
- Implemented a 400ms debounce buffer per cart item with an incremental `syncVersion` counter so older in-flight requests never bounce back or overwrite newer clicks.

### 2. Real-Time Event Architecture with Pusher Channels
*Implementation:*
- Used **Pusher Channels** (a managed cloud real-time event service) to publish server events directly to client browsers without manual page reloading.
- **Private Channels (`private-user-{userId}`):** Syncs customer order status updates securely.
- **Private Admin Channel (`private-admin`):** Dispatches live order notifications, low-stock warnings, and sound alerts to bakery staff.
- **Public Channel (`products`):** Updates stock availability on the customer catalog live.

### 3. Query-Optimized Analytics via PostgreSQL Raw SQL
- Instead of pulling thousands of records into memory and computing aggregates on the Node.js server, the analytics API executes native PostgreSQL queries (`$queryRaw`) utilizing composite database indexes (`@@index([categoryId, isAvailable])`, `@@index([userId, status, createdAt])`).

### 4. Security & Accessibility Hardening
- **Route Protection:** Role-based protection in `proxy.js` (Next.js 16's replacement for middleware) for `/admin/*`, customer account pages and `/api/*`.
- **Error Masking:** Database and internal runtime stack traces are masked into generic 500 error responses with server-side error logging.
- **WCAG 2.1 AA Compliance:** Accessible modal dialogs (`role="dialog"`, `aria-modal="true"`, `Escape` key listeners) and high-contrast color tokens.

---

## 🔑 Try the Demo

| Area | How to access | What you can do |
| :--- | :--- | :--- |
| **Storefront** | [Register](https://the-crumbs-bice.vercel.app/register) or sign in with Google | Browse, cart, Stripe checkout, live order tracking, order history |
| **Admin dashboard** | Private (protects customer data). See the admin screenshots at the top of this README. | Live order alerts, analytics charts, product/category/order management |

> **Stripe test mode:** pay with card `4242 4242 4242 4242`, any future date (e.g. `12/34`) and CVC `123`. No real money is charged.

---

## 🚀 Local Setup & Getting Started

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Amm2049/the_crumbs.git
cd the_crumbs
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your keys:
```bash
cp .env.example .env.local
```

### 3. Database Setup & Seeding
```bash
# Apply the versioned migrations to your PostgreSQL database
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# Seed initial categories, products, and admin user
# (set SEED_ADMIN_PASSWORD in .env first; see .env.example)
node prisma/seed.js
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Quality Checks (same as CI)
```bash
npm run lint
npm run build
```

---

## 🌿 Git Workflow

This project adheres to **Git Flow**:
- `main` — Production branch (deployed on Vercel).
- `develop` — Active integration branch.
- `feature/*` — Feature branches branched off and merged back into `develop`.

---

## 👤 My Role

**Solo project — Aung Myo Min.** I owned every stage end to end:

- **Product & requirements:** defined the features, wrote and maintained the specification.
- **Architecture & design:** chose the stack, designed the database schema, API layer and real-time channel model.
- **Implementation:** built the storefront, admin dashboard, REST API, Stripe payments and Pusher real-time features.
- **Quality:** ran the launch review (QA, accessibility, security hardening), fixed race conditions, set up CI.
- **Operations:** deployed to Vercel with Neon PostgreSQL, managed migrations, environments and secrets.
- **Code review:** reviewed every change merged into the codebase.

---

## 📄 License

[MIT](LICENSE) © 2026 Aung Myo Min
