# CodeAlpha E-Commerce Store (Task 1)

A complete, full-stack E-commerce web application featuring dynamic product listings, search & category filtering, product detail pages, shopping cart with persistent storage, user registration and login with JWT authentication, and end-to-end checkout/order processing with printable receipts and order history.

> Official CodeAlpha Internship Task: [www.codealpha.tech](https://www.codealpha.tech)
## 🌐 Live Demo

🔗 **Live Website:** [https://your-deployed-link.com](https://simple-e-commerce-website-zjk5.onrender.com) >
---

## 🌟 Key Features

### 1. Product Listings & Catalog
- **12+ Seeded Products** spanning Audio, Electronics, Fashion, Home & Office, and Accessories.
- **Search & Filter**: Real-time debounced keyword search, category filter pills with live counts, and sorting (Featured, Price Low-High, Price High-Low, Rating, Newest).
- **Interactive Product Cards**: Image zoom, discount tags, star ratings with review counts, stock warnings, and "Quick Add to Cart".

### 2. Product Details Page (`product.html?id=...`)
- Breadcrumb navigation and large high-resolution product photography.
- Detailed descriptions, highlighted feature bullet points, and stock counter.
- Quantity selector with maximum stock boundary validation.
- "Add to Cart" and "⚡ Buy Now" buttons.
- "Related Products" recommendation grid.

### 3. Shopping Cart System
- **Dual Experience**: Slide-over drawer accessible anywhere + full dedicated `/cart.html` page.
- Item quantity controls (`-`, quantity, `+`), instant item removal, and subtotal calculation.
- **Promo Coupon System**: Apply promo code **`CODEALPHA10`** for an instant 10% discount.
- **Free Shipping Threshold**: Dynamic progress indicator showing remaining amount needed for free shipping (orders over $50).
- Local storage persistence synchronized across tabs.

### 4. User Authentication & Accounts
- User Registration with password hashing using **`bcryptjs`**.
- User Login issuing secure **`jsonwebtoken`** (JWT) sessions.
- Pre-seeded Demo Customer (`demo@example.com` / `password123`) with one-click credential autofill.
- Dynamic navigation header displaying signed-in user name, dropdown menu, order history shortcut, and sign-out.

### 5. Checkout & Order Processing (`checkout.html`)
- Delivery details form (Full Name, Email, Phone, Street Address, City, State, ZIP).
- Pre-fills user details automatically if logged in.
- Multiple Payment Options:
  - Credit/Debit Card with live card input formatting and simulation.
  - Cash on Delivery (COD).
  - PayPal / Digital Wallet simulation.
- Live order breakdown (Subtotal, Discount, Estimated 8% Tax, Shipping, Grand Total).
- ACID-compliant SQLite transaction: decreases stock inventory and inserts order + item records.

### 6. Order Confirmation & Receipts (`order-confirmation.html?id=...`)
- Unique order reference number (e.g. `CA-ORD-849201`).
- Itemized receipt table with unit prices, quantities, and line totals.
- "🖨️ Print Receipt" button with print-optimized CSS stylesheet.

### 7. User Order History (`orders.html`)
- Lists all past orders placed by the user.
- Status badges (e.g. "Processing", "Shipped").
- Expandable item breakdown and direct link to view original receipts.

---

## 🛠️ Technology Stack

- **Backend**: Express.js (Node.js 24)
- **Database**: Relational SQLite using Node 24's native `node:sqlite` engine (`DatabaseSync`)
- **Authentication**: JWT (`jsonwebtoken`) & `bcryptjs`
- **Frontend**: HTML5, Modern CSS3 (Variables, Flexbox, Grid, Glassmorphism, Responsive design), Vanilla ES6 JavaScript (Fetch API, Custom Events)

---

## 🚀 Quick Start Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Seed Database
```bash
npm run seed
```
*(Pre-populates 12 rich products and demo customer account)*

### 3. Start the Server
```bash
npm start
```
Open your browser and navigate to:
**http://localhost:3000**

### 4. Run Automated Integration & E2E Tests
```bash
npm test
# Or run comprehensive verification:
node test/e2e-test.js
```

---

## 🔑 Demo Account Credentials

- **Email**: `demo@example.com`
- **Password**: `password123`
- **Admin**: `admin@codealpha.tech` / `adminpassword`
- **Promo Code**: `CODEALPHA10` (10% off)

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/products` | Query products (`category`, `search`, `sort`, `featured`) |
| `GET` | `/api/products/categories` | Get category list with item counts |
| `GET` | `/api/products/:id` | Get single product details + related products |
| `POST` | `/api/auth/register` | Register new user account |
| `POST` | `/api/auth/login` | Login user and issue JWT |
| `GET` | `/api/auth/me` | Get current authenticated user profile |
| `POST` | `/api/orders` | Process order, validate inventory, create receipt |
| `GET` | `/api/orders/:id` | Get order details & receipt |
| `GET` | `/api/orders/user/my-orders` | Get authenticated user's order history |
