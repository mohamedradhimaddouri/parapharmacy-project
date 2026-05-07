# 📡 API Documentation

Complete REST API reference for the Parapharmacy backend.

**Base URL:** `http://localhost:5000/api`

---

## 🔐 Authentication

All protected endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

### Roles
- **client** - Default role for registered users
- **manager** - Stock and order management
- **admin** - Full system access

---

## 📋 Endpoints Overview

| Category | Endpoint | Method | Auth Required |
|----------|----------|--------|---------------|
| Auth | `/auth/register` | POST | ❌ |
| Auth | `/auth/login` | POST | ❌ |
| Auth | `/auth/me` | GET | ✅ |
| Auth | `/auth/profile` | PUT | ✅ |
| Auth | `/auth/password` | PUT | ✅ |
| Products | `/products` | GET | ❌ |
| Products | `/products/:id` | GET | ❌ |
| Products | `/products` | POST | admin/manager |
| Products | `/products/:id` | PUT | admin/manager |
| Products | `/products/:id` | DELETE | admin |
| Products | `/products/featured/list` | GET | ❌ |
| Products | `/products/search/suggestions` | GET | ❌ |
| Categories | `/categories` | GET | ❌ |
| Categories | `/categories/:id` | GET | ❌ |
| Categories | `/categories` | POST | admin |
| Categories | `/categories/:id` | PUT | admin |
| Categories | `/categories/:id` | DELETE | admin |
| Cart | `/user/cart` | GET | ✅ |
| Cart | `/user/cart` | POST | ✅ |
| Cart | `/user/cart/:id` | PUT | ✅ |
| Cart | `/user/cart/:id` | DELETE | ✅ |
| Cart | `/user/cart` | DELETE | ✅ |
| Wishlist | `/user/wishlist` | GET | ✅ |
| Wishlist | `/user/wishlist` | POST | ✅ |
| Wishlist | `/user/wishlist/:productId` | DELETE | ✅ |
| Orders | `/orders` | POST | ✅ |
| Orders | `/orders/my-orders` | GET | ✅ |
| Orders | `/orders/:id` | GET | ✅ |
| Orders | `/orders` | GET | admin/manager |
| Orders | `/orders/:id/status` | PUT | admin/manager |
| Stock | `/stock/overview` | GET | admin/manager |
| Stock | `/stock/low` | GET | admin/manager |
| Stock | `/stock/adjust` | POST | admin/manager |
| Stock | `/stock/movements` | GET | admin/manager |
| Admin | `/admin/dashboard` | GET | admin/manager |
| Admin | `/admin/reports/financial` | GET | admin/manager |
| Admin | `/admin/users` | GET | admin |
| Admin | `/admin/users` | POST | admin |
| Admin | `/admin/users/:id` | PUT | admin |
| Admin | `/admin/users/:id` | DELETE | admin |
| Admin | `/admin/suppliers` | GET | admin/manager |
| Admin | `/admin/suppliers` | POST | admin/manager |
| Admin | `/admin/suppliers/:id` | PUT | admin/manager |
| Admin | `/admin/suppliers/:id` | DELETE | admin |
| Reviews | `/reviews` | POST | ✅ |
| Reviews | `/reviews/product/:id` | GET | ❌ |
| Reviews | `/reviews/:id` | DELETE | ✅ |
| Notifications | `/notifications` | GET | ✅ |
| Notifications | `/notifications/:id/read` | PUT | ✅ |
| Notifications | `/notifications/read-all` | PUT | ✅ |

---

## 🔑 Authentication

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "password": "MyPassword123",
  "phone": "+216 12345678",
  "city": "Tunis"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Registration successful.",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "role": "client"
  }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@parapharmacy.com",
  "password": "Password123!"
}
```

**Response 200:** Same shape as register response.

### Get Current User
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "+216 12345678",
  "address": "...",
  "city": "Tunis"
}
```

### Change Password
```http
PUT /api/auth/password
Authorization: Bearer <token>
Content-Type: application/json

{
  "current_password": "OldPass123!",
  "new_password": "NewPass456!"
}
```

---

## 📦 Products

### List Products (with filters)
```http
GET /api/products?category=skincare&search=cream&min_price=10&max_price=100&sort=popular&page=1&limit=12
```

