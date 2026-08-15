# ⚡ SportsGear — Pro Performance Sports E-Commerce Platform

A modern, high-performance, full-stack **Sports Items E-Commerce Website & Admin Management Dashboard** built with **React.js, Vite, Redux Toolkit, Python, Django, Django REST Framework, SimpleJWT, and PostgreSQL/SQLite**.

---

## 🌟 Key Highlights & Features

### 🛒 Customer E-Commerce Storefront
- **Dynamic Athletic Home Page**:
  - Hero banner with action callouts ("*Gear Up. Play Better. Perform Your Best.*") and quick athletic metrics.
  - Featured sports categories with product counts and hover animations.
  - Live flash deal countdown timer with promo codes.
  - Best sellers and fresh season arrivals grids.
  - Authorized global brand showcase (Nike, Adidas, Puma, Wilson, Yonex, Under Armour, Asics, etc.).
  - Customer review testimonials.
- **Product Catalog & Advanced Multi-Filter**:
  - Live search with debounced autocomplete suggestions.
  - Filter by Sport Category, Brand, Price Slider, Available Sizes, Colors, Minimum Star Ratings, and In-Stock Only.
  - Sort by Price (Low/High), Customer Rating, Newest Arrivals, or Product Name.
  - Grid & List view toggles with pagination.
- **Product Details & Gallery**:
  - Multi-image gallery with zoom and responsive thumbnail carousel.
  - Real-time stock status indicator.
  - Available Sizes & Colors selector with instant price and savings calculation.
  - Technical specifications table.
  - Verified customer reviews with 1–5 star ratings distribution breakdown and interactive review submission modal.
  - Related product recommendations.
- **Shopping Cart & Wishlist**:
  - Cart table with quantity modifiers, remove item, and free shipping progress meter.
  - Coupon redemption engine with instant percentage/flat discount calculation.
  - Wishlist with one-click "Move to Cart".
- **Multi-Step Checkout & Order Fulfillment**:
  - **Step 1**: Delivery address selection from saved address book or custom form.
  - **Step 2**: Order review and discount verification.
  - **Step 3**: Payment method selection (Cash on Delivery, Simulated Razorpay, Simulated Stripe 256-bit encryption).
  - **Step 4**: Interactive confirmation celebration with confetti and order summary.
- **Customer Dashboard & Live Order Tracking**:
  - Profile management (First/Last name, phone, bio, gender, birth date).
  - Address book CRUD with default address switcher.
  - Security and password change.
  - Order history with interactive 7-stage delivery timeline modal (`Pending` &rarr; `Confirmed` &rarr; `Processing` &rarr; `Packed` &rarr; `Shipped` &rarr; `Out for Delivery` &rarr; `Delivered`).

### 🛡️ Admin Management Dashboard
- **Executive Analytics & KPI Overview**:
  - Total Gross Revenue ($), Total Orders, Registered Athletes/Customers, Active Products, Pending Dispatches, Completed Orders, and Low Stock alerts (&le; 5 units).
  - 6-Month Monthly Sales and Revenue bar chart.
  - Top-selling gear breakdown and recent orders feed.
- **Product & Inventory Management**:
  - Product catalog table with search and stock filtering.
  - Add/Edit product modal with image uploads/URLs, automated SKU generation, size/color variant chips, pricing, discounts, and inventory control.
- **Sports Category Management**:
  - Create, update, toggle active status, and attach imagery for sport disciplines.
- **Order Management**:
  - Filter orders by status, inspect customer shipping details, update fulfillment statuses along the timeline, and assign courier tracking numbers.
- **Customer Account Management**:
  - Inspect customer spend, order counts, and toggle account activation.
- **Promo Coupon Engine**:
  - Create and configure percentage or fixed discounts, minimum cart values, usage limits, and expiration dates.
- **Review Moderation**:
  - Approve, hide, or delete customer ratings and feedback.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, Redux Toolkit, React-Redux, React Router DOM v6, Axios, Lucide React, React Icons, Canvas Confetti |
| **Backend** | Python 3.10+, Django 5, Django REST Framework, SimpleJWT Authentication, Django Filter, WhiteNoise, Pillow, dj-database-url |
| **Database** | PostgreSQL / SQLite (production-ready via `DATABASE_URL`) |
| **Styling** | Custom Bespoke Athletic Design System with CSS variables, Glassmorphism, Google Fonts (`Outfit`, `Plus Jakarta Sans`, `Rajdhani`) |

