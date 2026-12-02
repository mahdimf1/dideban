// Run from the repo root:  node scripts/test-pricing-db-auth.cjs
// Needs only `typescript` (already a devDependency) and Node 22+ (node:sqlite).
const ts = require('typescript');
const fs = require('fs'), path = require('path'), Module = require('module');
const root = process.cwd();
const os = require('os');
const orig = Module._resolveFilename;
Module._resolveFilename = function (req, ...a) {
  if (req.startsWith('@/')) req = path.join(root, req.slice(2));
  return orig.call(this, req, ...a);
};
require.extensions['.ts'] = function (m, file) {
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: 'commonjs', target: 'es2022', esModuleInterop: true } });
  m._compile(out.outputText, file);
};
const assert = require('assert');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt-')); process.env.DATA_DIR = dir; process.env.NODE_ENV = 'test';

// ---- pricing
const P = require(root + '/lib/pricing.ts');
let t = P.computeTotals({ subtotal: 1000000, bundleSubtotal: 400000, coupon: 'DIDBAN10', shippingId: 'post' });
assert.deepStrictEqual(t, { subtotal: 1000000, bundleDiscount: 20000, partnerDiscount: 0, couponDiscount: 98000, shipping: 85000, total: 967000 });
assert.strictEqual(P.computeTotals({ subtotal: 12000000, bundleSubtotal: 0, coupon: '', shippingId: 'tipax' }).shipping, 0); // free shipping
assert.strictEqual(P.isValidCoupon('constructor'), false); assert.strictEqual(P.isValidCoupon('toString'), false); assert.strictEqual(P.isValidCoupon('NASB5'), true);
const pt = P.computeTotals({ subtotal: 1000000, bundleSubtotal: 0, coupon: '', shippingId: 'post', partner: true }); assert.strictEqual(pt.partnerDiscount, 80000); assert.strictEqual(pt.total, 920000 + 85000);
console.log('pricing OK');

// ---- db: legacy schema -> migrate; sync keeps live stock/price
const { DatabaseSync } = require('node:sqlite');
const legacy = new DatabaseSync(path.join(dir, 'dideban.db'));
legacy.exec(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')), created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', price INTEGER NOT NULL, stock INTEGER NOT NULL DEFAULT 0, image_url TEXT, sku TEXT UNIQUE, created_at TEXT NOT NULL DEFAULT (datetime('now')), payload TEXT NOT NULL DEFAULT '{}');
CREATE TABLE orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), total_price INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now')), updated_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE, product_id INTEGER NOT NULL REFERENCES products(id), quantity INTEGER NOT NULL CHECK (quantity > 0), price_at_time INTEGER NOT NULL);
INSERT INTO products (id,name,price,stock,sku) VALUES (1,'old name',111,7,'SKU-A');`);
legacy.close();
const { getDb } = require(root + '/lib/db.ts');
const db = getDb();
const cols = db.prepare('PRAGMA table_info(orders)').all().map(c => c.name);
for (const c of ['subtotal','address','postal_code','bundle_discount','shipping_price']) assert(cols.includes(c), 'missing col ' + c);
assert(db.prepare('PRAGMA table_info(order_items)').all().some(c => c.name === 'bundle'));
const p1 = db.prepare('SELECT * FROM products WHERE id = 1').get();
assert.strictEqual(p1.stock, 7); assert.strictEqual(p1.price, 111);   // live values preserved (count < seed => sync ran)
assert.notStrictEqual(p1.name, 'old name');                            // catalog text refreshed
console.log('db migrate + safe sync OK, products:', db.prepare('SELECT COUNT(*) c FROM products').get().c);
getDb().exec('SELECT 1');
// production guards
process.env.NODE_ENV = 'production'; delete process.env.AUTH_SECRET;
const A = require(root + '/lib/auth.ts');
assert.throws(() => A.signToken({ id: 1, email: 'a@b.c', role: 'admin' }), /AUTH_SECRET/);
process.env.AUTH_SECRET = 'change-me-in-production-please'; assert.throws(() => A.signToken({ id: 1, email: 'a', role: 'user' }), /AUTH_SECRET/);
process.env.AUTH_SECRET = 'x'.repeat(40); const tok = A.signToken({ id: 1, email: 'a@b.c', role: 'user' }); assert.strictEqual(A.verifyToken(tok).sub, 1);
console.log('auth guards OK');
