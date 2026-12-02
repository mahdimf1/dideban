// Run from the repo root:  node scripts/test-orders.cjs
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
const u = createUser('buyer@example.com', 'password123'); const admin = db.prepare("SELECT * FROM users WHERE role='admin'").get();
const tok = signToken(u);

const all = db.prepare('SELECT * FROM products').all().map(r => productToJson(r));
const pick = role => all.find(p => p.designerRole === role && p.stock > 5);
const cam = pick('camera_ip'), nvr = pick('nvr'), drive = pick('drive'), sw = pick('switch_poe');
assert(cam && nvr && drive && sw, 'bundle products exist in seed');
const recipient = { name: 'علی رضایی', phone: '۰۹۱۲۱۲۳۴۵۶۷', province: 'تهران', city: 'تهران', address: 'خیابان ولیعصر، پلاک ۱۰، واحد ۲', postal: '1234567890' };
const call = async (body, token = tok) => { const res = await orders.POST(new Request('http://x/api/orders', { method: 'POST', headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' }, body: JSON.stringify(body) })); return { status: res.status, data: await res.json() }; };
const stock = id => db.prepare('SELECT stock FROM products WHERE id=?').get(id).stock;
const base = { shipping_method: 'post', payment_method: 'online', coupon: '', recipient };

(async () => {
  // 1) unauthenticated
  let r = await orders.POST(new Request('http://x', { method: 'POST', body: '{}' })); assert.strictEqual(r.status, 401);
  // 2) simple order: price from DB (client sends none), address stored, stock decremented
  const s0 = stock(cam.id);
  r = await call({ ...base, items: [{ product_id: cam.id, quantity: 2 }], coupon: 'didban10' });
  assert.strictEqual(r.status, 201, JSON.stringify(r.data));
  const sub = cam.price * 2, goods = sub, cdisc = Math.round(goods * 0.1), ship = goods >= 10_000_000 ? 0 : 85_000;
  assert.strictEqual(r.data.order.total_price, goods - cdisc + ship);
  assert.strictEqual(r.data.order.recipient_phone, '09121234567'); assert.strictEqual(r.data.order.province, 'تهران'); assert.strictEqual(r.data.order.coupon, 'DIDBAN10');
  assert.strictEqual(stock(cam.id), s0 - 2);
  // 3) duplicates merge, stock aggregated
  const s1 = stock(drive.id);
  r = await call({ ...base, items: [{ product_id: drive.id, quantity: 1 }, { product_id: drive.id, quantity: 2 }] });
  assert.strictEqual(r.status, 201); assert.strictEqual(stock(drive.id), s1 - 3);
  assert.strictEqual(db.prepare('SELECT COUNT(*) c FROM order_items WHERE order_id=?').get(r.data.order.id).c, 1);
  // 4) oversell rejected (409), stock untouched, no order row
  const nOrders = db.prepare('SELECT COUNT(*) c FROM orders').get().c, s2 = stock(nvr.id);
  r = await call({ ...base, items: [{ product_id: nvr.id, quantity: 99 }] }); assert.strictEqual(r.status, 409); assert.strictEqual(stock(nvr.id), s2);
  assert.strictEqual(db.prepare('SELECT COUNT(*) c FROM orders').get().c, nOrders);
  // 5) bundle discount only for a complete system
  const full = [cam, nvr, drive, sw].map(p => ({ product_id: p.id, quantity: 1, bundle: true }));
  r = await call({ ...base, items: full }); assert.strictEqual(r.status, 201, JSON.stringify(r.data));
  const bsub = cam.price + nvr.price + drive.price + sw.price;
  assert.strictEqual(r.data.order.bundle_discount, Math.round(bsub * 0.05));
  r = await call({ ...base, items: full.slice(0, 2) }); assert.strictEqual(r.status, 400); // cheating: partial bundle
  // 6) validation
  for (const [k, v] of [['phone', '123'], ['province', 'Atlantis'], ['address', 'کوتاه'], ['postal', '12']]) {
    r = await call({ ...base, recipient: { ...recipient, [k]: v }, items: [{ product_id: sw.id, quantity: 1 }] }); assert.strictEqual(r.status, 400, k);
  }
  r = await call({ ...base, shipping_method: 'courier', recipient: { ...recipient, province: 'فارس' }, items: [{ product_id: sw.id, quantity: 1 }] }); assert.strictEqual(r.status, 400);
  r = await call({ ...base, payment_method: 'cod', recipient: { ...recipient, province: 'گیلان' }, items: [{ product_id: sw.id, quantity: 1 }] }); assert.strictEqual(r.status, 400);
  r = await call({ ...base, coupon: 'constructor', items: [{ product_id: sw.id, quantity: 1 }] }); assert.strictEqual(r.status, 400);
  r = await call({ ...base, items: [{ product_id: sw.id, quantity: -1 }] }); assert.strictEqual(r.status, 400);
  r = await call({ ...base, items: [{ product_id: 99999999, quantity: 1 }] }); assert.strictEqual(r.status, 404);
  // 7) deleted user's still-valid token is rejected
  const ghost = signToken({ id: 9999, email: 'g@x.y', role: 'admin' });
  r = await call({ ...base, items: [{ product_id: sw.id, quantity: 1 }] }, ghost); assert.strictEqual(r.status, 401);
  // 8) role is read from DB, not the token: a user token forged as admin is downgraded
  const fake = signToken({ id: u.id, email: u.email, role: 'admin' });
  const g = await orders.GET(new Request('http://x', { headers: { authorization: 'Bearer ' + fake } })); const gd = await g.json();
  assert(gd.items.every(o => o.user_id === u.id), 'user must only see own orders');
  console.log('orders API OK (' + db.prepare('SELECT COUNT(*) c FROM orders').get().c + ' orders created)');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
