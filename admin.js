// routes/orders.js — Order placement and tracking
const express = require("express");
const router  = express.Router();
const { pool } = require("../db");

// ─── POST /api/orders ────────────────────────────────────────────────────────
// Called right before opening WhatsApp — saves order record
router.post("/", async (req, res) => {
  const {
    product_id,
    quantity = 1,
    customer_name,
    customer_phone,
    delivery_address,
    notes,
  } = req.body;

  if (!product_id || !customer_name || !customer_phone) {
    return res.status(400).json({ error: "product_id, customer_name, and customer_phone are required" });
  }

  try {
    // Fetch product to capture current price
    const productRes = await pool.query(
      "SELECT id, name, price, vendor_wa FROM products WHERE id = $1 AND status = 'active'",
      [product_id]
    );
    if (!productRes.rows.length) {
      return res.status(404).json({ error: "Product not found or unavailable" });
    }
    const product = productRes.rows[0];
    const total = parseFloat(product.price) * parseInt(quantity);

    const result = await pool.query(
      `INSERT INTO orders
         (product_id, product_name, product_price, quantity, total_price,
          customer_name, customer_phone, delivery_address, notes, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending') RETURNING *`,
      [
        product.id,
        product.name,
        product.price,
        parseInt(quantity),
        total,
        customer_name,
        customer_phone,
        delivery_address || null,
        notes || null,
      ]
    );

    const order = result.rows[0];

    // Build WhatsApp message
    const wa = product.vendor_wa || process.env.WHATSAPP_NUM;
    const msg =
      `Hello! I'd like to order from *Shop With Sherry* 🛍️\n\n` +
      `*Order ID:* #${order.id}\n` +
      `*Product:* ${product.name}\n` +
      `*Price:* GH₵ ${product.price} x ${quantity} = GH₵ ${total}\n` +
      `*My Name:* ${customer_name}\n` +
      `*My Phone:* ${customer_phone}\n` +
      `*Delivery Address:* ${delivery_address || "To be discussed"}\n` +
      (notes ? `*Notes:* ${notes}\n` : "") +
      `\nPlease confirm availability. Thank you! 🙏`;

    const waUrl = `https://wa.me/${wa}?text=${encodeURIComponent(msg)}`;

    res.status(201).json({ order, whatsapp_url: waUrl });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/orders/:id ─────────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM orders WHERE id = $1", [req.params.id]);
    if (!result.rows.length) return res.status(404).json({ error: "Order not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
