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
- **Profile management** with password change and instant profile picture upload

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

## 🔑 Environment Variables Configuration

To run this application locally or in production, you must set up the following environment variables:

### Frontend (`client/.env`)
```env
VITE_API_URL=http://localhost:5000/api  # Your Backend API base URL
```

### Backend (`server/.env`)
```env
PORT=5000
NODE_ENV=development                    # set to 'production' on Render
DATABASE_URL=your_postgres_connection_string
JWT_SECRET=your_secure_jwt_secret_key
JWT_EXPIRES_IN=7d

# Cloudinary Credentials (For image uploads)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

---

## 🚀 Local Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+ or Neon.tech cloud database

### 1. Clone & Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Database Setup

Create a PostgreSQL database and add its connection string as `DATABASE_URL` in `server/.env`. Then run:

```bash
cd server
npm run migrate      # Create database tables and schema
npm run seed         # Populate database with default products, admin, and test users
node update_images.js  # Apply high-quality verified images to products
```

### 3. Run Development Servers

```bash
# Terminal 1 - Start Backend API
cd server
npm run dev

# Terminal 2 - Start Frontend Client
cd client
npm run dev
```

* Frontend runs at **http://localhost:5173**  
* Backend API runs at **http://localhost:5000**

---

## 🧪 Default Test Credentials

| Role | Email | Password |
|------|-------|----------|
| **Customer** | `arjun@example.com` | `User@123` |
| **Admin** | `admin@rentease.com` | `Admin@123` |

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
│   ├── render.yaml            # Render.com deployment config
│   └── update_images.js       # Synchronizes product images in database
```

---

## ☁️ Production Deployment

### 1. Database (Neon.tech)
1. Sign up on Neon.tech and create a PostgreSQL project.
2. Copy the Connection String.

### 2. Backend (Render.com)
1. Create a new **Web Service** and connect your GitHub repository.
2. Set the **Root Directory** to `server`.
3. Set the build command to `npm install && npm run migrate`.
4. Set the start command to `npm start`.
5. Add the environment variables from the `server/.env` configuration (e.g. `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_*`).
6. Deploy and copy your backend URL.

### 3. Frontend (Vercel)
1. Import your project in Vercel.
2. Set the **Root Directory** to `client`.
3. Add the `VITE_API_URL` environment variable pointing to your backend API URL (e.g. `https://your-api.onrender.com/api`).
4. Deploy.

---

## 🔒 Security Features

- **bcrypt** (12 rounds) secure password hashing
- **JWT** authentication with separate customer/admin tokens
- **Helmet.js** security headers
- **Rate limiting** on authentication endpoints to prevent brute force
- **Input validation** with `express-validator`
- **CORS** restricted to configured client origin (`CLIENT_URL`)
- Fully parameterized SQL queries to protect against SQL Injection
