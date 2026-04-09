# Product Requirements Document
## Retail Management System (RetailMgr)

**Version:** 1.0  
**Date:** April 9, 2026  
**Status:** In Development

---

## 1. Overview

### 1.1 Purpose
RetailMgr is a full-stack web-based retail management system that serves two distinct audiences: **store administrators** who manage day-to-day operations, and **customers** who browse and purchase products through an online storefront.

### 1.2 Goals
- Provide a centralized dashboard for managing inventory, sales, customers, and supplier imports
- Give customers a seamless online shopping experience
- Replace spreadsheet-based tracking with a real-time database-backed system
- Support multi-segment customer management (retail, wholesale, corporate)

### 1.3 Non-Goals
- Multi-store / multi-branch management
- Mobile native apps (iOS / Android)
- Real payment gateway integration (payment fields are UI-only in v1)
- Advanced role-based access control beyond admin/customer

---

## 2. Users

| Role | Description | Entry Point |
|------|-------------|-------------|
| **Admin** | Store staff who manage inventory, sales, imports, customers, and reports | `/login` → Dashboard |
| **Customer** | End users who browse products and place orders | `/client` → Storefront |

---

## 3. System Architecture

### 3.1 Tech Stack
| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5.7 |
| UI Library | shadcn/ui + Radix UI primitives |
| Styling | Tailwind CSS v4 |
| ORM | Prisma v5 |
| Database | PostgreSQL (Neon serverless) |
| Auth | bcryptjs password hashing + localStorage session |
| Charts | Recharts |

### 3.2 Data Models

#### Product
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| sku | String (unique) | Stock keeping unit code |
| name | String | Product name |
| category | String | electronics / clothing / furniture / other |
| price | Float | Selling price |
| stock | Int | Current quantity on hand |
| supplier | String | Supplier name |
| description | String? | Optional description |
| status | String | in-stock / low-stock / out-of-stock (auto-computed) |

Status is auto-computed on create/update: `stock = 0` → out-of-stock, `stock ≤ 10` → low-stock, otherwise in-stock.

#### Customer
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| name | String | Full name |
| email | String (unique) | Contact email |
| phone | String | Phone number |
| city | String | City |
| segment | String | retail / wholesale / corporate |
| totalPurchases | Int | Running count of completed orders |
| totalSpent | Float | Running total amount spent |
| joinDate | DateTime | When the customer was added |
| notes | String? | Internal notes |

#### Sale
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| orderNumber | String (unique) | ORD-001 format, auto-generated |
| customerId | Int? | FK to Customer (nullable) |
| customerName | String | Denormalized for display |
| subtotal | Float | Pre-tax total |
| tax | Float | Tax amount (8%) |
| total | Float | Final total |
| status | String | pending / completed / cancelled |
| paymentMethod | String | credit-card / debit-card / cash / check / pay-later |
| paymentStatus | String | paid / pending / overdue |
| notes | String? | Order notes |
| date | DateTime | Sale date |

#### SaleItem
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| saleId | Int | FK to Sale (cascade delete) |
| productId | Int? | FK to Product (nullable) |
| productName | String | Denormalized for display |
| quantity | Int | Units sold |
| unitPrice | Float | Price per unit at time of sale |
| total | Float | quantity × unitPrice |

#### Import
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| supplier | String | Supplier name |
| sku | String | Product SKU referenced |
| productId | Int? | FK to Product (auto-linked by SKU) |
| quantity | Int | Units received |
| unitCost | Float | Cost per unit |
| totalCost | Float | quantity × unitCost |
| date | DateTime | Import date |
| status | String | pending / received / verified |
| notes | String? | Optional notes |

#### User
| Field | Type | Description |
|-------|------|-------------|
| id | Int (serial) | Auto-increment primary key |
| username | String? (unique) | Admin login username |
| email | String (unique) | Customer/user email |
| password | String | bcrypt-hashed password |
| name | String | Display name |
| phone | String? | Phone number |
| address | String? | Address |
| role | String | admin / customer |
| customerId | Int? (unique) | FK to Customer profile |

---

## 4. Feature Requirements

### 4.1 Admin Authentication

**FR-AUTH-01** — Admin Login  
- Admin logs in at `/login` using **username** and **password** (not email)
- Credentials validated against `User` table with `role = 'admin'`
- Passwords stored as bcrypt hashes
- Session stored in `localStorage` under key `retailmgr_admin`
- Default admin created via seed script: username `admin`, password `admin123`

**FR-AUTH-02** — Route Protection  
- All dashboard routes (`/`, `/inventory`, `/sales`, `/customers`, `/imports`, `/reports`, `/settings`) redirect to `/login` if no valid admin session exists
- Auth check happens client-side on mount in `DashboardLayout`