---

## ⚡ Quick Start & Setup

### 1. Backend Setup
```bash
cd backend

# Create virtual environment (optional)
python -m venv venv
venv\Scripts\activate   # On Windows (or source venv/bin/activate on Linux/Mac)

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed rich database with sports gear, categories, users, coupons, and orders
python seed_data.py

# Start Django development server (runs on port 8000)
python manage.py runserver 127.0.0.1:8000
```

### 2. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start Vite development server (runs on port 5173)
npm run dev
```

Visit the app at: **`http://localhost:5173/`**  
Django REST API endpoints at: **`http://localhost:8000/api/`**  
Django Admin interface at: **`http://localhost:8000/admin/`**

---

## 🔑 Demo Login Credentials

The database includes pre-configured demo users for instant testing:

| Role | Email | Password | Access |
|---|---|---|---|
| **Store Admin** | `admin@sportsgear.com` | `admin123` | Full Customer Store + Admin Portal (`/admin/dashboard`) |
| **Customer 1** | `john@example.com` | `customer123` | Customer Store, Saved Addresses, Order History |
| **Customer 2** | `sarah@example.com` | `customer123` | Customer Store, Saved Wishlist, Orders |

> 💡 **Tip**: On the `/login` page, you can use the **1-Click Demo Buttons** to log in as Admin or Customer instantly without typing!

---

## 🎟️ Active Demo Coupons

Enter these coupon codes in your shopping cart or checkout:
- **`SPORT20`**: 20% off orders over $40 (up to $50 max discount)
- **`SUMMER50`**: $50 flat discount on orders over $150
- **`WELCOME10`**: 10% off all orders over $20
- **`PROGEAR`**: 15% off orders over $60

---

## 📡 REST API Summary

### Authentication (`/api/auth/`)
- `POST /api/auth/register/` — Register new customer account & obtain JWT tokens
- `POST /api/auth/login/` — Login and receive access & refresh tokens
- `POST /api/auth/refresh/` — Refresh expired JWT access token
- `GET /api/auth/profile/` — Get authenticated user details & bio
- `PUT /api/auth/profile/` — Update profile info
- `POST /api/auth/change-password/` — Change password

### Products & Categories (`/api/`)
- `GET /api/products/` — List catalog products with search, category, brand, price, rating & stock filters
- `GET /api/products/{id_or_slug}/` — Product details with gallery, variants & rating breakdown
- `GET /api/products/featured/` — Featured homepage products
- `GET /api/products/trending/` — Trending products
- `GET /api/products/new_arrivals/` — New season arrivals
- `GET /api/products/{id_or_slug}/related/` — Related category products
- `GET /api/products/suggestions/?q=` — Fast autocomplete suggestions
- `GET /api/categories/` — List active categories
- `GET /api/brands/` — List sports brands
- `POST /api/products/{id}/reviews/` — Post customer review & star rating

### Cart & Wishlist (`/api/`)
- `GET /api/cart/` — Get user or session cart items
- `POST /api/cart/items/` — Add product with size and color to cart
- `PATCH /api/cart/items/{id}/` — Update item quantity
- `DELETE /api/cart/items/{id}/` — Remove item from cart
- `GET /api/wishlist/` — Get customer wishlist
- `POST /api/wishlist/` — Toggle item in wishlist
- `POST /api/wishlist/{id}/move-to-cart/` — Move item from wishlist to cart

### Orders & Payments (`/api/`)
- `POST /api/orders/` — Create new order from cart or direct checkout
- `GET /api/orders/` — List customer order history
- `GET /api/orders/{id_or_number}/` — Get order status with live tracking info
- `POST /api/coupons/validate/` — Validate coupon code and compute discount
- `POST /api/payments/process/` — Verify simulated payment gateway

### Admin Portal APIs (`/api/admin/`)
- `GET /api/admin/dashboard/stats/` — Executive KPIs, sales graphs & inventory alerts
- `GET, POST /api/admin/products/` — Product catalog management CRUD
- `GET, PATCH /api/admin/orders/` — Order management & fulfillment timeline updater
- `GET, POST /api/admin/customers/` — Customer accounts & status toggle
- `GET, POST /api/admin/coupons/` — Promo coupon management CRUD
- `GET, POST /api/admin/reviews/` — Customer review moderation
