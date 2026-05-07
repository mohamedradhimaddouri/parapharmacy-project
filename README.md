# 🏥 ParaPharma - Complete Parapharmacy E-commerce & Stock Management System

A professional, full-featured web application for managing a parapharmacy business with separate interfaces for clients, administrators, and stock managers.

![Tech Stack](https://img.shields.io/badge/Stack-MySQL%20%7C%20Express%20%7C%20Vanilla%20JS-00a86b)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## 🌟 Features Overview

### 👤 Client Interface
- ✅ Browse products with search, filter, and pagination
- ✅ Detailed product pages with reviews and ratings
- ✅ Shopping cart with persistent storage
- ✅ Wishlist management
- ✅ Multiple payment methods (Cash on Delivery, Card, Bank Transfer)
- ✅ Order tracking and history
- ✅ Profile management with password change
- ✅ Product reviews with verified purchase badges
- ✅ Search suggestions/autocomplete
- ✅ Promo code support

### 🛡️ Admin Interface
- ✅ Comprehensive dashboard with key metrics
- ✅ Sales analytics with interactive charts (Chart.js)
- ✅ Top-selling products tracking
- ✅ Full CRUD for products, categories, users, suppliers
- ✅ Order management with status updates
- ✅ User management with role assignment
- ✅ Recent orders monitoring

### 📦 Manager Interface
- ✅ Stock management dashboard
- ✅ Real-time inventory tracking
- ✅ Stock adjustment with movement history
- ✅ Low stock alerts and notifications
- ✅ Order preparation workflow
- ✅ Financial reports (Revenue, COGS, Profit)
- ✅ Inventory value calculation
- ✅ Barcode/SKU scanner
- ✅ Export to CSV
- ✅ Supplier management

### 🎨 Design & UX
- ✅ Clean medical/pharmacy white & green theme
- ✅ **Dark mode** with toggle
- ✅ **Fully responsive** (mobile, tablet, desktop)
- ✅ Smooth animations and transitions
- ✅ Modern card-based UI
- ✅ Toast notifications system
- ✅ Loading skeletons and spinners
- ✅ AI-style chatbot assistant

### 🔒 Security
- ✅ JWT authentication with token expiration
- ✅ Bcrypt password hashing (10 rounds)
- ✅ Role-based access control (RBAC)
- ✅ Input validation with express-validator
- ✅ SQL injection prevention (parameterized queries)
- ✅ Helmet.js security headers
- ✅ Rate limiting on auth endpoints
- ✅ CORS protection

---

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Custom design system with CSS variables
- **Vanilla JavaScript** - No framework dependencies
- **Chart.js** - Beautiful responsive charts
- **Font Awesome 6** - Icons

### Backend
- **Node.js** + **Express.js** - REST API
- **MySQL2** - Database driver with promise support
- **JSON Web Tokens (JWT)** - Stateless authentication
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Helmet** - Security middleware
- **Express Rate Limit** - DDoS protection
- **Express Validator** - Input validation

### Database
- **MySQL** - Relational database
- 13 tables with proper relationships, indexes, and constraints

---

## 📁 Project Structure

```
parapharmacy/
├── backend/
│   ├── config/
│   │   ├── database.js          # MySQL connection pool
│   │   └── jwt.js                # JWT configuration
│   ├── controllers/
│   │   ├── authController.js     # Auth & user profile
│   │   ├── productController.js  # Products CRUD
│   │   ├── categoryController.js
│   │   ├── orderController.js    # Order workflow
│   │   ├── cartController.js     # Cart & wishlist
│   │   ├── stockController.js    # Inventory management
│   │   ├── adminController.js    # Admin & analytics
│   │   └── reviewController.js   # Reviews & notifications
│   ├── middleware/
│   │   ├── auth.js               # JWT verification & RBAC
│   │   ├── validation.js         # Request validation
│   │   ├── upload.js             # File upload (Multer)
│   │   └── errorHandler.js       # Global error handler
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── categoryRoutes.js
│   │   ├── orderRoutes.js
│   │   ├── cartRoutes.js
│   │   ├── stockRoutes.js
│   │   ├── adminRoutes.js
│   │   └── miscRoutes.js
│   ├── utils/
│   │   └── initDatabase.js       # DB initialization script
│   ├── uploads/                  # User-uploaded files
│   ├── server.js                 # Express server entry
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── css/
│   │   ├── main.css              # Design system
│   │   ├── components.css        # Cards, products, etc.
│   │   └── dashboard.css         # Admin/manager UI
│   ├── js/
│   │   ├── api.js                # API client + utilities
│   │   └── ui.js                 # UI components
│   ├── pages/
│   │   ├── products.html
│   │   ├── product-detail.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── login.html
│   │   ├── register.html
│   │   ├── profile.html
│   │   ├── orders.html
│   │   ├── wishlist.html
│   │   ├── contact.html
│   │   ├── admin/
│   │   │   ├── dashboard.html
│   │   │   ├── products.html
│   │   │   ├── categories.html
│   │   │   ├── orders.html
│   │   │   ├── users.html
│   │   │   └── suppliers.html
│   │   └── manager/
│   │       ├── dashboard.html
│   │       ├── stock.html
│   │       ├── orders.html
│   │       └── reports.html
│   └── index.html
│
├── database/
│   └── schema.sql                # Complete DB schema + seed data
│
├── README.md
├── INSTALLATION.md
└── API.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** >= 16.0.0
- **MySQL** >= 8.0
- **npm** or **yarn**

### 1. Database Setup

Open MySQL and run:
```bash
mysql -u root -p < database/schema.sql
```

Or use the provided initialization script (recommended):
```bash
cd backend
npm install
cp .env.example .env  # Configure your DB credentials
npm run init-db
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env  # Edit with your credentials
npm start             # Production
npm run dev           # Development with auto-reload
```

The API will run at `http://localhost:5000`

### 3. Frontend Setup

The frontend is pure HTML/CSS/JS, no build step required! Simply serve the `frontend` folder:

**Option A: Use any static file server**
```bash
cd frontend
npx http-server -p 3000
```

**Option B: Python's built-in server**
```bash
cd frontend
python3 -m http.server 3000
```

**Option C: VS Code Live Server extension**
Right-click `index.html` → "Open with Live Server"

Navigate to `http://localhost:3000`

---

## 🔐 Default Credentials

After running the database initialization, three demo accounts are created:

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@parapharmacy.com | `Password123!` |
| **Manager** | manager@parapharmacy.com | `Password123!` |
| **Client** | client@parapharmacy.com | `Password123!` |

---

## 📊 Database Schema

13 tables with full referential integrity:

- **users** - Account management with roles
- **categories** - Product categorization (hierarchical)
- **products** - Full product catalog with stock tracking
- **suppliers** - Supplier directory
- **orders** & **order_items** - Order processing
- **invoices** - Generated invoices
- **payments** - Payment tracking
- **stock_movements** - Inventory audit trail
- **reviews** - Product reviews with verified purchase
- **wishlist** & **cart** - User-specific lists
- **promotions** - Discount codes
- **notifications** - In-app notifications
- **expenses** - Operating expense tracking

---

## 🌐 API Endpoints

See [API.md](./API.md) for complete documentation.

**Base URL**: `http://localhost:5000/api`

Quick reference:
- `POST /auth/register` - Create account
- `POST /auth/login` - Login
- `GET /products` - List products (with filters)
- `POST /orders` - Place order
- `GET /admin/dashboard` - Admin stats (admin/manager only)
- `GET /stock/overview` - Stock overview (manager only)

---

## 💡 Bonus Features

- 🌙 **Dark Mode** - Toggle in navbar
- 🤖 **AI-style Chatbot** - Floating chat widget on every page
- 🔔 **Notifications** - In-app notifications system
- 📊 **Charts** - Interactive sales charts with Chart.js
- 🔍 **Search Suggestions** - Live autocomplete
- 📦 **Barcode Scanner** - Quick stock lookup by SKU/barcode
- 📤 **CSV Export** - Export stock and reports
- 🌍 **Multi-language Ready** - Schema includes `preferred_language` field (fr/en/ar)

---

## 🧪 Testing the System

1. **As a Client**:
   - Register or use the demo client account
   - Browse products and add them to cart
   - Place an order
   - View order history

2. **As an Admin** (admin@parapharmacy.com):
   - Visit Admin Dashboard
   - Add new products
   - Process orders
   - View analytics

3. **As a Manager** (manager@parapharmacy.com):
   - Visit Manager Dashboard
   - Adjust stock levels
   - Generate financial reports
   - Process pending orders

---

## 🤝 Contributing

This is a complete educational/professional project. Feel free to fork and customize!

## 📄 License

MIT License - Free to use for any purpose.

---

**Built with ❤️ for parapharmacy businesses worldwide**