**FR-AUTH-03** — Logout  
- Logout clears `retailmgr_admin` from localStorage and redirects to `/login`
- Admin username is displayed in the top-right header dropdown

---

### 4.2 Inventory Management (`/inventory`)

**FR-INV-01** — List Products  
- Display all products in a table with columns: ID, SKU, Name, Category, Price, Stock, Supplier, Status
- Debounced search (300ms) by product name or SKU
- Status badge auto-colored: green (in-stock), yellow (low-stock), red (out-of-stock)

**FR-INV-02** — Add Product  
- Modal form with required fields: SKU (unique), Name, Category, Price, Stock, Supplier
- Optional: Description
- Product status auto-computed from stock value on save
- Duplicate SKU returns 409 error

**FR-INV-03** — Edit Product  
- Same modal form pre-populated with existing values
- Status recomputed on update

**FR-INV-04** — Delete Product  
- Confirm dialog before deletion
- Hard delete from database

---

### 4.3 Sales Management (`/sales`)

**FR-SALES-01** — List Sales  
- Table with columns: ID, Order #, Customer, Items, Subtotal, Tax, Total, Payment Method, Payment Status, Date, Status
- Debounced search by order number or customer name
- Summary cards: Total Revenue (completed sales), Total Orders, Average Order Value, Today's Sales

**FR-SALES-02** — Create Sale (3-step POS modal)  
- **Step 1 — Customer**: Select from existing customers dropdown (loads from `/api/customers`)
- **Step 2 — Items**: Search products, set quantity, add to cart. Shows running subtotal. Supports adding same product multiple times (quantities merge)
- **Step 3 — Payment**: Shows order summary (subtotal, 8% tax, total). Select payment method. Optional notes.
- On save:
  - Order number auto-generated as `ORD-{next_id padded to 3 digits}`
  - Product stock decremented per item
  - Customer `totalPurchases` and `totalSpent` incremented
  - `paymentStatus` defaults to `pending`

**FR-SALES-03** — View Sale Detail  
- Modal showing customer, date, payment method, status, line items, subtotal, tax, total

**FR-SALES-04** — Delete Sale  
- Confirm dialog before deletion (cascades to SaleItems)

---

### 4.4 Customer Management (`/customers`)

**FR-CUST-01** — List Customers  
- Table with columns: ID, Name, Email, Phone, City, Segment, Orders, Total Spent, Join Date
- Debounced search by name, email, or phone
- Summary cards: Total Customers, Total Revenue, Average Spent, Top Customer (by total spent)

**FR-CUST-02** — Add Customer  
- Form fields: Name, Email (unique), Phone, City, Segment (retail/wholesale/corporate), Notes
- Duplicate email returns 409 error

**FR-CUST-03** — Edit Customer  
- Pre-populated form, updates name/email/phone/city/segment/notes

**FR-CUST-04** — Delete Customer  
- Confirm dialog before deletion

---

### 4.5 Imports Management (`/imports`)

**FR-IMP-01** — List Imports  
- Table with columns: ID, Supplier, SKU, Quantity, Unit Cost, Total Cost, Date, Status
- Debounced search by supplier or SKU
- Summary cards: Total Imports, Total Value, Pending count

**FR-IMP-02** — Record Import  
- Form fields: Supplier, Product SKU, Quantity, Unit Cost, Import Date, Status, Notes
- Total cost auto-computed as quantity × unit cost
- If SKU matches an existing product, `productId` is auto-linked
- If status is `received` or `verified`, product stock is incremented by quantity on create

**FR-IMP-03** — Edit Import  
- Re-links product by SKU on update

**FR-IMP-04** — Delete Import  

---

### 4.6 Reports (`/reports`)

**FR-RPT-01** — Sales & Revenue Chart  
- Line chart showing monthly revenue trend

**FR-RPT-02** — Sales by Category Chart  
- Pie/donut chart of revenue broken down by product category

**FR-RPT-03** — Inventory Status Chart  
- Bar chart comparing in-stock vs low-stock vs out-of-stock counts

**FR-RPT-04** — Summary Metrics  
- Total Sales count, Total Revenue, Average Order Value, Conversion Rate cards

**FR-RPT-05** — Top Products & Customer Segments  
- Ranked list of best-selling products
- Breakdown of customer count by segment

**FR-RPT-06** — Filters  
- Report type selector
- Date range selector
- Export Report button (v1: UI only)

---

### 4.7 Settings (`/settings`)

**FR-SET-01** — Business Information  
- Editable: Business Name, Email, Phone, Address, Tax ID

**FR-SET-02** — Notifications  
- Toggles: Email notifications, Low stock alerts, Order notifications, Weekly reports

**FR-SET-03** — Security  
- Change password form with current password validation

