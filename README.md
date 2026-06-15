# Shop With Sherry — Backend API

A Node.js + PostgreSQL REST API for the Shop With Sherry marketplace.

---

## Tech Stack
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Auth:** JWT (JSON Web Tokens)
- **Passwords:** bcryptjs (hashed, never stored plain)
- **File Uploads:** Multer (local disk storage)

---

## Project Structure

```
shop-with-sherry-backend/
├── server.js              # App entry point
├── db.js                  # DB connection + schema init
├── .env.example           # Environment config template
├── middleware/
│   ├── auth.js            # JWT admin/vendor guards
│   └── upload.js          # Multer image upload config
├── routes/
│   ├── products.js        # Public product & category routes
│   ├── orders.js          # Order placement & tracking
│   ├── vendors.js         # Vendor auth & product upload
│   └── admin.js           # Admin dashboard routes
└── uploads/               # Uploaded product images (auto-created)
```

---

## Setup Instructions

### 1. Install Node.js
Download from https://nodejs.org (v18+ recommended)

### 2. Install PostgreSQL
Download from https://www.postgresql.org/download/
- During setup, set a password for the `postgres` user
- After install, create your database:

```sql
CREATE DATABASE shop_with_sherry;
```

### 3. Clone / copy the project files
Place all files in a folder called `shop-with-sherry-backend`

### 4. Install dependencies
```bash
cd shop-with-sherry-backend
npm install
```

### 5. Configure environment
```bash
cp .env.example .env
```
Edit `.env` with your actual values:
```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=shop_with_sherry
DB_USER=postgres
DB_PASSWORD=your_postgres_password

JWT_SECRET=any_long_random_string_here
ADMIN_USERNAME=sherry_admin
ADMIN_PASSWORD=your_secure_password

WHATSAPP_NUM=233244260650
PORT=3000
```

### 6. Start the server
```bash
# Production
npm start

# Development (auto-restarts on file changes)
npm run dev
```

You should see:
```
✅ Connected to PostgreSQL database
✅ Database schema initialized
🚀 Shop With Sherry API running on http://localhost:3000
```

---

## API Reference

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/products` | List products (filter by `?category=&search=`) |
| GET | `/api/products/:id` | Get single product |
| GET | `/api/products/categories/all` | List all categories |
| POST | `/api/orders` | Place an order |
| GET | `/api/orders/:id` | Get order by ID |

### Vendor Endpoints (require Vendor JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/vendors/register` | Register new vendor |
| POST | `/api/vendors/login` | Vendor login → returns JWT |
| GET | `/api/vendors/me` | Get own vendor profile |
| GET | `/api/vendors/products` | Get own products |
| POST | `/api/vendors/products` | Upload product (with image) |
| DELETE | `/api/vendors/products/:id` | Delete own product |

### Admin Endpoints (require Admin JWT)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login → returns JWT |
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/vendors` | List all vendors |
| PATCH | `/api/admin/vendors/:id/status` | Approve/reject vendor |
| GET | `/api/admin/products` | All products |
| POST | `/api/admin/products` | Add product (with image) |
| DELETE | `/api/admin/products/:id` | Delete product |
| GET | `/api/admin/orders` | All orders |
| PATCH | `/api/admin/orders/:id/status` | Update order status |
| GET | `/api/admin/categories` | List categories |
| POST | `/api/admin/categories` | Add category |
| DELETE | `/api/admin/categories/:id` | Remove category |

---

## Using the API from your frontend

Add this to the top of your `shop-with-sherry.html` JS:

```javascript
const API_BASE = "http://localhost:3000/api"; // change to your server URL in production

// Example: load products
async function loadProducts() {
  const res = await fetch(`${API_BASE}/products`);
  const data = await res.json();
  renderProducts(data.products);
}

// Example: place an order
async function placeOrder() {
  const res = await fetch(`${API_BASE}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product_id: currentProduct.id,
      quantity: 1,
      customer_name: "John",
      customer_phone: "0244000000",
      delivery_address: "Kumasi, Ghana"
    })
  });
  const data = await res.json();
  window.open(data.whatsapp_url, "_blank"); // opens WhatsApp with pre-filled message
}

// Example: admin login
async function adminLogin(password) {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "sherry_admin", password })
  });
  const data = await res.json();
  localStorage.setItem("adminToken", data.token);
}
```

---

## Deployment Options

### Free options to host this backend:
- **Railway** (https://railway.app) — supports Node + PostgreSQL, easy deploy
- **Render** (https://render.com) — free tier available
- **Fly.io** (https://fly.io) — generous free tier

For any of these, just connect your GitHub repo and set the same `.env` variables in their dashboard.

---

## Security Notes
- Admin password is stored in `.env`, never in code
- Vendor passwords are bcrypt-hashed (never stored plain)
- All admin/vendor routes require a signed JWT token
- Product deletions are soft-deletes (status = 'deleted'), not permanent