**Query Parameters:**
- `category` - Category slug
- `search` - Search term
- `min_price`, `max_price` - Price range
- `sort` - `newest|oldest|price_low|price_high|name|popular|rating`
- `featured` - `true` to show only featured
- `in_stock` - `true` to show only in-stock
- `page`, `limit` - Pagination

**Response 200:**
```json
{
  "success": true,
  "products": [
    {
      "id": 1,
      "name": "Vitamin C 1000mg",
      "slug": "vitamin-c-1000mg",
      "price": "25.90",
      "discount_price": null,
      "stock_quantity": 150,
      "image": "vitamin-c.jpg",
      "category_name": "Vitamins",
      "average_rating": 4.5,
      "review_count": 12
    }
  ],
  "pagination": {
    "total": 50,
    "page": 1,
    "limit": 12,
    "totalPages": 5
  }
}
```

### Get Single Product
```http
GET /api/products/:id
```

The `:id` parameter accepts both numeric IDs and slugs.

**Response 200:**
```json
{
  "success": true,
  "product": { ... },
  "reviews": [ ... ],
  "related": [ ... ]
}
```

### Create Product (admin/manager)
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: multipart/form-data

name: Vitamin D3
sku: VIT-D3-001
category_id: 1
price: 28.50
stock_quantity: 100
image: <file>
```

### Update Product (admin/manager)
```http
PUT /api/products/:id
Authorization: Bearer <token>
Content-Type: application/json or multipart/form-data
```

### Search Suggestions
```http
GET /api/products/search/suggestions?q=vita
```

**Response 200:**
```json
{
  "success": true,
  "suggestions": [
    { "id": 1, "name": "Vitamin C 1000mg", "slug": "...", "image": "...", "price": "25.90" }
  ]
}
```

---

## 🛒 Cart

### Get Cart
```http
GET /api/user/cart
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "items": [
    {
      "id": 5,
      "product_id": 1,
      "name": "Vitamin C 1000mg",
      "price": "25.90",
      "image": "...",
      "quantity": 2,
      "stock_quantity": 150
    }
  ],
  "total": "51.80",
  "count": 1
}
```

### Add to Cart
```http
POST /api/user/cart
Authorization: Bearer <token>
Content-Type: application/json

{
  "product_id": 1,
  "quantity": 2
}
```

### Update Cart Item
```http
PUT /api/user/cart/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

### Remove from Cart
```http
DELETE /api/user/cart/:id
```

### Clear Cart
```http
DELETE /api/user/cart
```

---

## 📦 Orders

### Create Order
```http
POST /api/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    { "product_id": 1, "quantity": 2 },
    { "product_id": 5, "quantity": 1 }
  ],
  "shipping_address": "123 Main St",
  "shipping_city": "Tunis",
  "shipping_postal_code": "1000",
  "shipping_phone": "+216 12345678",
  "payment_method": "cash_on_delivery",
  "promo_code": "WELCOME10",
  "notes": "Please call before delivery"
}
```

**Response 201:**
```json
{
  "success": true,
  "message": "Order placed successfully.",
  "order": {
    "id": 1,
    "order_number": "ORD-1234567890-123",
    "total_amount": "82.50",
    "status": "pending"
  }
}
```

### Get My Orders
```http
GET /api/orders/my-orders
Authorization: Bearer <token>
```

### Get Single Order
```http
GET /api/orders/:id
Authorization: Bearer <token>
```

Clients can only view their own orders. Admin/manager can view any order.

### Update Order Status (admin/manager)
```http
PUT /api/orders/:id/status
Authorization: Bearer <token>

{
  "status": "shipped",
  "payment_status": "paid"
}
```

Valid status values: `pending`, `confirmed`, `preparing`, `shipped`, `delivered`, `cancelled`, `refunded`

---

## 📊 Stock Management

### Stock Overview (admin/manager)
```http
GET /api/stock/overview
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "products": [
    {
      "id": 1,
      "name": "Vitamin C 1000mg",
      "sku": "VIT-C-001",
      "stock_quantity": 150,
      "min_stock_alert": 20,
      "stock_status": "in_stock"
    }
  ],
  "summary": {
    "total_products": 12,
    "out_of_stock": 0,
    "low_stock": 1,
    "total_stock_value": 12500.50
  }
}
```

