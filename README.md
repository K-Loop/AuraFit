# AURA FIT — E-Commerce & Custom Apparel Platform

A full-stack streetwear e-commerce website and custom T-shirt studio for **AURA FIT** (Tiruppur, Tamil Nadu, India).

## Tech Stack

- **Frontend:** React.js (JSX), Vite, Tailwind CSS v4, GSAP + ScrollTrigger, Lenis, Framer Motion, React Icons
- **Backend:** Node.js, Express, `node:sqlite` (SQLite3), JWT Authentication, Multer, Bcryptjs, Helmet, Express Rate Limit

## Features

- **Storefront Pages:** Home (`/`), Shop (`/shop`), Product Details (`/product/:slug`), Custom T-Shirt Studio (`/customize`), Printing Services (`/printing`), Our Story (`/about`), Contact (`/contact`), Cart (`/cart`), Checkout (`/checkout`), Customer Account & Order Tracker (`/account`)
- **Interactive T-Shirt Customizer:** Select color, garment type, size, front/back placement, upload artwork (PNG/JPG/WebP up to 5MB), adjust X/Y position and scale, add instructions, and add to bag.
- **Protected Admin Dashboard (`/admin`):** Real-time DB overview metrics, product & category CRUD with image upload, order status & payment management, custom print request viewer, live CMS editor (hero, promo, story, contact, footer, SEO), and enquiry/subscriber viewer.

## Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and update `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

3. **Run both Frontend & Backend in development:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api`
   - Admin Dashboard: `http://localhost:5173/admin`

4. **Production Build:**
   ```bash
   npm run build
   ```
   Outputs optimized static assets to `dist/`.

## API Endpoints Overview

- `GET /api/health` — API health check
- `GET /api/products` & `GET /api/products/:slug` & `GET /api/products/categories`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/auth/admin/login`, `GET /api/auth/admin/me`
- `POST /api/custom/upload`, `POST /api/custom/request`
- `POST /api/orders`, `POST /api/orders/verify-payment`, `GET /api/orders/track/:orderNumber`
- `POST /api/enquiries`, `POST /api/newsletter`
- `GET /api/content`
- `GET/POST/PUT/DELETE /api/admin/*` (Protected by `requireAdmin` JWT middleware)

## External Credentials & Production Checklist

1. **Payment Gateway (Razorpay):** Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `.env`. Without these, checkout operates in clearly labelled **Development Mode** and does not simulate real charges.
2. **Admin & JWT Secrets:** Replace `JWT_SECRET` and `ADMIN_PASSWORD` in `.env` before deploying.
3. **Shipping Rates:** Set `SHIPPING_CONFIGURED=true`, `SHIPPING_FLAT_RATE_INR`, and `FREE_SHIPPING_THRESHOLD_INR` when shipping rates are finalized.
4. **Photography Assets:** `public/assets/` is populated with 26 optimized `.webp` brand-matched apparel, printing workshop, blank T-shirt customization, lifestyle, and hero photographs (`products/product-01..12`, `printing/`, `customization/`, `lifestyle/`, `hero/`), plus official light/dark brand logos in `branding/`. You can swap in official studio shoots via the Admin Dashboard (`/admin`) or directly in `public/assets/`.
