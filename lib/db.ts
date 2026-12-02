import { DatabaseSync } from "node:sqlite"
import fs from "node:fs"
import path from "node:path"
import { products as seedProducts } from "@/lib/data"
import type { Role } from "@/lib/permissions"
import { hashPassword } from "@/lib/password"

const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data")
const DB_PATH = process.env.DATABASE_PATH || path.join(DATA_DIR, "dideban.db")

let db: DatabaseSync | null = null

const USERS_DEF = `(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'partner', 'admin', 'accountant', 'warehouse', 'sales', 'support')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  phone TEXT UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  token_version INTEGER NOT NULL DEFAULT 0
)`

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users ${USERS_DEF};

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
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON orders(status, created_at);

CREATE TABLE IF NOT EXISTS stock_movements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  delta INTEGER NOT NULL,
  reason TEXT NOT NULL,
  order_id INTEGER,
  user_id INTEGER,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON stock_movements(product_id, id);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON reviews(product_id, status);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  question TEXT NOT NULL,
  answer TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_questions_product ON questions(product_id, status);

CREATE TABLE IF NOT EXISTS tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'answered', 'closed')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS ticket_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id),
  is_staff INTEGER NOT NULL DEFAULT 0,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket ON ticket_messages(ticket_id, id);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  message TEXT NOT NULL,
  handled INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS stock_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id),
  phone TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  notified_at TEXT,
  UNIQUE (product_id, phone)
);

CREATE TABLE IF NOT EXISTS partner_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  company TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  kind TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS otp_codes (
  phone TEXT PRIMARY KEY,
  code_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
`

const ORDER_COLUMNS: Record<string, string> = {
  subtotal: "INTEGER NOT NULL DEFAULT 0",
  bundle_discount: "INTEGER NOT NULL DEFAULT 0",
  partner_discount: "INTEGER NOT NULL DEFAULT 0",
  coupon: "TEXT NOT NULL DEFAULT ''",
  coupon_discount: "INTEGER NOT NULL DEFAULT 0",
  shipping_method: "TEXT NOT NULL DEFAULT ''",
  shipping_price: "INTEGER NOT NULL DEFAULT 0",
  payment_method: "TEXT NOT NULL DEFAULT ''",
  recipient_name: "TEXT NOT NULL DEFAULT ''",
  recipient_phone: "TEXT NOT NULL DEFAULT ''",
  province: "TEXT NOT NULL DEFAULT ''",
  city: "TEXT NOT NULL DEFAULT ''",
  address: "TEXT NOT NULL DEFAULT ''",
  postal_code: "TEXT NOT NULL DEFAULT ''",
}

function ensureColumns(database: DatabaseSync, table: string, columns: Record<string, string>) {
  const existing = new Set(
    (database.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name),
  )
  for (const [name, def] of Object.entries(columns)) {
    if (!existing.has(name)) database.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${def}`)
  }
}

/** Additive, idempotent migrations for databases created before the checkout schema existed. */
function migrateUsersTable(database: DatabaseSync) {
  const row = database.prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'users'").get() as { sql: string } | undefined
  if (!row || row.sql.includes("'accountant'")) return
  // Old table only allowed roles user/admin and had no phone/name/token_version: rebuild it (SQLite cannot alter a CHECK).
  database.exec("PRAGMA foreign_keys = OFF")
  database.exec("BEGIN")
  try {
    database.exec(`CREATE TABLE users_new ${USERS_DEF}`)
    database.exec("INSERT INTO users_new (id, email, password_hash, role, created_at) SELECT id, email, password_hash, role, created_at FROM users")
    database.exec("DROP TABLE users")
    database.exec("ALTER TABLE users_new RENAME TO users")
    database.exec("COMMIT")
  } catch (err) {
    database.exec("ROLLBACK")
    throw err
  } finally {
    database.exec("PRAGMA foreign_keys = ON")
  }
}

function migrate(database: DatabaseSync) {
  migrateUsersTable(database)
  ensureColumns(database, "orders", { carrier: "TEXT NOT NULL DEFAULT ''", tracking_code: "TEXT NOT NULL DEFAULT ''" })
  ensureColumns(database, "orders", ORDER_COLUMNS)
  ensureColumns(database, "order_items", { bundle: "INTEGER NOT NULL DEFAULT 0" })
}

/**
 * Upserts the seed catalog. Existing rows keep their live price and stock; only catalog
 * fields (name, description, image, sku, payload) are refreshed. Set SEED_SYNC_PRODUCTS=reset
 * to ALSO overwrite price and stock (destructive; never use on a live store).
 */
function syncProducts(database: DatabaseSync) {
  const reset = process.env.SEED_SYNC_PRODUCTS === "reset"
  const upsert = database.prepare(
    `INSERT INTO products (id, name, description, price, stock, image_url, sku, payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       name = excluded.name,
       description = excluded.description,
       image_url = excluded.image_url,
       sku = excluded.sku,
       payload = excluded.payload${reset ? ",\n       price = excluded.price,\n       stock = excluded.stock" : ""}`,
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
  if (productCount.c < seedProducts.length || ["1", "reset"].includes(process.env.SEED_SYNC_PRODUCTS ?? "")) {
    syncProducts(database)
  }

  const userCount = database.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }
  if (userCount.c === 0) {
    const strict = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build"
    const email = process.env.SEED_ADMIN_EMAIL || (strict ? "" : "admin@dideban.local")
    const password = process.env.SEED_ADMIN_PASSWORD || (strict ? "" : "ChangeMeAdmin1!")
    if (strict && (!email || password.length < 12 || password === "ChangeMeAdmin1!")) {
      throw new Error("Production needs SEED_ADMIN_EMAIL and a unique SEED_ADMIN_PASSWORD (min 12 chars) to create the first admin")
    }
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
  migrate(db)
  seedIfEmpty(db)
  return db
}

export type DbUser = {
  id: number
  email: string
  password_hash: string
  role: Role
  created_at: string
  phone: string | null
  name: string
  token_version: number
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
  subtotal: number
  bundle_discount: number
  partner_discount: number
  coupon: string
  coupon_discount: number
  shipping_method: string
  shipping_price: number
  payment_method: string
  recipient_name: string
  recipient_phone: string
  province: string
  city: string
  address: string
  postal_code: string
  carrier: string
  tracking_code: string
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
