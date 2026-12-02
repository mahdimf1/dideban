import { error, json, requireUser } from "@/lib/api"
import { can } from "@/lib/permissions"
import { getDb, productToJson, type DbOrder, type DbProduct } from "@/lib/db"
import { expireStaleOrders } from "@/lib/orders"
import { recordMovement } from "@/lib/stock"
import {
  BUNDLE_ROLES,
  PAYMENT_METHODS,
  PROVINCES,
  SHIPPING_METHODS,
  computeTotals,
  isValidCoupon,
} from "@/lib/pricing"

export const runtime = "nodejs"

const MAX_LINES = 50
const MAX_QTY = 99

const toLatinDigits = (value: string) =>
  value
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))

const text = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "")

type Body = {
  items?: { product_id?: unknown; quantity?: unknown; bundle?: unknown }[]
  coupon?: unknown
  shipping_method?: unknown
  payment_method?: unknown
  recipient?: Record<string, unknown>
}

export async function POST(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  let body: Body
  try {
    body = await req.json()
  } catch {
    return error("درخواست نامعتبر است.")
  }

  // ---- recipient / delivery / payment (validated here; never trust the browser)
  const r = body.recipient ?? {}
  const name = text(r.name, 80)
  const phone = toLatinDigits(text(r.phone, 20))
  const province = text(r.province, 40)
  const city = text(r.city, 60)
  const address = text(r.address, 500)
  const postal = toLatinDigits(text(r.postal, 10))
  if (name.length < 3) return error("نام و نام خانوادگی را وارد کنید.")
  if (!/^09\d{9}$/.test(phone)) return error("شماره موبایل معتبر نیست.")
  if (!(PROVINCES as readonly string[]).includes(province)) return error("استان نامعتبر است.")
  if (!city) return error("شهر را وارد کنید.")
  if (address.length < 10) return error("آدرس کامل را وارد کنید.")
  if (postal && !/^\d{10}$/.test(postal)) return error("کد پستی باید ۱۰ رقم باشد.")

  const shippingId = text(body.shipping_method, 20)
  const paymentId = text(body.payment_method, 20)
  const shipping = SHIPPING_METHODS.find((m) => m.id === shippingId)
  const payment = PAYMENT_METHODS.find((m) => m.id === paymentId)
  if (!shipping) return error("روش ارسال نامعتبر است.")
  if (!payment) return error("روش پرداخت نامعتبر است.")
  if (shipping.tehranOnly && province !== "تهران") return error("پیک فقط برای تهران فعال است.")
  if (payment.tehranOnly && province !== "تهران") return error("پرداخت در محل فقط برای تهران فعال است.")

  const coupon = text(body.coupon, 30).toUpperCase()
  if (coupon && !isValidCoupon(coupon)) return error("کد تخفیف معتبر نیست.")

  // ---- items: validate, then merge duplicates of the same product/bundle flag
  const items = body.items
  if (!Array.isArray(items) || items.length === 0) return error("سبد خرید خالی است.")
  if (items.length > MAX_LINES) return error("تعداد اقلام سبد بیش از حد مجاز است.")

  const lines = new Map<string, { product_id: number; bundle: boolean; quantity: number }>()
  for (const item of items) {
    const productId = Number(item?.product_id)
    const quantity = Number(item?.quantity)
    if (!Number.isInteger(productId) || productId < 1 || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY) {
      return error("یکی از اقلام سبد نامعتبر است.")
    }
    const bundle = item.bundle === true
    const key = `${productId}:${bundle ? 1 : 0}`
    const prev = lines.get(key)
    const merged = (prev?.quantity ?? 0) + quantity
    if (merged > MAX_QTY) return error("تعداد یک کالا بیش از حد مجاز است.")
    lines.set(key, { product_id: productId, bundle, quantity: merged })
  }

  const db = getDb()
  expireStaleOrders(db) // release stock held by unpaid orders before checking availability
  const products = new Map<number, DbProduct>()
  const wanted = new Map<number, number>() // product_id -> total quantity across lines
  for (const line of lines.values()) {
    if (!products.has(line.product_id)) {
      const row = db.prepare("SELECT * FROM products WHERE id = ?").get(line.product_id) as DbProduct | undefined
      if (!row) return error("یکی از کالاهای سبد دیگر موجود نیست.", 404)
      products.set(line.product_id, row)
    }
    wanted.set(line.product_id, (wanted.get(line.product_id) ?? 0) + line.quantity)
  }
  for (const [productId, qty] of wanted) {
    const row = products.get(productId)!
    if (row.stock < qty) return error(`موجودی «${row.name}» کافی نیست.`, 409)
  }

  // ---- a "bundle" discount is only valid for a complete designer system
  const bundleLines = [...lines.values()].filter((l) => l.bundle)
  if (bundleLines.length) {
    const roles = new Set(
      bundleLines.map((l) => String((productToJson(products.get(l.product_id)!) as Record<string, unknown>).designerRole ?? "")),
    )
    if (!BUNDLE_ROLES.every((role) => roles.has(role))) {
      return error("بستهٔ طراحی‌شده کامل نیست؛ بسته را دوباره از طراح سیستم اضافه کنید.")
    }
  }

  let subtotal = 0
  let bundleSubtotal = 0
  for (const line of lines.values()) {
    const amount = products.get(line.product_id)!.price * line.quantity
    subtotal += amount
    if (line.bundle) bundleSubtotal += amount
  }
  const totals = computeTotals({ subtotal, bundleSubtotal, coupon, shippingId, partner: auth.role === "partner" })

  const insertOrder = db.prepare(
    `INSERT INTO orders (
       user_id, total_price, status, subtotal, bundle_discount, partner_discount, coupon, coupon_discount,
       shipping_method, shipping_price, payment_method,
       recipient_name, recipient_phone, province, city, address, postal_code
     ) VALUES (?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
  const insertItem = db.prepare(
    "INSERT INTO order_items (order_id, product_id, quantity, price_at_time, bundle) VALUES (?, ?, ?, ?, ?)",
  )
  const decStock = db.prepare("UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?")

  let orderId = 0
  db.exec("BEGIN")
  try {
    const result = insertOrder.run(
      auth.sub, totals.total, totals.subtotal, totals.bundleDiscount, totals.partnerDiscount, coupon, totals.couponDiscount,
      shipping.id, totals.shipping, payment.id, name, phone, province, city, address, postal,
    )
    orderId = Number(result.lastInsertRowid)
    for (const [productId, qty] of wanted) {
      if (decStock.run(qty, productId, qty).changes !== 1) throw new Error("stock race")
      recordMovement(db, productId, -qty, "order", orderId, auth.sub)
    }
    for (const line of lines.values()) {
      insertItem.run(orderId, line.product_id, line.quantity, products.get(line.product_id)!.price, line.bundle ? 1 : 0)
    }
    db.exec("COMMIT")
  } catch (err) {
    db.exec("ROLLBACK")
    console.error("[orders] create failed", err)
    return error("ثبت سفارش ناموفق بود؛ دوباره تلاش کنید.", 500)
  }

  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as DbOrder
  console.log("[orders] created", orderId, "user", auth.sub)
  return json({ order, totals }, 201)
}

export async function GET(req: Request) {
  const auth = requireUser(req)
  if (auth instanceof Response) return auth

  const db = getDb()
  expireStaleOrders(db)
  const rows =
    can(auth.role, "orders.read")
      ? (db.prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 100").all() as DbOrder[])
      : (db
          .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100")
          .all(auth.sub) as DbOrder[])

  return json({ items: rows })
}
