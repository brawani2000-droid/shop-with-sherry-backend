// server.js — Shop With Sherry API Server
require("dotenv").config();
const express = require("express");
const cors    = require("cors");
const path    = require("path");

const { initDB }      = require("./db");
const productsRouter  = require("./routes/products");
const ordersRouter    = require("./routes/orders");
const vendorsRouter   = require("./routes/vendors");
const adminRouter     = require("./routes/admin");

const app  = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images as static files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/products", productsRouter);
app.use("/api/orders",   ordersRouter);
app.use("/api/vendors",  vendorsRouter);
app.use("/api/admin",    adminRouter);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", app: "Shop With Sherry API", time: new Date() });
});

// 404 catch-all
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({ error: "Internal server error" });
});

// ─── Start ───────────────────────────────────────────────────────────────────
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀 Shop With Sherry API running on http://localhost:${PORT}`);
      console.log(`📋 Endpoints:`);
      console.log(`   GET  /api/products          - List products`);
      console.log(`   GET  /api/products/:id       - Get product`);
      console.log(`   GET  /api/products/categories/all - Get categories`);
      console.log(`   POST /api/orders             - Place order`);
      console.log(`   POST /api/vendors/register   - Vendor register`);
      console.log(`   POST /api/vendors/login      - Vendor login`);
      console.log(`   POST /api/vendors/products   - Vendor upload product`);
      console.log(`   POST /api/admin/login        - Admin login`);
      console.log(`   GET  /api/admin/stats        - Dashboard stats`);
      console.log(`   GET  /api/admin/vendors      - Manage vendors`);
      console.log(`   GET  /api/admin/orders       - View all orders`);
      console.log(`   GET  /api/health             - Health check\n`);
    });
  })
  .catch((err) => {
    console.error("Failed to initialize database:", err.message);
    process.exit(1);
  });