### Adjust Stock (admin/manager)
```http
POST /api/stock/adjust
Authorization: Bearer <token>

{
  "product_id": 1,
  "movement_type": "in",
  "quantity": 50,
  "reason": "New shipment received",
  "notes": "Invoice #12345"
}
```

`movement_type`: `in`, `out`, `adjustment`, `damaged`, `return`

### Low Stock Items
```http
GET /api/stock/low
Authorization: Bearer <token>
```

### Stock Movement History
```http
GET /api/stock/movements?product_id=1&page=1&limit=50
```

---

## 📈 Admin Dashboard

### Dashboard Stats
```http
GET /api/admin/dashboard
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "stats": {
    "users": 150,
    "products": 50,
    "orders": 230,
    "pending_orders": 12,
    "total_revenue": 25840.50,
    "monthly_revenue": 5230.00,
    "today_revenue": 285.50,
    "low_stock_count": 3
  },
  "sales_by_month": [...],
  "top_products": [...],
  "recent_orders": [...]
}
```

### Financial Report
```http
GET /api/admin/reports/financial?start_date=2026-01-01&end_date=2026-01-31
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "report": {
    "period": { "start_date": "...", "end_date": "..." },
    "revenue": 5230.00,
    "cogs": 2415.50,
    "gross_profit": 2814.50,
    "expenses": 800.00,
    "net_profit": 2014.50,
    "tax_collected": 994.70,
    "orders_count": 87
  }
}
```

---

## 👥 User Management (admin only)

### List Users
```http
GET /api/admin/users?role=client&search=john&page=1
Authorization: Bearer <admin_token>
```

### Create User
```http
POST /api/admin/users
Authorization: Bearer <admin_token>

{
  "first_name": "Jane",
  "last_name": "Smith",
  "email": "jane@example.com",
  "password": "SecurePass123",
  "phone": "+216 12345678",
  "role": "manager"
}
```

### Update User
```http
PUT /api/admin/users/:id
```

### Deactivate User
```http
DELETE /api/admin/users/:id
```

---

## 🚚 Suppliers

### List Suppliers
```http
GET /api/admin/suppliers
Authorization: Bearer <token>
```

### Create Supplier
```http
POST /api/admin/suppliers

{
  "name": "PharmaCorp",
  "contact_person": "Ahmed Ben",
  "email": "contact@pharmacorp.tn",
  "phone": "+216 71 123456",
  "city": "Tunis",
  "country": "Tunisia"
}
```

---

## ⭐ Reviews

### Create Review
```http
POST /api/reviews
Authorization: Bearer <token>

{
  "product_id": 1,
  "rating": 5,
  "title": "Excellent product",
  "comment": "Works great, highly recommend!"
}
```

### Get Product Reviews
```http
GET /api/reviews/product/:productId
```

---

## 🔔 Notifications

### Get Notifications
```http
GET /api/notifications
Authorization: Bearer <token>
```

**Response 200:**
```json
{
  "success": true,
  "notifications": [
    {
      "id": 1,
      "title": "Order Update",
      "message": "Your order #ORD-123 is now shipped.",
      "type": "order",
      "is_read": false,
      "created_at": "..."
    }
  ],
  "unread_count": 3
}
```

### Mark as Read
```http
PUT /api/notifications/:id/read
```

### Mark All as Read
```http
PUT /api/notifications/read-all
```

---

## ⚠️ Error Responses

All errors follow this format:
```json
{
  "success": false,
  "message": "Description of the error",
  "errors": [/* validation errors if applicable */]
}
```

### HTTP Status Codes
- `200` - OK
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `409` - Conflict (duplicate entries)
- `429` - Too Many Requests (rate limit)
- `500` - Internal Server Error

---

## 🔒 Rate Limiting

- General API: 200 requests per 15 minutes per IP
- Auth endpoints (login/register): 10 requests per 15 minutes per IP

---

## 🧪 Testing with cURL

### Login and save token
```bash
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@parapharmacy.com","password":"Password123!"}' \
  | grep -o '"token":"[^"]*' | cut -d'"' -f4)

echo "Token: $TOKEN"
```

### Use the token
```bash
curl http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

### Get products with filters
```bash
curl "http://localhost:5000/api/products?category=skincare&min_price=20&sort=price_low"
```

---

**API Version:** 1.0.0
