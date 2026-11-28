import { error, json, requireUser } from "@/lib/api"
import { getDb, type DbOrder, type DbProduct } from "@/lib/db"

export const runtime = "nodejs"

type OrderItemInput = { product_id: number; quantity: number }

export async function POST(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  let body: { items?: OrderItemInput[] }
  try {
    body = await req.json()
  } catch {
    return error("Invalid JSON")
  }

  const items = body.items
  if (!Array.isArray(items) || items.length === 0) return error("items required")

  const db = getDb()
  const resolved: { product_id: number; quantity: number; price: number }[] = []
  let total = 0

  for (const item of items) {
    const productId = Number(item.product_id)
    const quantity = Number(item.quantity)
    if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1) {
      return error("invalid item")
    }
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId) as DbProduct | undefined
    if (!product) return error(`product ${productId} not found`, 404)
    if (product.stock < quantity) return error(`insufficient stock for product ${productId}`, 409)
    resolved.push({ product_id: productId, quantity, price: product.price })
    total += product.price * quantity
  }

  const create = db.prepare(
    "INSERT INTO orders (user_id, total_price, status) VALUES (?, ?, 'pending')",
  )
  const insertItem = db.prepare(
    "INSERT INTO order_items (order_id, product_id, quantity, price_at_time) VALUES (?, ?, ?, ?)",
  )
  const decStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?")

  let orderId = 0
  db.exec("BEGIN")
  try {
    const result = create.run(auth.sub, total)
    orderId = Number(result.lastInsertRowid)
    for (const item of resolved) {
      const stockResult = decStock.run(item.quantity, item.product_id, item.quantity)
      if (stockResult.changes !== 1) throw new Error("stock race")
      insertItem.run(orderId, item.product_id, item.quantity, item.price)
    }
    db.exec("COMMIT")
  } catch (err) {
    db.exec("ROLLBACK")
    console.error("[orders] create failed", err)
    return error("Could not create order", 500)
  }

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder
  console.log("[orders] created", orderId, "user", auth.sub)
  return json({ order }, 201)
}

export async function GET(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  const db = getDb()
  const rows =
    auth.role === "admin"
      ? (db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100").all() as DbOrder[])
      : (db
          .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100")
          .all(auth.sub) as DbOrder[])

  return json({ items: rows })
}
