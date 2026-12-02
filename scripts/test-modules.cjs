// Run from the repo root:  node scripts/test-modules.cjs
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
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt5-')); process.env.NODE_ENV = 'test'; process.env.SMS_PROVIDER = 'memory';
const R = p => require(root + '/' + p);

const { getDb } = R('lib/db.ts'); const { createUser, signToken } = R('lib/auth.ts'); const db = getDb();
const H = (o = {}) => ({ 'content-type': 'application/json', ...o });
const asUser = u => 'Bearer ' + signToken(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id));
const call = (route, method, auth, body, url = 'http://x/api', ctx) => route[method](new Request(url, { method, headers: H(auth ? { authorization: auth } : {}), body: body === undefined ? undefined : JSON.stringify(body) }), ctx);
const params = id => ({ params: Promise.resolve({ id: String(id) }) });
const j = async r => ({ status: r.status, data: await r.json().catch(() => null) });
const mkStaff = role => asUser(createUser(role + '@example.com', 'password123', role));
const admin = 'Bearer ' + signToken(db.prepare("SELECT * FROM users WHERE role='admin'").get());
const staff = { accountant: mkStaff('accountant'), warehouse: mkStaff('warehouse'), sales: mkStaff('sales'), support: mkStaff('support') };
const buyerU = createUser('buyer@example.com', 'password123'); const buyer = asUser(buyerU);
const other = asUser(createUser('other@example.com', 'password123'));
const recipient = { name: 'علی رضایی', phone: '09121234567', province: 'تهران', city: 'تهران', address: 'خیابان ولیعصر، پلاک ۱۰، واحد ۲', postal: '' };
const order = (auth, pid, qty = 1) => call(R('app/api/orders/route.ts'), 'POST', auth, { items: [{ product_id: pid, quantity: qty }], shipping_method: 'post', payment_method: 'online', coupon: '', recipient });

