// routes/products.js — Public product & category endpoints
const express = require("express");
const router  = express.Router();
const { pool } = require("../db");

// ─── GET /api/products ───────────────────────────────────────────────────────
// Query params: ?category=dresses&search=gold&page=1&limit=20
router.get("/", async (req, res) => {
  const { category, search, page = 1, limit = 50 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  let conditions = ["p.status = 'active'"];
  const params = [];

  if (category && category !== "all") {
    params.push(category);
    conditions.push(`p.category = $${params.length}`);
  }
  if (search) {
    params.push(`%${search.toLowerCase()}%`);
    conditions.push(`(LOWER(p.name) LIKE $${params.length} OR LOWER(p.description) LIKE $${params.length})`);
  }

  const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";
  params.push(parseInt(limit), offset);

  try {
    const result = await pool.query(
      `SELECT p.*, c.label as category_label, c.emoji as category_emoji
       FROM products p
       LEFT JOIN categories c ON c.name = p.category
       ${where}
       ORDER BY p.created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    // Count for pagination
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM products p ${where}`,
      params.slice(0, -2)
    );

    res.json({
      products: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/products/:id ───────────────────────────────────────────────────
router.get("/:id", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM products WHERE id = $1 AND status = 'active'",
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: "Product not found" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/products/categories/all ────────────────────────────────────────
router.get("/categories/all", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM categories ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
