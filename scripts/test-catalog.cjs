// Run from repo root: node scripts/test-catalog.cjs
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
process.env.DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'dbt3-')); process.env.NODE_ENV = 'test';

(async () => {
  const cat = require(root + '/lib/catalog.ts');
  const full = cat.listProducts(), slim = cat.listProductCards();
  const a = Buffer.byteLength(JSON.stringify(full)), b = Buffer.byteLength(JSON.stringify(slim));
  console.log(`catalog payload: full ${(a / 1024).toFixed(0)} KB -> list pages ${(b / 1024).toFixed(0)} KB (${Math.round((1 - b / a) * 100)}% smaller), ${slim.length} products`);
  assert(b < a * 0.6, 'slim list should be much smaller');
  // everything the cards, filters and designer read must survive slimming
  for (const k of ['id', 'name', 'price', 'stock', 'category', 'kind', 'color', 'specs', 'rating', 'reviews', 'badge', 'features', 'designerRole']) assert(k in slim.find(p => p.designerRole) , k);
  assert.deepStrictEqual(slim[0].details, []); assert.strictEqual(slim[0].desc, '');
  // product page still gets the full record
  assert(cat.getProduct(1).details.length > 0 && cat.getProduct(1).desc.length > 0);

  // the designer must still be able to build a complete bundle from the slim list
  const { buildDesignerQuote } = require(root + '/lib/designer-quote.ts');
  const q = buildDesignerQuote(slim, { cameraCount: 8, nightColor: true, recordingDays: 30 });
  assert(q.lines.length === 5 && q.total > 0);

  // client-safe meta module must not drag in the generated catalog
  const meta = fs.readFileSync(root + '/lib/catalog-meta.ts', 'utf8');
  assert(!/^\s*(import|export)[^\n]*(generated-products|@\/lib\/data)/m.test(meta), 'catalog-meta must stay tiny');
  for (const f of ['product-art', 'product-card', 'products-page', 'compare-page', 'product-feedback']) {
    const src = fs.readFileSync(`${root}/components/${f}.tsx`, 'utf8');
    assert(!/from "@\/lib\/(data|generated-products)"/.test(src), f + ' must not import the seed catalog');
  }

  // /api/products?ids=
  const route = require(root + '/app/api/products/route.ts');
  let res = await route.GET(new Request('http://x/api/products?ids=1,2,abc,-3,2'));
  let data = await res.json(); assert.deepStrictEqual(data.items.map(i => i.id).sort(), [1, 2]); assert(data.items[0].details.length > 0);
  res = await route.GET(new Request('http://x/api/products?ids=')); assert.deepStrictEqual((await res.json()).items, []);
  res = await route.GET(new Request('http://x/api/products?ids=1;DROP TABLE products')); assert.strictEqual(res.status, 200);
  assert(cat.listProducts().length === 520, 'products table intact');
  console.log('catalog slimming + ids API OK');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
