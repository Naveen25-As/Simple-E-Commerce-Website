<div align="center">

# 🛒 CodeAlpha E-Commerce Store

### A Full-Stack E-Commerce Web Application

A complete shopping experience featuring product discovery, authentication, cart management, checkout, order processing, and order history.

<br>

<img src="https://img.shields.io/badge/Frontend-HTML%20%7C%20CSS%20%7C%20JavaScript-orange?style=for-the-badge" />
<img src="https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
<img src="https://img.shields.io/badge/Database-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" />
<img src="https://img.shields.io/badge/Authentication-JWT-blue?style=for-the-badge" />

<br><br>

[🌐 Live Demo](https://simple-e-commerce-website-zjk5.onrender.com) · [📡 API Documentation](#-api-endpoints) · [🚀 Installation](#-getting-started)

</div>

---

## 📌 Overview

CodeAlpha E-Commerce Store is a full-stack web application developed as part of the **CodeAlpha Internship Task**.

The application provides an end-to-end e-commerce experience, allowing users to browse products, search and filter items, manage shopping carts, authenticate accounts, place orders, and view order history.

The project combines a responsive frontend with a REST API backend and SQLite database to demonstrate full-stack development concepts, authentication, data persistence, and transactional order processing.

---

## ✨ Features

### 🛍️ Product Discovery

- Product catalog containing 12+ seeded products.
- Product categories including Audio, Electronics, Fashion, Home & Office, and Accessories.
- Real-time search with debouncing.
- Category filtering with item counts.
- Sorting by featured products, price, rating, and newest.
- Product cards featuring ratings, discounts, stock information, and quick cart actions.

### 📦 Product Details

- Dedicated product detail pages.
- Product descriptions and feature highlights.
- High-resolution product images.
- Stock availability information.
- Quantity selection with inventory validation.
- Add to Cart and Buy Now functionality.
- Related product recommendations.

### 🛒 Shopping Cart

- Persistent shopping cart using browser local storage.
- Cart drawer and dedicated cart page.
- Quantity management and item removal.
- Automatic subtotal calculation.
- Coupon code support.
- Dynamic free-shipping progress indicator.
- Cart synchronization across browser tabs.

### 🔐 Authentication & User Accounts

- User registration and login.
- Password hashing using `bcryptjs`.
- JWT-based authentication.
- Authenticated user profile retrieval.
- User-specific order history.
- Account dropdown and logout functionality.
- Demo account for testing.

### 💳 Checkout & Order Processing

- Delivery information form.
- Automatic customer detail pre-filling for authenticated users.
- Credit/debit card payment simulation.
- Cash on Delivery option.
- PayPal/digital wallet payment simulation.
- Automatic tax, discount, shipping, and total calculation.
- Inventory validation during checkout.
- Transaction-based order creation and inventory updates.

### 🧾 Order Confirmation & Receipts

- Unique order reference numbers.
- Itemized order summaries.
- Quantity, price, and line-total breakdowns.
- Printable receipts.
- Print-optimized receipt layouts.

### 📋 Order History

- User-specific order listing.
- Order status indicators.
- Expandable order details.
- Item breakdowns.
- Access to previous order receipts.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| **HTML5** | Web page structure and semantic markup |
| **CSS3** | Responsive styling, layouts, UI design, and visual effects |
| **JavaScript ES6+** | Frontend functionality and DOM interactions |
| **Node.js** | Backend runtime environment |
| **Express.js** | REST API and server-side routing |
| **SQLite** | Relational database and persistent storage |
| **Node.js `node:sqlite`** | Native SQLite database interface |
| **JWT** | Authentication and session token handling |
| **bcryptjs** | Password hashing |
| **Fetch API** | Frontend-to-backend communication |

---

## 🏗️ Application Architecture

The application follows a frontend-backend-database architecture.

```mermaid
flowchart TD
    A[User / Browser] --> B[Frontend]
    B --> C[HTML / CSS / JavaScript]
    C --> D[Fetch API]
    D --> E[Express.js REST API]
    E --> F[Authentication & Business Logic]
    F --> G[SQLite Database]
    G --> H[Users / Products / Orders / Order Items]
```

### Application Flow

1. Users interact with the frontend to browse products and manage their cart.
2. The frontend communicates with the backend using HTTP requests.
3. Express.js processes API requests and validates relevant data.
4. Authentication middleware handles protected requests using JWT.
5. SQLite stores users, products, orders, and order items.
6. The order-processing logic validates stock and updates inventory during checkout.
7. The frontend displays order confirmations, receipts, and order history.

---

## 🔄 E-Commerce Workflow

```mermaid
flowchart LR
    A[Browse Products] --> B[Search / Filter]
    B --> C[View Product]
    C --> D[Add to Cart]
    D --> E[Shopping Cart]
    E --> F[Checkout]
    F --> G[Order Processing]
    G --> H[Order Confirmation]
    H --> I[Order History]
```

---

## 💰 Shopping & Pricing Features

| Feature | Implementation |
|---|---|
| Promo Code | `CODEALPHA10` |
| Coupon Discount | 10% |
| Free Shipping Threshold | Orders over $50 |
| Estimated Tax | 8% |
| Payment Options | Card, COD, PayPal/Wallet Simulation |
| Cart Storage | Browser Local Storage |
| Inventory | SQLite-backed stock management |

> **Note:** Payment methods are simulated for demonstration purposes. The application does not process real payments.

---

## 🌐 Live Demo

<div align="center">

### Explore the Application

[**🚀 Launch E-Commerce Store**](https://simple-e-commerce-website-zjk5.onrender.com)

</div>

The deployed application allows visitors to explore the shopping experience and test available features.

> Deployment availability may depend on the hosting platform's runtime and service status.

---

## 🔑 Demo Credentials

### Customer Account

| Field | Value |
|---|---|
| Email | `demo@example.com` |
| Password | `password123` |

### Admin Account

| Field | Value |
|---|---|
| Email | `admin@codealpha.tech` |
| Password | `adminpassword` |

### Promotional Code

| Code | Discount |
|---|---|
| `CODEALPHA10` | 10% off |

> Demo credentials are provided for testing the application. Do not use demo accounts or hardcoded credentials for real-world production systems.

---

## 🚀 Getting Started

Follow these instructions to run the project locally.

### Prerequisites

- Node.js installed
- npm
- Git

### 1. Clone the Repository

```bash
git clone <your-repository-url>
```

Navigate to the project directory:

```bash
cd <project-folder>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Initialize the Database

Seed the database with sample products and demo accounts:

```bash
npm run seed
```

### 4. Start the Application

```bash
npm start
```

### 5. Open in Browser

Visit:

```text
http://localhost:3000
```

---

## 🧪 Testing

Run the project's automated tests:

```bash
npm test
```

Run the comprehensive end-to-end test script:

```bash
node test/e2e-test.js
```

Testing covers application functionality and integration workflows, according to the project's implemented test suite.

---

## 📡 API Endpoints

### Health & Products

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Check server health |
| `GET` | `/api/products` | Retrieve products with search, filtering, and sorting |
| `GET` | `/api/products/categories` | Retrieve product categories and counts |
| `GET` | `/api/products/:id` | Retrieve product details and related products |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Authenticate user and issue JWT |
| `GET` | `/api/auth/me` | Retrieve authenticated user information |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Create an order and process inventory |
| `GET` | `/api/orders/:id` | Retrieve order details and receipt |
| `GET` | `/api/orders/user/my-orders` | Retrieve authenticated user's order history |

---

## 🔒 Security & Data Handling

- Passwords are hashed using `bcryptjs`.
- Authentication uses JSON Web Tokens.
- Protected API routes require authentication.
- Checkout validates product inventory.
- Order processing uses SQLite transactions to maintain database consistency.
- Payment processing is simulated and does not involve real financial transactions.

---

## 📚 Key Technical Concepts

This project demonstrates practical implementation of:

- Full-stack application architecture.
- RESTful API development.
- Client-server communication.
- JWT-based authentication.
- Password hashing.
- Relational database design.
- SQL queries and persistent storage.
- Database transactions.
- Inventory validation.
- Shopping cart state management.
- Browser local storage.
- Form handling and validation.
- End-to-end testing.
- Responsive frontend development.

---

## 🎯 Project Objectives

- Develop a functional full-stack e-commerce application.
- Integrate frontend interfaces with backend REST APIs.
- Implement user registration and authentication.
- Manage product data using a relational database.
- Build cart and checkout workflows.
- Implement order creation and inventory management.
- Practice testing and debugging full-stack applications.

---

## 👨‍💻 Developer

<div align="center">

### Naveen Asundi

**BCA – Artificial Intelligence | Software Development**

Interested in full-stack development, software engineering, problem-solving, and building practical applications.

<br>

<a href="https://github.com/Naveen25-As">
<img src="https://img.shields.io/badge/GitHub-Naveen25--As-181717?style=for-the-badge&logo=github" />
</a>

<a href="https://linkedin.com/in/naveen-asundi-0a75b739/">
<img src="https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" />
</a>

</div>

---

<div align="center">

**Built as part of the CodeAlpha Internship · Full-Stack Development Project**

</div>
