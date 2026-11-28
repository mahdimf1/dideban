/** Assert-based smoke check for Phase 1 APIs. Usage: node scripts/smoke-api.mjs [baseUrl] */
const base = process.argv[2] || "http://127.0.0.1:3000"

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

async function main() {
  const email = `user${Date.now()}@example.com`
  const password = "TestPass12"

  const products = await fetch(`${base}/api/products`).then((r) => r.json())
  assert(Array.isArray(products.items) && products.items.length > 0, "products empty")

  const reg = await fetch(`${base}/api/auth/register`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  assert(reg.status === 201, `register ${reg.status}`)
  const { token } = await reg.json()
  assert(token, "no token")

  const order = await fetch(`${base}/api/orders`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ items: [{ product_id: products.items[0].id, quantity: 1 }] }),
  })
  assert(order.status === 201, `order ${order.status}`)
  const created = await order.json()

  const got = await fetch(`${base}/api/orders/${created.order.id}`, {
    headers: { authorization: `Bearer ${token}` },
  })
  assert(got.status === 200, `get order ${got.status}`)

  const denied = await fetch(`${base}/api/orders/${created.order.id}`)
  assert(denied.status === 401, "expected 401 without token")

  console.log("smoke-api ok", { email, orderId: created.order.id, products: products.total })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
