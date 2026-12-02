// Run from the repo root:  node scripts/test-lifecycle.cjs
// Needs only `typescript` (already a devDependency) and Node 22+ (node:sqlite).
const ts = require('typescript');
const fs = require('fs'), path = require('path'), Module = require('module'), assert = require('assert');
const root = process.cwd();
const os = require('os');
const stubPath = path.join(os.tmpdir(), 'dideban-next-server-stub.js');
fs.writeFileSync(stubPath, 'module.exports = { NextResponse: { json: (d, i) => Response.json(d, i) } };');
const orig = Module._resolveFilename;
Module._resolveFilename = function (req, ...a) {
  if (req === 'next/server') return stubPath;
  if (req.startsWith('@/')) req = path.join(root, req.slice(2));
  return orig.call(this, req, ...a);
};
require.extensions['.ts'] = function (m, file) {
  m._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022', esModuleInterop: true } }).outputText, file);
};
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt2-')); process.env.DATA_DIR = dir; process.env.NODE_ENV = 'test';
const { getDb, productToJson } = require(root + '/lib/db.ts');
const { createUser, signToken } = require(root + '/lib/auth.ts');
const orders = require(root + '/app/api/orders/route.ts');
const db = getDb();
const { rateLimit, resetRateLimit } = require(root + '/lib/rate-limit.ts');
const login = require(root + '/app/api/auth/login/route.ts');
const register = require(root + '/app/api/auth/register/route.ts');
const one = require(root + '/app/api/orders/[id]/route.ts');

const buyer = createUser('buyer@example.com', 'password123');
const other = createUser('other@example.com', 'password123');
const admin = db.prepare("SELECT * FROM users WHERE role='admin'").get();
const T = u => 'Bearer ' + signToken(u);
const prod = productToJson(db.prepare('SELECT * FROM products WHERE stock > 10 LIMIT 1').get());
const recipient = { name: 'علی رضایی', phone: '09121234567', province: 'تهران', city: 'تهران', address: 'خیابان ولیعصر، پلاک ۱۰، واحد ۲', postal: '' };
const stock = () => db.prepare('SELECT stock FROM products WHERE id=?').get(prod.id).stock;
const mk = async (u, qty = 2) => { const r = await orders.POST(new Request('http://x', { method: 'POST', headers: { authorization: T(u) }, body: JSON.stringify({ items: [{ product_id: prod.id, quantity: qty }], shipping_method: 'post', payment_method: 'online', coupon: '', recipient }) })); return (await r.json()).order; };
const patch = async (u, id, status) => { const r = await one.PATCH(new Request('http://x', { method: 'PATCH', headers: { authorization: T(u) }, body: JSON.stringify({ status }) }), { params: Promise.resolve({ id: String(id) }) }); return { status: r.status, data: await r.json() }; };
const post = (route, body) => route.POST(new Request('http://x', { method: 'POST', body: JSON.stringify(body) }));

(async () => {
  // ---- limiter unit
  assert.strictEqual(rateLimit('k', 2, 1000, 0).ok, true); assert.strictEqual(rateLimit('k', 2, 1000, 1).ok, true);
  const blocked = rateLimit('k', 2, 1000, 2); assert.strictEqual(blocked.ok, false); assert(blocked.retryAfter >= 1);
  assert.strictEqual(rateLimit('k', 2, 1000, 1500).ok, true); // window passed

  // ---- login throttling: 8 wrong attempts allowed, 9th blocked; success resets
  for (let i = 0; i < 8; i++) assert.strictEqual((await post(login, { email: 'buyer@example.com', password: 'wrong-password' })).status, 401);
  let r = await post(login, { email: 'buyer@example.com', password: 'wrong-password' }); assert.strictEqual(r.status, 429); assert(r.headers.get('retry-after'));
  r = await post(login, { email: 'buyer@example.com', password: 'password123' }); assert.strictEqual(r.status, 429); // even the right password is blocked while locked
  resetRateLimit('login:email:buyer@example.com');
  for (let i = 0; i < 5; i++) await post(login, { email: 'buyer@example.com', password: 'nope-nope-nope' });
  assert.strictEqual((await post(login, { email: 'buyer@example.com', password: 'password123' })).status, 200);
  for (let i = 0; i < 8; i++) assert.strictEqual((await post(login, { email: 'buyer@example.com', password: 'nope-nope-nope' })).status, 401); // counter was reset by success
  // forged X-Forwarded-For must not bypass the per-email limit
  r = await login.POST(new Request('http://x', { method: 'POST', headers: { 'x-forwarded-for': '9.9.9.9' }, body: JSON.stringify({ email: 'buyer@example.com', password: 'nope-nope-nope' }) })); assert.strictEqual(r.status, 429);
  // register cap (no trusted proxy => global bucket of 60/hour)
  let last; for (let i = 0; i < 61; i++) last = (await post(register, { email: `bot${i}@example.com`, password: 'password123' })).status;
  assert.strictEqual(last, 429);
  console.log('rate limiting OK');

  // ---- lifecycle
  const s0 = stock();
  let o = await mk(buyer, 3); assert.strictEqual(stock(), s0 - 3);
  assert.strictEqual((await patch(buyer, o.id, 'paid')).status, 403);               // user cannot self-confirm payment
  assert.strictEqual((await patch(other, o.id, 'cancelled')).status, 404);          // cannot touch someone else's order
  r = await patch(buyer, o.id, 'cancelled'); assert.strictEqual(r.status, 200); assert.strictEqual(r.data.order.status, 'cancelled'); assert.strictEqual(stock(), s0);
  assert.strictEqual((await patch(buyer, o.id, 'cancelled')).status, 403);          // second cancel: no double restock
  assert.strictEqual((await patch(admin, o.id, 'cancelled')).status, 409);
  assert.strictEqual(stock(), s0);
  o = await mk(buyer, 1);
  assert.strictEqual((await patch(admin, o.id, 'shipped')).status, 409);            // cannot skip steps
  for (const st of ['paid', 'processing', 'shipped', 'delivered']) assert.strictEqual((await patch(admin, o.id, st)).status, 200, st);
  assert.strictEqual((await patch(buyer, o.id, 'cancelled')).status, 403);
  assert.strictEqual((await patch(admin, o.id, 'bogus')).status, 400);
  const afterDelivered = stock();

  // ---- expiry releases stock
  const s1 = stock(); o = await mk(buyer, 4); assert.strictEqual(stock(), s1 - 4);
  db.prepare("UPDATE orders SET created_at = datetime('now','-3 hours') WHERE id=?").run(o.id);
  const g = await orders.GET(new Request('http://x', { headers: { authorization: T(buyer) } })); const list = (await g.json()).items;
  assert.strictEqual(list.find(x => x.id === o.id).status, 'expired'); assert.strictEqual(stock(), s1);
  // a fresh order is not expired
  const fresh = await mk(buyer, 1); await orders.GET(new Request('http://x', { headers: { authorization: T(buyer) } }));
  assert.strictEqual(db.prepare('SELECT status FROM orders WHERE id=?').get(fresh.id).status, 'pending');
  console.log('order lifecycle OK');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
