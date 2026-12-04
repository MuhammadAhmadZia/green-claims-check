import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanText, scanProduct, scanCatalog, htmlText, loadFile, loadUrl, parseCsv, formatCsv, formatMarkdown, RULES } from '../src/index.js';

const FX = new URL('./fixtures/', import.meta.url).pathname;
const rules = (t) => scanText(t).map((f) => `${f.severity}:${f.rule}`);

test('offset-based neutrality is high risk in English and EU languages', () => {
  for (const t of ['This parcel is carbon neutral.', 'Klimaneutral versandt.', 'Livraison neutre en carbone.', 'Envío neutro en carbono.', 'Climate positive sneakers.', 'We offset the carbon of every order.']) {
    assert.ok(rules(t).includes('high:offset-neutral'), t);
  }
});

test('generic claims are high unless a specific fact sits next to them', () => {
  assert.ok(rules('Our eco-friendly candle.').includes('high:generic-claim'));
  assert.ok(rules('Nachhaltig und umweltfreundlich.').includes('high:generic-claim'));
  assert.ok(rules('Sustainable: made from 70% recycled cotton.').includes('check:generic-claim'));
  assert.ok(rules('Environmentally friendly (EU Ecolabel, licence no. FR/020/001).').includes('check:generic-claim'));
});

test('everyday product words are not claims', () => {
  for (const t of ['A durable canvas tote in forest green.', 'Low impact sports bra.', 'Natural light photo.', 'Green tea and organic shapes.', 'Sustained release vitamin C.', 'Recycle bin sold separately? No: plant pot.']) {
    assert.deepEqual(rules(t), [], t);
  }
});

test('self-made labels, future targets, legal requirements, free-of and comparisons', () => {
  assert.ok(rules('Look for our own eco label on every item.').includes('high:unofficial-label'));
  assert.ok(rules('Planet Approved badge.').includes('high:unofficial-label'));
  assert.ok(rules('Eco certified by OEKO-TEX Standard 100.').includes('low:unofficial-label'), 'names a recognised scheme');
  assert.ok(rules('We will be net zero by 2030.').includes('medium:future-performance'));
  assert.ok(rules('100% recyclable packaging by 2027.').includes('medium:future-performance'));
  assert.ok(rules('CFC-free spray.').includes('medium:legal-requirement'));
  assert.ok(rules('Non-toxic and chemical-free.').includes('medium:free-of'));
  assert.ok(rules('30% less CO2 than before.').includes('medium:comparative'));
  assert.ok(rules('Lasts a lifetime.').includes('low:durability-repair'));
});

test('disposal claims need conditions', () => {
  assert.ok(rules('Biodegradable bags.').includes('medium:biodegradable'));
  assert.ok(rules('Biodegrades in industrial composting within 12 weeks (EN 13432). Biodegradable.').every((r) => !r.startsWith('medium:biodegradable')));
  assert.ok(rules('Compostable mailer.').includes('medium:compostable'));
  assert.ok(rules('Home compostable mailer (OK compost HOME).').includes('low:compostable'));
  assert.ok(rules('Recyclable.').includes('medium:recyclable'));
  assert.ok(rules('Box recyclable with household paper.').includes('low:recyclable'));
});

test('every rule carries EU, UK and US references and a fix', () => {
  for (const r of RULES) {
    assert.ok(r.laws.eu && r.laws.uk && r.laws.us && r.fix, r.id);
  }
  const f = scanText('Eco-friendly.', { markets: ['eu'] })[0];
  assert.deepEqual(Object.keys(f.laws), ['eu']);
});

test('HTML text keeps image alt text (badges) and drops scripts', () => {
  const t = htmlText('<p>Hi&nbsp;there</p><script>eco-friendly()</script><img alt="Green Seal badge" src=x>');
  assert.match(t, /Green Seal badge/);
  assert.doesNotMatch(t, /eco-friendly/);
});

test('a product: worst occurrence decides, repeats are counted', () => {
  const p = scanProduct({ title: 'Eco-Friendly Tote', description: '<p>Eco-friendly: made from 70% recycled cotton.</p>', tags: ['eco-friendly'] });
  const g = p.findings.find((f) => f.rule === 'generic-claim');
  assert.equal(g.severity, 'high', 'the bare title claim is not excused by the specified one');
  assert.equal(g.count, 3);
  assert.equal(p.worst, 'high');
});

