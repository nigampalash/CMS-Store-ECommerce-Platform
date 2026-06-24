# CMS Store - Official City Montessori School eCommerce Platform

A premium, production-ready full-stack eCommerce platform designed for **City Montessori School (CMS), Lucknow**, named **CMS Store**. The platform supports Parents, Students, Campus Admins, and Super Admins, providing advanced AI features (sizing recommender, chatbot assistant, NLP search parser), online Razorpay payments, transactional notifications, and containerized Docker environments.

---

## 🚀 Quick Start (Local Run)

The entire platform is orchestrated to run locally with zero manual code modifications.

### 1. Prerequisites
- Docker & Docker Compose installed.
- Node.js (v18+) & npm (optional, for local testing without containers).

### 2. Launch Services
From the root project directory, run:
```bash
docker-compose up --build
```
This boots up all services on the following local ports:
- **Parent & Student Storefront**: [http://localhost:5340](http://localhost:5340) (Routed by Nginx to port 3000)
- **Admin Control Panel**: [http://localhost:5340/admin](http://localhost:5340/admin) (Routed by Nginx to port 3001)
- **Express Backend API**: [http://localhost:5340/api](http://localhost:5340/api) (Routed by Nginx to port 5000)
- **PostgreSQL Database**: Port `5432`
- **Redis Cache**: Port `6379`

### 3. Database Migration & Seeding
Once the PostgreSQL container is running, execute migrations and seed mock products (uniforms, bags, bottles, shoes, stationery) by running:
```bash
# Inside the backend container or from host if you have node installed:
cd backend
npm install
npx prisma migrate dev --name init
npm run db:seed
```

---

## 🔑 Test Credentials (Seeded Users)

Use these accounts to explore role capabilities on both [http://localhost:5340](http://localhost:5340) (Storefront) and [http://localhost:5340/admin](http://localhost:5340/admin) (Admin panel):

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@cms.com` | `admin123` | Global analytics, coupons, catalog editor, all campuses logs |
| **Campus Admin** | `gomtiadmin@cms.com` | `admin123` | Restocks & order dispatch for Gomti Nagar Campus counter |
| **Parent** | `parent@cms.com` | `parent123` | Link child profiles, book trial counters, order uniforms |
| **Student** | `student@cms.com` | `student123` | Browse catalog, select sizes, checkout, track order status |

---

## 🛠️ Technology Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion, Redux Toolkit, Axios.
- **Admin Panel**: React (Vite SPA), TypeScript, Tailwind CSS, Recharts, Lucide.
- **Backend API**: Node.js, Express.js, TypeScript, JWT (Auth & Refresh tokens), Helmet security, Rate Limiter.
- **Database & ORM**: PostgreSQL, Prisma ORM.
- **Caching & Sessions**: Redis.
- **Reverse Proxy routing**: Nginx.
- **AI Integrations**: Gemini API (Size recommender, Chatbot RAG, Search parser).
- **External Services**: Razorpay (Payments), Resend (Emails), Twilio (SMS), Firebase (Push).

---

## 🤖 AI Capabilities (Gemini API Integration)

1. **Smart Sizing Recommender (`POST /api/ai/size-recommendation`)**:
   - Takes age, height (cm), weight (kg), gender, and class.
   - Calculates the corresponding uniform size (XS, S, M, L, XL) using CMS reference charts.
2. **AI Natural Language Search (`GET /api/ai/search?query=...`)**:
   - Parses human queries (e.g. *"I want a blue bottle under 500"*).
   - Generates structured SQL filters (category: Bottles, color: Blue, price <= 500) and returns products.
3. **RAG-based Chatbot Assistant (`POST /api/ai/chat`)**:
   - Stateful dialog panel.
   - Answers questions regarding campus locations, sizing guides, return policies, and shipping durations using injected CMS store FAQs context.
4. **Resilient Fallback Mode**:
   - If `GEMINI_API_KEY` is not present, all endpoints fall back to deterministic rule-based algorithms, regex checks, and local keyword matching, guaranteeing 100% operational uptime.

---

## 📦 Project File Structure

```
cms-store/
├── docker-compose.yml       # Orchestrates postgres, redis, backend, frontend, admin, nginx
├── README.md                # General and quick start documentation
├── package.json             # Root monorepo descriptor
│
├── nginx/                   # Nginx reverse proxy gateway
│   ├── Dockerfile
│   └── default.conf         # Proxy routing rules
│
├── backend/                 # Express REST API & Prisma Schema
│   ├── prisma/
│   │   ├── schema.prisma    # DB schemas and enums
│   │   └── seed.ts          # Seed products, users and logs
│   ├── src/
│   │   ├── server.ts        # Entrypoint
│   │   ├── app.ts           # Configurations
│   │   ├── controllers/     # Route controller actions (auth, orders, ai)
│   │   ├── routes/          # Express route bindings
│   │   ├── services/        # Service integrations (gemini, razorpay, resend)
│   │   └── middleware/      # JWT auth verification & RBAC check
│   └── Dockerfile
│
├── admin/                   # React + Vite admin panel
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx          # Private routes and Layout binder
│   │   ├── components/      # Sidebar, Header, Recharts visual graphs
│   │   └── pages/           # Dashboard stats, product list, logs adjustment
│   └── Dockerfile
│
└── frontend/                # Next.js 15 parent and student storefront
    ├── src/
    │   ├── app/             # Page layouts and route endpoints
    │   ├── components/      # Sizing guides, cart counters, Chatbot widget
    │   ├── store/           # Redux Toolkit slices
    │   └── services/        # Axios API fetchers (coordinating SSR and Client)
    └── Dockerfile
```

---

## 🌐 Production Deployment Guide

### Database (Supabase)
1. Register a PostgreSQL database on Supabase.
2. Copy the Connection String and set it as `DATABASE_URL` in production backend environment variables.

### Payments (Razorpay)
1. Register a merchant account on Razorpay.
2. Set API credentials `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in environment variables.

### Notifications & Emails
1. Get a Resend API key for emailing invoice drafts. Set `RESEND_API_KEY`.
2. Get Twilio credentials (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`) for SMS.

### Frontend Deployment (Vercel)
1. Push `frontend/` to GitHub.
2. Bind GitHub repository to Vercel. Set Environment Variables:
   - `NEXT_PUBLIC_API_URL` -> URL of production backend API.
   - `NEXT_SERVER_API_URL` -> URL of production backend API.

### Backend Deployment (Railway or Render)
1. Connect `backend/` to Railway.
2. Add Redis plugin on Railway. Set environment configurations:
   - `DATABASE_URL` (Supabase connection)
   - `REDIS_URL` (Railway redis connection)
   - `GEMINI_API_KEY` (Gemini API token)
   - `JWT_SECRET`
