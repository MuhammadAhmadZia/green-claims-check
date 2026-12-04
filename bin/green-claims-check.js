#!/usr/bin/env node
import { writeFile } from 'node:fs/promises';
import { loadFile, loadUrl, scanCatalog, formatText, formatMarkdown, formatCsv } from '../src/index.js';

const HELP = `green-claims-check - find greenwashing risks in product pages before regulators do

Usage:
  npx green-claims-check https://your-store.com          Whole Shopify or WooCommerce catalog
  npx green-claims-check https://your-store.com/about    One page
  npx green-claims-check products_export.csv             Shopify product export (or any CSV/JSON with title and description)
  npx green-claims-check "Our eco-friendly tote is carbon neutral"   Check a sentence

Options:
  --market eu,uk,us     Rules to show (default: all three)
  --max-products <n>    Catalog limit (default 500)
  --json                Print JSON
  --md <file>           Save a Markdown report
  --csv <file>          Save one row per claim (for a spreadsheet)
  --fail-on high|medium Exit 1 when claims reach this level (for CI)
  -h, --help`;

const args = process.argv.slice(2);
if (!args.length || args.includes('-h') || args.includes('--help')) { console.log(HELP); process.exit(args.length ? 0 : 1); }
const VALUE = new Set(['--market', '--max-products', '--md', '--csv', '--fail-on']);
const val = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
const inputs = args.filter((a, i) => !a.startsWith('--') && !VALUE.has(args[i - 1]));
const markets = (val('--market') || 'eu,uk,us').split(',').map((m) => m.trim().toLowerCase()).filter((m) => ['eu', 'uk', 'us'].includes(m));
const json = args.includes('--json');
const log = json ? () => {} : (m) => console.error(`> ${m}`);

let products = [];
const sources = [];
try {
  for (const input of inputs) {
    if (/^https?:\/\//i.test(input) || /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(input)) {
      const r = await loadUrl(input, { maxProducts: Number(val('--max-products')) || 500, log });
      products.push(...r.products);
      sources.push(`${input} (${r.platform})`);
    } else if (/\.(csv|json|jsonl|html?|txt|md)$/i.test(input)) {
      products.push(...(await loadFile(input)));
      sources.push(input);
    } else {
      products.push({ id: 'text', title: '', description: input.replace(/[<>]/g, ' ') });
      sources.push('text');
    }
  }
} catch (e) {
  console.error(`Could not read input: ${e.message}`);
  process.exit(2);
}
const res = scanCatalog(products, { markets });
const source = sources.join(', ');
if (json) console.log(JSON.stringify({ source, ...res }, null, 2));
else console.log(formatText(res, { source }));
if (val('--md')) await writeFile(val('--md'), formatMarkdown(res, { source }));
if (val('--csv')) await writeFile(val('--csv'), formatCsv(res));
const failOn = val('--fail-on');
const order = { high: 3, medium: 2 };
if (failOn && res.products.some((p) => p.findings.some((f) => (f.severity === 'high' ? 3 : f.severity === 'medium' ? 2 : 1) >= (order[failOn] || 9)))) process.exitCode = 1;
