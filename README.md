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
- **Profile management** with password change and profile pic upload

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
| Deployment | Vercel (Frontend) + Render.com (Backend) + Neon.tech (Database) |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ or Neon.tech cloud database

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
│   └── vercel.json            # Vercel deployment config
│
├── server/                    # Express.js backend
│   ├── src/
│   │   ├── config/            # DB pool, Cloudinary config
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
│   └── render.yaml            # Render.com deployment config
```

---

## ☁️ Deployment

### Frontend → Vercel
1. Push your repository to GitHub.
2. Go to Vercel and import your project.
3. Set the **Root Directory** to `client`.
4. Add the `VITE_API_URL` environment variable pointing to your backend URL (e.g. `https://rentease-api.onrender.com/api`).
5. Deploy.

### Backend → Render
1. Go to Render and create a new **Web Service**.
2. Connect your GitHub repository.
3. Set the **Root Directory** to `server`.
4. Set the build command to `npm install && npm run migrate`.
5. Set the start command to `npm start`.
6. Add the environment variables (e.g. `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*`).
7. Deploy.

---

## 🔒 Security

- **bcrypt** (12 rounds) password hashing
- **JWT** authentication with separate customer/admin tokens
- **Helmet.js** security headers
- **Rate limiting** on auth endpoints (10 req/15 min)
- **Input validation** with `express-validator`
- **CORS** restricted to configured origin
- Parameterized SQL queries (protects against SQL injection)
