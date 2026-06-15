# 🏠 RentEase — Furniture & Appliance Rental Platform

A production-quality, full-stack rental platform built with **React + Vite**, **Node.js/Express**, and **PostgreSQL**.

---

## 🎯 Features

### Customer
- Browse products with **advanced filtering** (category, price, brand, availability)
- Persistent **shopping cart** with rental duration selection
- **3-step checkout** (address → delivery date → payment)
- **Active rental management** — extend, request return
- **Maintenance ticket** submission with admin responses
- **Profile management** with password change

### Admin
- **Analytics dashboard** with 8 KPI cards + 4 Chart.js visualizations
- **Product CRUD** with Cloudinary image upload
- **Rental lifecycle management** with state machine
- **User management** with enable/disable controls
- **Maintenance ticket** triage and response system
- **Order tracking**

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS v3 |
| State | Context API (Auth + Cart) |
| Forms | React Hook Form |
| Charts | Chart.js + react-chartjs-2 |
| HTTP | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL + raw SQL (`pg`) |
| Auth | JWT (customer + admin) |
| Images | Cloudinary + Multer |
| Deployment | Docker + Docker Compose |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- (Optional) Docker

### 1. Clone & Install

```bash
# Backend
cd server
npm install
cp .env.example .env
# Fill in .env values

# Frontend
cd ../client
npm install
```

### 2. Database Setup

```bash
cd server
node src/db/migrate.js    # Apply schema
node src/db/seed.js       # Load demo data
```

### 3. Run Development Servers

```bash
# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm run dev
```

Frontend runs at **http://localhost:3000**  
Backend API runs at **http://localhost:5000**

---

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Stop
docker-compose down
```

Services:
- Frontend: http://localhost:80
- Backend: http://localhost:5000
- PostgreSQL: localhost:5432

---

## 🧪 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Customer | arjun@example.com | User@123 |
| Admin | admin@rentease.com | Admin@123 |

---

## 📁 Project Structure

```
Demo/
├── client/                    # React + Vite frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   │   ├── charts/        # Chart.js wrappers
│   │   │   ├── common/        # Navbar, Footer, Modal, etc.
│   │   │   ├── dashboard/     # KPI card components
│   │   │   └── product/       # Product card, filters
│   │   ├── context/           # AuthContext, CartContext
│   │   ├── pages/
│   │   │   ├── admin/         # Admin dashboard & management
│   │   │   ├── customer/      # Dashboard, rentals, maintenance
│   │   │   └── public/        # Home, products, auth
│   │   ├── routes/            # Route guards
│   │   ├── services/          # Axios API service layer
│   │   └── utils/             # Formatters, constants
│   ├── vercel.json            # Vercel deployment
│   └── nginx.conf             # Docker/nginx config
│
├── server/                    # Express.js backend
│   ├── src/
│   │   ├── config/            # DB pool, Cloudinary
│   │   ├── controllers/       # Request handlers
│   │   ├── db/
│   │   │   ├── migrations/    # SQL schema (001_init.sql)
│   │   │   ├── queries/       # Raw SQL queries
│   │   │   ├── migrate.js     # Migration runner
│   │   │   └── seed.js        # Demo data seeder
│   │   ├── middlewares/       # Auth, admin, upload
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic
│   │   └── utils/             # JWT, helpers
│   └── render.yaml            # Render.com deployment
│
└── docker-compose.yml         # Full-stack Docker orchestration
```

---

## ☁️ Deployment

### Frontend → Vercel
1. Push `client/` to a GitHub repo
2. Import in Vercel
3. Set `VITE_API_URL` environment variable to your backend URL
4. Deploy

### Backend → Render
1. Push `server/` to a GitHub repo
2. Create a new **Web Service** using `server/render.yaml`
3. Add environment variables (Cloudinary, etc.)
4. Deploy

---

## 🔒 Security

- **bcrypt** (12 rounds) password hashing
- **JWT** authentication with separate customer/admin tokens
- **Helmet.js** security headers
- **Rate limiting** on auth endpoints (10 req/15 min)
- **Input validation** with `express-validator`
- **CORS** restricted to configured origin
- Non-root Docker user
- Parameterized SQL queries (no SQL injection)