(async () => {
  // ================= OTP
  const otp = { req: R('app/api/auth/otp/request/route.ts'), ver: R('app/api/auth/otp/verify/route.ts') };
  const login = R('app/api/auth/login/route.ts');
  const lastCode = () => { const m = globalThis.__sms.at(-1); return { phone: m.phone, code: /(\d{6})/.exec(m.text)[1] }; };
  assert.strictEqual((await j(await call(otp.req, 'POST', null, { phone: '123' }))).status, 400);
  assert.strictEqual((await j(await call(otp.req, 'POST', null, { phone: '۰۹۱۲۳۴۵۶۷۸۹' }))).status, 200);
  let c = lastCode(); assert.strictEqual(c.phone, '09123456789');
  const wrong = c.code === '111111' ? '222222' : '111111';
  assert.strictEqual((await j(await call(otp.ver, 'POST', null, { phone: c.phone, code: wrong }))).status, 400);
  let r = await call(otp.ver, 'POST', null, { phone: c.phone, code: c.code }); assert.strictEqual(r.status, 200);
  assert(/HttpOnly/.test(r.headers.get('set-cookie'))); assert.strictEqual((await r.json()).user.phone, '09123456789');
  assert.strictEqual((await j(await call(otp.ver, 'POST', null, { phone: c.phone, code: c.code }))).status, 400, 'code is single use');
  assert.strictEqual(db.prepare("SELECT COUNT(*) c FROM users WHERE phone='09123456789'").get().c, 1);
  // phone-only accounts cannot be entered through the e-mail form
  for (const pw of ['!', 'x', 'password123']) assert.strictEqual((await j(await call(login, 'POST', null, { email: '09123456789@phone.dideban.local', password: pw }))).status, 401);
  // 5 wrong guesses burn the code
  await call(otp.req, 'POST', null, { phone: '09120000001' }); c = lastCode();
  for (let i = 0; i < 5; i++) await call(otp.ver, 'POST', null, { phone: c.phone, code: wrong });
  assert.strictEqual((await j(await call(otp.ver, 'POST', null, { phone: c.phone, code: c.code }))).status, 429);
  // expiry
  await call(otp.req, 'POST', null, { phone: '09120000002' }); c = lastCode();
  db.prepare('UPDATE otp_codes SET expires_at = ? WHERE phone = ?').run(Date.now() - 1000, c.phone);
  assert.strictEqual((await j(await call(otp.ver, 'POST', null, { phone: c.phone, code: c.code }))).status, 400);
  // per-phone request limit (3 / 10 min)
  for (let i = 0; i < 3; i++) await call(otp.req, 'POST', null, { phone: '09120000003' });
  assert.strictEqual((await call(otp.req, 'POST', null, { phone: '09120000003' })).status, 429);
  // unconfigured provider => 503 (never pretends)
  process.env.SMS_PROVIDER = ''; assert.strictEqual((await call(otp.req, 'POST', null, { phone: '09120000004' })).status, 503); process.env.SMS_PROVIDER = 'memory';
  console.log('OTP OK');

  // ================= admin products + stock
  const P = R('app/api/admin/products/route.ts'), PI = R('app/api/admin/products/[id]/route.ts');
  const newP = { name: 'دوربین تست', price: 1000000, stock: 4, sku: 'TEST-1', category: 'دوربین مداربسته', brand: 'تست' };
  assert.strictEqual((await call(P, 'POST', buyer, newP)).status, 403); assert.strictEqual((await call(P, 'POST', staff.warehouse, newP)).status, 403);
  r = await j(await call(P, 'POST', admin, newP)); assert.strictEqual(r.status, 201); const pid = r.data.product.id;
  assert.strictEqual((await j(await call(P, 'POST', admin, newP))).status, 409, 'duplicate sku');
  assert.strictEqual((await j(await call(P, 'POST', admin, { ...newP, sku: 'X', price: -5 }))).status, 400);
  assert.strictEqual(db.prepare('SELECT COUNT(*) c FROM stock_movements WHERE product_id=?').get(pid).c, 1);
  assert.strictEqual((await call(PI, 'PATCH', staff.warehouse, { price: 1 }, 'http://x', params(pid))).status, 403, 'warehouse cannot edit price');
  assert.strictEqual((await call(PI, 'PATCH', staff.sales, { stock_delta: 1 }, 'http://x', params(pid))).status, 403, 'sales cannot move stock');
  assert.strictEqual((await call(PI, 'PATCH', staff.warehouse, { stock_delta: 6, reason: 'receipt' }, 'http://x', params(pid))).status, 200);
  assert.strictEqual(db.prepare('SELECT stock FROM products WHERE id=?').get(pid).stock, 10);
  assert.strictEqual((await call(PI, 'PATCH', staff.warehouse, { stock_delta: -11 }, 'http://x', params(pid))).status, 409, 'cannot go negative');
  assert.strictEqual((await call(PI, 'PATCH', admin, { price: 2000000, name: 'دوربین تست ۲' }, 'http://x', params(pid))).status, 200);
  assert.strictEqual(db.prepare('SELECT price FROM products WHERE id=?').get(pid).price, 2000000);
  assert.strictEqual(db.prepare("SELECT COALESCE(SUM(delta),0) s FROM stock_movements WHERE product_id=?").get(pid).s, 10, 'movements add up to the stock');
  // restock alerts
  const alerts = R('app/api/stock-alerts/route.ts');
  assert.strictEqual((await j(await call(alerts, 'POST', null, { product_id: pid, phone: '09121112222' }))).status, 409, 'in stock -> no alert needed');
  await call(PI, 'PATCH', admin, { stock_set: 0 }, 'http://x', params(pid));
  assert.strictEqual((await j(await call(alerts, 'POST', null, { product_id: pid, phone: '09121112222' }))).status, 201);
  assert.strictEqual((await j(await call(alerts, 'POST', null, { product_id: pid, phone: 'bad' }))).status, 400);
  const before = globalThis.__sms.length; await call(PI, 'PATCH', admin, { stock_set: 5 }, 'http://x', params(pid));
  assert.strictEqual(globalThis.__sms.length, before + 1); assert.strictEqual(globalThis.__sms.at(-1).phone, '09121112222');
  assert.notStrictEqual(db.prepare('SELECT notified_at FROM stock_alerts').get().notified_at, null);
  // delete rules
  await order(buyer, pid, 1);
  assert.strictEqual((await call(PI, 'DELETE', admin, undefined, 'http://x', params(pid))).status, 409, 'ordered products cannot be deleted');
  const p2 = (await j(await call(P, 'POST', admin, { ...newP, sku: 'TEST-2' }))).data.product.id;
  assert.strictEqual((await call(PI, 'DELETE', admin, undefined, 'http://x', params(p2))).status, 200);
  assert.strictEqual((await j(await call(P, 'GET', staff.sales, undefined, 'http://x/api?q=تست'))).data.total >= 1, true);
  console.log('products + inventory + restock OK');

  // ================= stats, orders list, customers, roles, reports
  r = await j(await call(R('app/api/admin/stats/route.ts'), 'GET', staff.support)); assert.strictEqual(r.status, 200);
  assert.strictEqual(r.data.series.length, 30); assert(r.data.recent.length >= 1); assert.strictEqual((await call(R('app/api/admin/stats/route.ts'), 'GET', buyer)).status, 403);
  const AO = R('app/api/admin/orders/route.ts');
  r = await j(await call(AO, 'GET', staff.accountant, undefined, 'http://x/api?status=pending&q=buyer')); assert(r.data.total >= 1 && r.data.items.every(o => o.status === 'pending'));
  assert.strictEqual((await j(await call(AO, 'GET', staff.accountant, undefined, "http://x/api?q=%25%27%3B--"))).status, 200, 'odd input is just a literal');
  assert.strictEqual((await call(AO, 'GET', buyer)).status, 403);
  // shipping info needs orders.ship (warehouse), not accountant
  const O = R('app/api/orders/[id]/route.ts'); const oid = db.prepare('SELECT id FROM orders ORDER BY id DESC LIMIT 1').get().id;
  assert.strictEqual((await call(O, 'PATCH', staff.accountant, { tracking_code: 'TP-1' }, 'http://x', params(oid))).status, 403);
  assert.strictEqual((await call(O, 'PATCH', staff.warehouse, { carrier: 'تیپاکس', tracking_code: 'TP-123' }, 'http://x', params(oid))).status, 200);
  assert.strictEqual(db.prepare('SELECT tracking_code t FROM orders WHERE id=?').get(oid).t, 'TP-123');
  const CU = R('app/api/admin/customers/route.ts'), CUI = R('app/api/admin/customers/[id]/route.ts');
  assert.strictEqual((await call(CU, 'GET', buyer)).status, 403); assert((await j(await call(CU, 'GET', staff.sales))).data.items.length >= 5);
  const adminId = db.prepare("SELECT id FROM users WHERE role='admin'").get().id;
  assert.strictEqual((await call(CUI, 'PATCH', admin, { role: 'user' }, 'http://x', params(adminId))).status, 403, 'not your own role');
  assert.strictEqual((await call(CUI, 'PATCH', staff.sales, { role: 'admin' }, 'http://x', params(buyerU.id))).status, 403, 'only admin changes roles');
  assert.strictEqual((await call(CUI, 'PATCH', admin, { role: 'superuser' }, 'http://x', params(buyerU.id))).status, 400);
  const second = createUser('admin2@example.com', 'password123', 'admin');
  assert.strictEqual((await call(CUI, 'PATCH', asUser(second), { role: 'user' }, 'http://x', params(adminId))).status, 200);
  assert.strictEqual((await call(CUI, 'PATCH', admin, { role: 'user' }, 'http://x', params(second.id))).status, 401, 'demoted admin session is revoked immediately');
  // reports + CSV injection
  const REP = R('app/api/admin/reports/route.ts');
  db.prepare("UPDATE users SET name = ? WHERE id = ?").run('=HYPERLINK("http://evil")', buyerU.id);
  const adminNow = asUser(second);
  r = await REP.GET(new Request('http://x/api/admin/reports?type=customers', { headers: { authorization: adminNow } })); const bytes = Buffer.from(await r.arrayBuffer()); const csv = bytes.toString('utf8');
  assert.strictEqual(r.status, 200); assert(bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf, 'UTF-8 BOM so Excel shows Persian correctly'); assert(csv.includes("\"'=HYPERLINK"), 'formula neutralised'); assert(!csv.includes('\"=HYPERLINK'));
  assert.strictEqual((await REP.GET(new Request('http://x/api/admin/reports?type=sales', { headers: { authorization: staff.support } }))).status, 403);
  assert.strictEqual((await REP.GET(new Request('http://x/api/admin/reports?type=inventory', { headers: { authorization: staff.warehouse } }))).status, 200);
  assert.strictEqual((await REP.GET(new Request('http://x/api/admin/reports?type=nope', { headers: { authorization: adminNow } }))).status, 400);
  console.log('stats + orders + customers + roles + reports OK');

  // ================= reviews & questions (moderated)
  const FB = R('app/api/products/[id]/feedback/route.ts'), MOD = R('app/api/admin/moderation/route.ts');
  assert.strictEqual((await call(FB, 'POST', null, { type: 'review', rating: 5, text: 'عالی بود' }, 'http://x', params(1))).status, 401);
  assert.strictEqual((await call(FB, 'POST', buyer, { type: 'review', rating: 9, text: 'عالی بود عالی' }, 'http://x', params(1))).status, 400);
  assert.strictEqual((await call(FB, 'POST', buyer, { type: 'review', rating: 5, text: '<script>alert(1)</script> عالی' }, 'http://x', params(1))).status, 201);
  assert.strictEqual((await call(FB, 'POST', buyer, { type: 'question', text: 'آیا ضدآب است؟' }, 'http://x', params(1))).status, 201);
  r = await j(await FB.GET(new Request('http://x'), params(1))); assert.strictEqual(r.data.reviews.length, 0); assert.strictEqual(r.data.questions.length, 0); // nothing public before moderation
  assert.strictEqual((await call(MOD, 'GET', buyer)).status, 403);
  const pend = (await j(await call(MOD, 'GET', staff.support))).data; assert.strictEqual(pend.reviews.length, 1); assert.strictEqual(pend.questions.length, 1);
  assert.strictEqual((await call(MOD, 'PATCH', staff.support, { type: 'question', id: pend.questions[0].id, status: 'approved' })).status, 400, 'answer required to publish a question');
  await call(MOD, 'PATCH', staff.support, { type: 'question', id: pend.questions[0].id, status: 'approved', answer: 'بله، IP67 است.' });
  await call(MOD, 'PATCH', staff.support, { type: 'review', id: pend.reviews[0].id, status: 'approved' });
  r = await j(await FB.GET(new Request('http://x'), params(1))); assert.strictEqual(r.data.reviews.length, 1); assert.strictEqual(r.data.questions[0].answer, 'بله، IP67 است.'); assert.strictEqual(r.data.rating.average, 5);
  console.log('reviews + questions moderation OK');

  // ================= tickets
  const T = R('app/api/tickets/route.ts'), TI = R('app/api/tickets/[id]/route.ts');
  assert.strictEqual((await call(T, 'POST', null, { subject: 'سلام', body: 'مشکل دارم' })).status, 401);
  r = await j(await call(T, 'POST', buyer, { subject: 'تصویر شب ندارد', body: 'دوربین شب تصویر نمی‌دهد' })); assert.strictEqual(r.status, 201); const tid = r.data.ticket.id;
  assert.strictEqual((await call(TI, 'GET', other, undefined, 'http://x', params(tid))).status, 404, 'foreign ticket hidden');
  assert.strictEqual((await call(TI, 'GET', buyer, undefined, 'http://x', params(tid))).status, 200);
  assert.strictEqual((await call(TI, 'POST', staff.support, { body: 'لطفاً آداپتور را بررسی کنید' }, 'http://x', params(tid))).status, 201);
  assert.strictEqual((await j(await call(TI, 'GET', buyer, undefined, 'http://x', params(tid)))).data.ticket.status, 'answered');
  assert.strictEqual((await call(TI, 'PATCH', buyer, { status: 'answered' }, 'http://x', params(tid))).status, 403, 'customer cannot fake an answer');
  assert.strictEqual((await call(T, 'GET', buyer, undefined, 'http://x/api?all=1')).status, 200);
  assert((await j(await call(T, 'GET', buyer, undefined, 'http://x/api?all=1'))).data.items.every(t => t.email === 'buyer@example.com'), '?all=1 ignored for customers');
  assert((await j(await call(T, 'GET', staff.support, undefined, 'http://x/api?all=1'))).data.items.length >= 1);
  assert.strictEqual((await call(TI, 'PATCH', buyer, { status: 'closed' }, 'http://x', params(tid))).status, 200);
  assert.strictEqual((await call(TI, 'POST', buyer, { body: 'ممنون' }, 'http://x', params(tid))).status, 409);
  console.log('tickets OK');

  // ================= partner flow + pricing
  const PR = R('app/api/partner-requests/route.ts'), AP = R('app/api/admin/partners/route.ts');
  assert.strictEqual((await call(PR, 'POST', null, {})).status, 401);
  assert.strictEqual((await call(PR, 'POST', other, { name: 'ab', phone: '09121234567', kind: 'فروشنده' })).status, 400);
  assert.strictEqual((await call(PR, 'POST', other, { name: 'نصب‌گستر', phone: '09121234567', kind: 'فروشنده' })).status, 201);
  assert.strictEqual((await call(PR, 'POST', other, { name: 'نصب‌گستر', phone: '09121234567', kind: 'فروشنده' })).status, 409);
  const reqId = (await j(await call(AP, 'GET', staff.sales))).data.items[0].id;
  assert.strictEqual((await call(AP, 'PATCH', staff.support, { id: reqId, status: 'approved' })).status, 403);
  assert.strictEqual((await call(AP, 'PATCH', staff.sales, { id: reqId, status: 'approved' })).status, 200);
  assert.strictEqual((await call(AP, 'PATCH', staff.sales, { id: reqId, status: 'rejected' })).status, 409);
  const otherUser = db.prepare("SELECT * FROM users WHERE email='other@example.com'").get(); assert.strictEqual(otherUser.role, 'partner');
  const sw = db.prepare('SELECT id, price FROM products WHERE stock > 10 LIMIT 1').get();
  r = await j(await order(asUser(otherUser), sw.id, 1)); assert.strictEqual(r.data.order.partner_discount, Math.round(sw.price * 0.08));
  r = await j(await order(buyer, sw.id, 1)); assert.strictEqual(r.data.order.partner_discount, 0);
  console.log('partner approval + pricing OK');

  // ================= contact + search
  const CT = R('app/api/contact/route.ts');
  assert.strictEqual((await call(CT, 'POST', null, { name: 'علی', phone: '09121234567', message: 'سلام' })).status, 400);
  assert.strictEqual((await call(CT, 'POST', null, { name: 'علی رضایی', phone: '09121234567', message: 'می‌خواهم مشاوره بگیرم لطفاً تماس بگیرید' })).status, 201);
  assert.strictEqual((await j(await call(R('app/api/admin/contact/route.ts'), 'GET', staff.support))).data.items.length, 1);
  assert.strictEqual((await call(R('app/api/admin/contact/route.ts'), 'GET', buyer)).status, 403);
  const S = R('lib/search.ts'); const sample = db.prepare("SELECT name FROM products WHERE name LIKE '%ی%' LIMIT 1").get().name;
  const hits = S.searchProducts(sample.replace(/ی/g, 'ي').slice(0, 14)); assert(hits.length >= 1, 'Arabic yeh matches Persian yeh');
  assert.deepStrictEqual(S.searchProducts('a'), []); assert(S.searchProducts('dahua').length >= 0);
  assert.strictEqual((await j(await R('app/api/search/route.ts').GET(new Request('http://x/api/search?q=' + encodeURIComponent(sample.slice(0, 10)))))).data.items.length >= 1, true);
  console.log('contact + search OK');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
