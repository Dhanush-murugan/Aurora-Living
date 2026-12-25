# PROJECT REPORT — Aurora Living (Client Project 001)

## 1. Architecture & Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| Framework | **Next.js 15 (App Router) + TypeScript** | Unified SSR/CSR storefront + Node.js API Route Handlers, strong SEO, clean type sharing |
| Styling & Motion | **Tailwind CSS v4 + Framer Motion** | Exact design token mapping (`#F5F1E8`, `#D8C7AE`, `#B89B62`, `#242424`, `#FFFFFF`), calm luxury transitions |
| Database & ORM | **Prisma ORM** (SQLite dev / PostgreSQL-ready) | Strongly-typed relational schema, clean migrations, instant zero-config local execution, 1-line switch to Supabase PostgreSQL |
| Auth & Sessions | **bcryptjs + HMAC-SHA256 HTTP-only Cookies** | Zero external lock-in, salted password hashes, timing-safe cookie signature checks, live `isActive` DB verification |
| Validation | **Zod** | Strict server-side request validation on all public, customer, checkout, and admin endpoints |
| Payments | **Razorpay + Server-side HMAC Verification** | Real Razorpay Order API integration when live/test keys are configured; deterministic Test Mode Sandbox Simulator for offline/demo review |
| Charts | **Recharts** | Responsive Monthly/Weekly revenue & best-seller analytics |

> **Why Next.js Unified API instead of a separate Express.js server?**  
> For a single-storefront web build within a 35-day simulation timeline, Next.js API Route Handlers remove CORS overhead, avoid split-hosting cost, and share Zod validation schemas & TypeScript types end-to-end. A standalone Express API can be extracted later if Aurora Living builds native iOS/Android apps.

---

## 2. Database Schema Overview (`prisma/schema.prisma`)

18 relational models covering full commerce & CMS operations:
- **Identity:** `User`, `Address`
- **Catalog:** `Category`, `Product`, `ProductImage`, `ProductVariant`, `Review`
- **Shopping:** `CartItem`, `WishlistItem`
- **Orders & Fulfilment:** `Order`, `OrderItem`, `OrderStatusEvent`
- **Marketing & Content:** `Coupon`, `Banner`, `BlogPost`, `NewsletterSubscriber`, `ContactMessage`, `EmailLog`

---

## 3. Security Controls Implemented

1. **Password Hashing:** `bcryptjs` with salt rounds (`10`). Plaintext passwords are never stored or returned.
2. **Signed HTTP-only Sessions:** Cookies are `httpOnly`, `SameSite=Lax`, `secure` in production, and HMAC-SHA256 verified with `crypto.timingSafeEqual`.
3. **Server-Side RBAC:** Every `/api/admin/*` route enforces `requireAdmin()`, returning `401` if unauthenticated and `403` for customer accounts.
4. **Customer Order Isolation (IDOR Protection):** `/api/orders/[id]` and `/api/account/orders` strictly scope queries to `session.userId` (unless `ADMIN`). `/api/orders/track` requires matching email or owner session.
5. **Server-Side Pricing & Coupon Recalculation:** `/api/orders/checkout` ignores client prices—fetching authoritative variant prices, stock, coupon rules, 18% GST, and shipping directly from the database inside a transaction.
6. **Payment Signature Verification:** `/api/orders/verify-payment` verifies Razorpay HMAC SHA-256 signatures before marking an order `PAID` and decrementing inventory.
7. **Input Validation:** All endpoints validate input shapes with Zod.
8. **Environment Isolation:** Secrets live strictly in `.env` (gitignored); `.env.example` provides safe template keys.

---

## 4. Complete Route Inventory

### Storefront Pages (18 Required + Utility)
`/` · `/shop` · `/categories` · `/categories/[slug]` · `/product/[slug]` · `/search` · `/wishlist` · `/cart` · `/checkout` · `/login` · `/register` · `/forgot-password` · `/account` · `/track-order` · `/about` · `/contact` · `/faq` · `/blog` · `/blog/[slug]` · `/privacy-policy` · `/terms`

### Admin Dashboard
`/admin` — Overview (KPIs + Charts + Low Stock + Email Log), Products CRUD, Orders Management, Customers Management, Marketing (Coupons + Banners), Reports & CSV Export.

---

## 5. Known Dependencies & Pre-Launch Transparency Checklist

In accordance with Client Condition #2 (no hidden gaps), the following require real business assets/credentials before accepting live customer money:
1. **Razorpay Live Keys & KYC:** Add `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `NEXT_PUBLIC_RAZORPAY_KEY_ID` to production environment variables.
2. **Transactional Email Provider:** Add `RESEND_API_KEY` and verify `EMAIL_FROM` domain DNS records.
3. **Production Database:** Switch Prisma provider to `postgresql` (Supabase/Neon/RDS) and run migrations.
4. **Real Photography:** Replace placeholder reused shots with dedicated studio photography for every SKU. (7 bespoke generated interior photos currently anchor the storefront in `public/images/`.)
5. **Legal Review:** Review Privacy Policy & Terms with qualified legal counsel for Indian e-commerce compliance.
6. **Security Dependency Note:** `npm install` reported an advisory for `next@15.2.4` (CVE-2025-66478); upgrade `next` to the latest patched 15.x release prior to public production hosting.

---

## 6. AI Tools Transparency Note

AI tools were used to accelerate initial boilerplate scaffolding, layout prototyping, seed data drafting, and bespoke editorial concept photography. All database relations, API contracts, security controls, payment verification logic, and UI tokens have been reviewed and structured cleanly so the codebase is transparent, maintainable, and fully explainable during client review.
