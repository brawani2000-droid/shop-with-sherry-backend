// db.js — Database connection & schema initialization
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

// Test connection
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Connected to PostgreSQL database");
    release();
  }
});

// Create all tables if they don't exist
async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      -- Categories table
      CREATE TABLE IF NOT EXISTS categories (
        id        SERIAL PRIMARY KEY,
        name      VARCHAR(100) NOT NULL UNIQUE,
        label     VARCHAR(100) NOT NULL,
        emoji     VARCHAR(10) DEFAULT '📦',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      -- Vendors table
      CREATE TABLE IF NOT EXISTS vendors (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(150) NOT NULL,
        email       VARCHAR(200) NOT NULL UNIQUE,
        phone       VARCHAR(30)  NOT NULL,
        business    VARCHAR(200) NOT NULL,
        description TEXT,
        password    VARCHAR(255) NOT NULL,
        status      VARCHAR(20)  NOT NULL DEFAULT 'pending',
        created_at  TIMESTAMPTZ  DEFAULT NOW(),
        CONSTRAINT vendors_status_check CHECK (status IN ('pending', 'approved', 'rejected'))
      );

      -- Products table
      CREATE TABLE IF NOT EXISTS products (
        id          SERIAL PRIMARY KEY,
        name        VARCHAR(200) NOT NULL,
        description TEXT,
        price       NUMERIC(12,2) NOT NULL,
        emoji       VARCHAR(10)   DEFAULT '📦',
        image_url   VARCHAR(500),
        category    VARCHAR(100)  NOT NULL,
        vendor_id   INTEGER REFERENCES vendors(id) ON DELETE SET NULL,
        vendor_name VARCHAR(200),
        vendor_wa   VARCHAR(30),
        status      VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at  TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT products_status_check CHECK (status IN ('active', 'inactive', 'deleted'))
      );

      -- Orders table
      CREATE TABLE IF NOT EXISTS orders (
        id            SERIAL PRIMARY KEY,
        product_id    INTEGER REFERENCES products(id) ON DELETE SET NULL,
        product_name  VARCHAR(200),
        product_price NUMERIC(12,2),
        quantity      INTEGER NOT NULL DEFAULT 1,
        total_price   NUMERIC(12,2),
        customer_name VARCHAR(200) NOT NULL,
        customer_phone VARCHAR(30) NOT NULL,
        delivery_address TEXT,
        notes         TEXT,
        status        VARCHAR(30) NOT NULL DEFAULT 'pending',
        created_at    TIMESTAMPTZ DEFAULT NOW(),
        CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'delivered', 'cancelled'))
      );

      -- Seed default categories if none exist
      INSERT INTO categories (name, label, emoji) VALUES
        ('all',              'All',              '🛍️'),
        ('kayanmata',        'Kayanmata',        '💕'),
        ('dresses',          'Dresses',          '👗'),
        ('body-enhancement', 'Body Enhancement', '💪'),
        ('skin-supplements', 'Skin Supplements', '🌿'),
        ('fashion',          'Fashion',          '👠'),
        ('beauty',           'Beauty',           '💄'),
        ('electronics',      'Electronics',      '📱'),
        ('food',             'Food',             '🍱'),
        ('home',             'Home',             '🏠')
      ON CONFLICT (name) DO NOTHING;
    `);
    console.log("✅ Database schema initialized");
  } catch (err) {
    console.error("❌ Schema initialization error:", err.message);
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { pool, initDB };
