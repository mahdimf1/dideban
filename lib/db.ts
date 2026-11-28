import { DatabaseSync } from "node:sqlite"
import fs from "node:fs"
import path from "node:path"
import { products as seedProducts } from "@/lib/data"
import { hashPassword } from "@/lib/password"

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data")
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, "dideban.db")

let db: DatabaseSync | null = null

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  sku TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  payload TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  total_price INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_at_time INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
`

function syncProducts(database: DatabaseSync) {
  const upsert = database.prepare(
    `INSERT INTO products (id, name, description, price, stock, image_url, sku, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       description = excluded.description,
       price = excluded.price,
       stock = excluded.stock,
       image_url = excluded.image_url,
       sku = excluded.sku,
       payload = excluded.payload`,
  )
  const tx = database.prepare("BEGIN")
  const commit = database.prepare("COMMIT")
  const rollback = database.prepare("ROLLBACK")
  tx.run()
  try {
    for (const p of seedProducts) {
      const { id, name, desc, price, stock, image, sku, ...rest } = p
      upsert.run(id, name, desc, price, stock, image ?? null, sku, JSON.stringify(rest))
    }
    commit.run()
  } catch (err) {
    rollback.run()
    throw err
  }
}

function seedIfEmpty(database: DatabaseSync) {
  const productCount = database.prepare("SELECT COUNT(*) AS c FROM products").get() as { c: number }
  // Keep catalog current when generated seed grows (e.g. 8 → 520).
  if (productCount.c < seedProducts.length || process.env.SEED_SYNC_PRODUCTS === "1") {
    syncProducts(database)
  }

  const userCount = database.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }
  if (userCount.c === 0) {
    const email = process.env.SEED_ADMIN_EMAIL || "admin@dideban.local"
    const password = process.env.SEED_ADMIN_PASSWORD || "ChangeMeAdmin1!"
    database
      .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, ?, 'admin')")
      .run(email, hashPassword(password))
  }
}

export function getDb(): DatabaseSync {
  if (db) return db
  fs.mkdirSync(DATA_DIR, { recursive: true })
  db = new DatabaseSync(DB_PATH)
  db.exec("PRAGMA foreign_keys = ON")
  db.exec(SCHEMA)
  seedIfEmpty(db)
  return db
}

export type DbUser = {
  id: number
  email: string
  password_hash: string
  role: "user" | "admin"
  created_at: string
}

export type DbProduct = {
  id: number
  name: string
  description: string
  price: number
  stock: number
  image_url: string | null
  sku: string | null
  created_at: string
  payload: string
}

export type DbOrder = {
  id: number
  user_id: number
  total_price: number
  status: string
  created_at: string
  updated_at: string
}

export function productToJson(row: DbProduct) {
  const extra = JSON.parse(row.payload || "{}") as Record<string, unknown>
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    stock: row.stock,
    image_url: row.image_url,
    sku: row.sku,
    created_at: row.created_at,
    ...extra,
  }
}