test('Shopify products.json and CSV export (variant rows merged)', async () => {
  const json = await loadFile(join(FX, 'products.json'));
  assert.equal(json.length, 4);
  const res = scanCatalog(json);
  const byId = Object.fromEntries(res.products.map((p) => [p.id, p]));
  assert.equal(byId['eco-tote'].worst, 'high');
  assert.ok(byId['eco-tote'].findings.some((f) => f.rule === 'unofficial-label'), 'badge alt text');
  assert.equal(byId['plain-mug'].findings.length, 0, 'green colour and durable mug are not claims');
  assert.ok(byId['recycled-hoodie'].findings.every((f) => f.severity === 'low'));
  assert.ok(byId['bamboo-brush'].findings.some((f) => f.rule === 'future-performance'));
  const csv = await loadFile(join(FX, 'shopify_export.csv'));
  assert.deepEqual(csv.map((p) => p.id), ['linen-shirt', 'detergent']);
  const r2 = scanCatalog(csv);
  assert.ok(r2.products[0].findings.some((f) => f.rule === 'offset-neutral' && f.claim === 'Klimaneutral'));
  assert.ok(r2.products[1].findings.some((f) => f.rule === 'legal-requirement'));
  assert.ok(r2.products[1].findings.some((f) => f.rule === 'comparative'));
  assert.equal(r2.summary.scanned, 2);
});

test('CSV parser handles quotes and line breaks', () => {
  const rows = parseCsv('a,b\n"x, ""y""","line1\nline2"\n');
  assert.deepEqual(rows, [{ a: 'x, "y"', b: 'line1\nline2' }]);
});

test('store URL: Shopify first, then WooCommerce, then the page itself', async () => {
  const shop = { products: [{ handle: 'a', title: 'Eco-friendly cup', body_html: '', tags: [] }] };
  const fake = (routes) => async (url) => {
    const hit = Object.entries(routes).find(([k]) => url.includes(k));
    if (!hit) return new Response('nope', { status: 404, headers: { 'content-type': 'text/html' } });
    const [, body] = hit;
    return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status: 200, headers: { 'content-type': typeof body === 'string' ? 'text/html' : 'application/json' } });
  };
  let calls = 0;
  const shopify = await loadUrl('https://s.test', { fetchImpl: async (u) => { calls++; return fake({ 'products.json?limit=250&page=1': shop })(u); } });
  assert.equal(shopify.platform, 'shopify');
  assert.equal(shopify.products[0].url, 'https://s.test/products/a');
  const woo = await loadUrl('https://w.test/', { fetchImpl: fake({ 'wc/store/v1/products?per_page=100&page=1': [{ slug: 'b', name: 'Planet &amp; You', short_description: '<p>Biodegradable</p>', description: '', tags: [{ name: 'eco' }], permalink: 'https://w.test/p/b' }] }) });
  assert.equal(woo.platform, 'woocommerce');
  assert.equal(woo.products[0].title, 'Planet & You');
  const page = await loadUrl('https://p.test/about', { fetchImpl: fake({ '/about': '<html><title>About</title><main>We are carbon neutral.</main></html>' }) });
  assert.equal(page.platform, 'page');
  assert.ok(scanCatalog(page.products).products[0].findings.some((f) => f.rule === 'offset-neutral'));
});

test('reports: CSV has one row per claim, Markdown lists the rules used', async () => {
  const res = scanCatalog(await loadFile(join(FX, 'products.json')));
  const csv = formatCsv(res).trim().split('\n');
  assert.equal(csv.length - 1, res.products.reduce((s, p) => s + p.findings.length, 0));
  assert.match(formatMarkdown(res), /Directive 2024\/825/);
});

test('CLI: text, JSON, files and --fail-on', () => {
  const bin = new URL('../bin/green-claims-check.js', import.meta.url).pathname;
  const dir = mkdtempSync(join(tmpdir(), 'gcc-'));
  const out = execFileSync('node', [bin, join(FX, 'products.json'), '--csv', join(dir, 'c.csv'), '--md', join(dir, 'r.md')], { encoding: 'utf8' });
  assert.match(out, /with high-risk claims/);
  assert.match(readFileSync(join(dir, 'c.csv'), 'utf8'), /^product_id,/);
  const j = JSON.parse(execFileSync('node', [bin, '--json', 'A durable mug'], { encoding: 'utf8' }));
  assert.equal(j.summary.withClaims, 0);
  assert.throws(() => execFileSync('node', [bin, '--fail-on', 'high', 'Carbon neutral delivery'], { stdio: 'pipe' }));
});
