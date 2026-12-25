# Aurora Living — Luxury Minimalist E-Commerce Platform

**Client Project – 001 (Self-Initiated Client Simulation)**  
**Client:** Varsha — Founder & CEO, Aurora Living  
**Developer:** Dhanush  

A full-stack, production-grade minimalist e-commerce storefront and Admin Dashboard built with **Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Prisma ORM, and Recharts**, strictly anchored in Aurora Living's brand palette (`#F5F1E8`, `#D8C7AE`, `#B89B62`, `#242424`, `#FFFFFF`).

---

## Quick Start (Local Setup)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (copy .env.example to .env if needed)
cp .env.example .env

# 3. Generate Prisma client, push schema to SQLite DB, and seed realistic catalog & orders
npm run db:setup

# 4. Run development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Demo Credentials

| Role | Email | Password | Access |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@auroraliving.in` | `Admin@123` | Full Admin Dashboard (`/admin`) |
| **Customer 1** | `customer@auroraliving.in` | `Customer@123` | Account, saved addresses, order history |
| **Customer 2** | `priya@example.com` | `Customer@123` | Separate customer (for IDOR isolation testing) |

### Active Promotional Codes
- `AURORA10` — 10% off orders above ₹5,000 (up to ₹4,000)
- `WELCOME1500` — Flat ₹1,500 off orders above ₹12,000
- `FESTIVE15` — 15% off orders above ₹15,000 (up to ₹7,500)

---

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Generate Prisma client & build production bundle |
| `npm run start` | Start production server |
| `npm run db:push` | Push Prisma schema changes to database |
| `npm run db:seed` | Re-run idempotent seed script |
| `npm run db:setup` | Run `generate`, `db:push`, and `db:seed` |

---

## Switching from Local SQLite to Supabase / PostgreSQL

1. Open `prisma/schema.prisma` and change `provider = "sqlite"` to `provider = "postgresql"`.
2. Set `DATABASE_URL` in `.env` (or Vercel Environment Variables) to your Supabase PostgreSQL connection string.
3. Run `npx prisma db push && npx tsx prisma/seed.ts`.

---

## Razorpay & Email Integration Notes

- **Razorpay Test/Live Mode:** When `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are unset in `.env`, Checkout launches a built-in **Test Mode Sandbox Simulator** allowing you to test **UPI, Card, Net Banking**, **Payment Success**, and **Payment Failure** flows—all verified server-side.
- **Order Confirmation Emails:** When `RESEND_API_KEY` is configured, confirmation emails send via Resend. Otherwise, outgoing emails are safely recorded in the `EmailLog` database table and visible inside **Admin Dashboard → Overview → Order Confirmation Emails**.
- **WhatsApp Concierge:** Configure `NEXT_PUBLIC_WHATSAPP_NUMBER` in `.env`.

See [PROJECT_REPORT.md](./PROJECT_REPORT.md) and [USER_GUIDE.md](./USER_GUIDE.md) for full technical documentation and client walkthrough.