**FR-SET-04** — Account  
- Read-only: account email, account type, creation date, last login
- Delete account option

---

### 4.8 Customer Storefront

**FR-STORE-01** — Landing Page (`/client`)  
- Hero section with CTA to start shopping
- Feature highlights: Fast Delivery, Secure Payment, Free Shipping, 24/7 Support

**FR-STORE-02** — Product Catalog (`/client/products`)  
- Grid layout (1/2/4 columns)
- Search by product name
- Filter by category
- Add to Cart button (redirects to login if unauthenticated)
- Out of Stock state shown on product card

**FR-STORE-03** — Shopping Cart  
- Cart items persisted in `localStorage` under `retailmgr_cart`
- Update quantity, remove items
- Shows subtotal

**FR-STORE-04** — Checkout (`/client/checkout`)  
- 3-step flow: Shipping info → Payment details → Order confirmation
- Tax calculated at 8%
- Order summary sidebar on all steps

**FR-STORE-05** — Order History (`/client/orders`)  
- List of past orders with order number, date, status, total
- Requires authentication; redirects to `/client/login` if not logged in

**FR-STORE-06** — Customer Authentication (`/client/login`, `/client/signup`)  
- Login with email + password via `/api/auth/login`
- Registration via `/api/auth/signup` (bcrypt hashed)
- Session stored in `localStorage` under `retailmgr_auth`

---

## 5. API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products?search=` | List all products, optional search |
| POST | `/api/products` | Create product |
| GET | `/api/products/:id` | Get product by ID |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customers?search=` | List all customers |
| POST | `/api/customers` | Create customer |
| GET | `/api/customers/:id` | Get customer |
| PUT | `/api/customers/:id` | Update customer |
| DELETE | `/api/customers/:id` | Delete customer |

### Sales
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sales?search=` | List sales with items |
| POST | `/api/sales` | Create sale (auto-updates stock & customer stats) |
| GET | `/api/sales/:id` | Get sale with items |
| DELETE | `/api/sales/:id` | Delete sale (cascades items) |

### Imports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/imports?search=` | List imports |
| POST | `/api/imports` | Record import (auto-links product, updates stock) |
| GET | `/api/imports/:id` | Get import |
| PUT | `/api/imports/:id` | Update import |
| DELETE | `/api/imports/:id` | Delete import |

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/admin-login` | Admin login by username |
| POST | `/api/auth/login` | Customer login by email |
| POST | `/api/auth/signup` | Customer registration |

---

## 6. Business Rules

| Rule | Detail |
|------|--------|
| Stock status | `stock = 0` → out-of-stock; `stock ≤ 10` → low-stock; `stock > 10` → in-stock |
| Tax rate | Fixed at 8% on all sales |
| Order numbering | Sequential `ORD-001`, `ORD-002`, … based on last sale ID |
| Stock on sale | Each completed sale decrements product stock by item quantity |
| Stock on import | Import with status `received` or `verified` increments product stock |
| Customer stats | `totalPurchases` and `totalSpent` auto-updated when a sale is created |
| Admin access | Only users with `role = 'admin'` can authenticate at `/login` |
| SKU uniqueness | SKU must be unique across all products; duplicate returns HTTP 409 |
| Email uniqueness | Customer email must be unique; duplicate returns HTTP 409 |
| Username uniqueness | Admin username must be unique |

---

## 7. Screens Summary

| Route | Role | Description |
|-------|------|-------------|
| `/login` | Admin | Admin login (username + password) |
| `/` | Admin | Dashboard overview with charts and tables |
| `/inventory` | Admin | Product inventory CRUD |
| `/sales` | Admin | Sales transactions + POS modal |
| `/customers` | Admin | Customer management CRUD |
| `/imports` | Admin | Supplier import records CRUD |
| `/reports` | Admin | Analytics and charts |
| `/settings` | Admin | Business, notification, security settings |
| `/client` | Public | Customer storefront landing page |
| `/client/products` | Public | Product catalog with cart |
| `/client/cart` | Customer | Shopping cart |
| `/client/checkout` | Customer | 3-step checkout flow |
| `/client/orders` | Customer | Order history |
| `/client/profile` | Customer | Customer profile |
| `/client/login` | Public | Customer login (email + password) |
| `/client/signup` | Public | Customer registration |

---

## 8. Future Considerations

- Real payment gateway (Stripe, PayPal)
- Server-side session management (JWT or NextAuth) instead of localStorage
- Role-based access (multiple admin roles: manager, cashier, etc.)
- PDF invoice generation
- Email notifications for low stock and new orders
- Barcode / QR code scanning for inventory
- Multi-currency and multi-tax-rate support
- Bulk product import via CSV
- Real-time dashboard updates via WebSockets or polling
