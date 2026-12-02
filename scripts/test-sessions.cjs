// Run from the repo root:  node scripts/test-sessions.cjs
const ts = require('typescript');
const fs = require('fs'), path = require('path'), os = require('os'), Module = require('module'), assert = require('assert');
const root = process.cwd();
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
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt4-')); process.env.DATA_DIR = dir; process.env.NODE_ENV = 'test';

// ---- legacy database (users limited to user/admin) must be migrated without losing users or order links
const { DatabaseSync } = require('node:sqlite');
const legacy = new DatabaseSync(path.join(dir, 'dideban.db'));
legacy.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')), created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', price INTEGER NOT NULL, stock INTEGER NOT NULL DEFAULT 0, image_url TEXT, sku TEXT UNIQUE, created_at TEXT NOT NULL DEFAULT (datetime('now')), payload TEXT NOT NULL DEFAULT '{}');
CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), total_price INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK (quantity > 0), price_at_time INTEGER NOT NULL);`);
const { hashPassword } = require(root + '/lib/password.ts');
legacy.prepare("INSERT INTO users (email, password_hash, role) VALUES ('old@example.com', ?, 'admin')").run(hashPassword('oldpassword1'));
legacy.exec("INSERT INTO orders (user_id, total_price) VALUES (1, 500)");
legacy.close();

const { getDb } = require(root + '/lib/db.ts');
const db = getDb();
assert.strictEqual(db.prepare("SELECT role FROM users WHERE email='old@example.com'").get().role, 'admin');
assert.strictEqual(db.prepare('SELECT COUNT(*) c FROM orders WHERE user_id = 1').get().c, 1);
db.prepare("UPDATE users SET role = 'accountant' WHERE id = 1"); // CHECK now accepts the new roles
db.exec("UPDATE users SET role = 'accountant' WHERE id = 1"); db.exec("UPDATE users SET role = 'admin' WHERE id = 1");
assert.strictEqual(db.prepare('PRAGMA foreign_key_check').all().length, 0);
console.log('users table migration OK');

const { createUser, signToken } = require(root + '/lib/auth.ts');
const login = require(root + '/app/api/auth/login/route.ts');
const logout = require(root + '/app/api/auth/logout/route.ts');
const me = require(root + '/app/api/auth/me/route.ts');
const orders = require(root + '/app/api/orders/route.ts');
const one = require(root + '/app/api/orders/[id]/route.ts');
const { productToJson } = require(root + '/lib/db.ts');
const perms = require(root + '/lib/permissions.ts');

const H = (o = {}) => ({ 'content-type': 'application/json', ...o });
const cookieOf = res => { const sc = res.headers.get('set-cookie'); return sc ? sc.split(';')[0] : ''; };

(async () => {
  // ---- cookie login
  createUser('shopper@example.com', 'password123');
  let r = await login.POST(new Request('http://shop.test/api/auth/login', { method: 'POST', headers: H(), body: JSON.stringify({ email: 'shopper@example.com', password: 'password123' }) }));
  assert.strictEqual(r.status, 200);
  const sc = r.headers.get('set-cookie'); assert(/HttpOnly/i.test(sc) && /SameSite=Lax/i.test(sc) && /Path=\//.test(sc) && !/Secure/i.test(sc), sc);
  const body = await r.json(); assert(!('token' in body), 'token must not be exposed to JS'); assert.strictEqual(body.user.email, 'shopper@example.com');
  const cookie = cookieOf(r);
  // Secure flag appears automatically behind an HTTPS proxy
  r = await login.POST(new Request('http://shop.test/api/auth/login', { method: 'POST', headers: H({ 'x-forwarded-proto': 'https' }), body: JSON.stringify({ email: 'shopper@example.com', password: 'password123' }) }));
  assert(/; Secure/i.test(r.headers.get('set-cookie')));
  // /me
  r = await me.GET(new Request('http://shop.test/api/auth/me', { headers: { cookie } })); let d = await r.json(); assert.strictEqual(d.user.email, 'shopper@example.com'); assert.deepStrictEqual(d.permissions, []);
  r = await me.GET(new Request('http://shop.test/api/auth/me')); d = await r.json(); assert.strictEqual(d.user, null); assert.strictEqual(r.status, 200);
  r = await me.GET(new Request('http://shop.test/api/auth/me', { headers: { cookie: 'didban_session=garbage' } })); assert.strictEqual((await r.json()).user, null);

  // ---- CSRF: cookie-authenticated writes need same-origin evidence
  const prod = productToJson(db.prepare('SELECT * FROM products WHERE stock > 10 LIMIT 1').get());
  const payload = JSON.stringify({ items: [{ product_id: prod.id, quantity: 1 }], shipping_method: 'post', payment_method: 'online', coupon: '', recipient: { name: 'علی رضایی', phone: '09121234567', province: 'تهران', city: 'تهران', address: 'خیابان ولیعصر، پلاک ۱۰، واحد ۲', postal: '' } });
  const post = headers => orders.POST(new Request('http://shop.test/api/orders', { method: 'POST', headers: H(headers), body: payload })).then(x => x.status);
  assert.strictEqual(await post({ cookie }), 403, 'no origin evidence');
  assert.strictEqual(await post({ cookie, origin: 'https://evil.example' }), 403, 'cross-origin');
  assert.strictEqual(await post({ cookie, 'sec-fetch-site': 'cross-site' }), 403, 'cross-site fetch metadata');
  assert.strictEqual(await post({ cookie, origin: 'http://shop.test' }), 201, 'same origin');
  assert.strictEqual(await post({ cookie, 'sec-fetch-site': 'same-origin' }), 201);
  assert.strictEqual(await post({ authorization: 'Bearer ' + signToken(db.prepare("SELECT * FROM users WHERE email='shopper@example.com'").get()) }), 201, 'bearer clients are not CSRF-prone');
  r = await orders.GET(new Request('http://shop.test/api/orders', { headers: { cookie } })); assert.strictEqual(r.status, 200, 'GET with cookie needs no origin');
  console.log('cookie sessions + CSRF OK');

  // ---- logout clears cookie; token_version revokes sessions
  r = await logout.POST(new Request('http://shop.test/api/auth/logout', { method: 'POST' })); assert(/Max-Age=0/.test(r.headers.get('set-cookie')));
  db.prepare("UPDATE users SET token_version = token_version + 1 WHERE email='shopper@example.com'").run();
  r = await orders.GET(new Request('http://shop.test/api/orders', { headers: { cookie } })); assert.strictEqual(r.status, 401, 'old session revoked');
  r = await me.GET(new Request('http://shop.test/api/auth/me', { headers: { cookie } })); assert.strictEqual((await r.json()).user, null);
  console.log('logout + revocation OK');

  // ---- RBAC
  assert.deepStrictEqual(perms.permissionsOf('user'), []); assert(perms.can('admin', 'products.write')); assert(!perms.can('support', 'products.write'));
  assert(perms.can('warehouse', 'inventory.write') && !perms.can('accountant', 'inventory.write'));
  const staff = {}; for (const role of ['accountant', 'warehouse', 'sales', 'support']) { const u = createUser(role + '@example.com', 'password123', role); staff[role] = 'Bearer ' + signToken(u); }
  const buyer = createUser('buyer2@example.com', 'password123'); const bt = 'Bearer ' + signToken(buyer);
  const mk = await orders.POST(new Request('http://x', { method: 'POST', headers: H({ authorization: bt }), body: payload })); const oid = (await mk.json()).order.id;
  const patch = async (auth, status) => (await one.PATCH(new Request('http://x', { method: 'PATCH', headers: H({ authorization: auth }), body: JSON.stringify({ status }) }), { params: Promise.resolve({ id: String(oid) }) })).status;
  assert.strictEqual(await patch(staff.sales, 'paid'), 403);
  assert.strictEqual(await patch(staff.support, 'paid'), 403);
  assert.strictEqual(await patch(staff.warehouse, 'paid'), 403, 'warehouse cannot confirm payment');
  assert.strictEqual(await patch(staff.accountant, 'paid'), 200);
  assert.strictEqual(await patch(staff.accountant, 'shipped'), 403, 'accountant cannot ship');
  assert.strictEqual(await patch(staff.warehouse, 'processing'), 200);
  assert.strictEqual(await patch(staff.warehouse, 'shipped'), 200);
  // staff can read every order, a normal user only their own
  const listed = async auth => (await (await orders.GET(new Request('http://x', { headers: { authorization: auth } }))).json()).items;
  assert((await listed(staff.support)).length >= 3); assert((await listed(bt)).every(o => o.user_id === buyer.id));
  console.log('RBAC OK');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
