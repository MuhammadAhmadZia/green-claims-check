// Load products from a store URL (Shopify or WooCommerce public endpoints), a page URL, or a file.
import { readFile } from 'node:fs/promises';

export const USER_AGENT = 'green-claims-check/0.1 (+https://www.ahmadzia.com/tools/green-claims-check)';

async function get(url, { timeoutMs = 20000, fetchImpl = fetch } = {}) {
  const r = await fetchImpl(url, { headers: { 'user-agent': USER_AGENT, accept: 'application/json,text/html;q=0.9' }, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
  return { status: r.status, text: await r.text(), type: r.headers.get('content-type') || '' };
}

/** CSV with quoted fields and line breaks inside quotes (Shopify exports). */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  const s = String(text).replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows.filter((r) => r.some((x) => x.trim()));
  if (!head) return [];
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), r[i] ?? ''])));
}

const pick = (o, keys) => { for (const k of keys) { const hit = Object.keys(o).find((x) => x.toLowerCase() === k); if (hit && String(o[hit]).trim()) return o[hit]; } return ''; };

/** Normalise records from Shopify CSV/JSON, WooCommerce, Google feeds or simple {title, description} lists. */
export function normalize(records) {
  const out = [];
  const seen = new Map();
  for (const o of records) {
    if (!o || typeof o !== 'object') continue;
    const handle = pick(o, ['handle', 'slug', 'id', 'item_id', 'sku']);
    const p = {
      id: String(handle || out.length + 1),
      title: pick(o, ['title', 'name', 'product title']),
      description: pick(o, ['body (html)', 'body_html', 'description', 'short_description', 'body', 'content']),
      tags: Array.isArray(o.tags) ? o.tags.map((t) => (typeof t === 'object' ? t.name : t)) : pick(o, ['tags']),
      url: pick(o, ['url', 'link', 'permalink']) || null,
    };
    // Shopify CSV: variant rows repeat the handle with an empty title. Merge into the product.
    if (seen.has(p.id) && !p.title) { const prev = seen.get(p.id); if (p.description && !prev.description) prev.description = p.description; continue; }
    if (!p.title && !p.description) continue;
    seen.set(p.id, p);
    out.push(p);
  }
  return out;
}

/** Products from a file: .json (array, {products: []}), .jsonl, .csv, .html or .txt (one page). */
export async function loadFile(path) {
  const text = await readFile(path, 'utf8');
  if (/\.csv$/i.test(path)) return normalize(parseCsv(text));
  if (/\.jsonl$/i.test(path)) return normalize(text.split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)));
  if (/\.json$/i.test(path)) {
    const j = JSON.parse(text);
    return normalize(Array.isArray(j) ? j : j.products || j.items || [j]);
  }
  return [{ id: path, title: path, description: /\.html?$/i.test(path) ? text : text.replace(/[<>]/g, ' '), tags: '', url: null }];
}

/** Products from a store or page URL. Shopify and WooCommerce public catalog endpoints are tried first. */
export async function loadUrl(url, { maxProducts = 500, fetchImpl, timeoutMs, log = () => {} } = {}) {
  const u = new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`);
  const origin = u.origin;
  const isHome = u.pathname === '/' || u.pathname === '';
  if (isHome) {
    try {
      const products = [];
      for (let page = 1; page <= 20 && products.length < maxProducts; page++) {
        const r = await get(`${origin}/products.json?limit=250&page=${page}`, { fetchImpl, timeoutMs });
        const list = r.status === 200 && /json/.test(r.type) ? JSON.parse(r.text).products : null;
        if (!Array.isArray(list)) break;
        if (!list.length) break;
        for (const p of list) products.push({ id: p.handle, title: p.title, description: p.body_html, tags: p.tags, url: `${origin}/products/${p.handle}` });
      }
      if (products.length) { log(`Shopify catalog: ${products.length} products`); return { platform: 'shopify', products: products.slice(0, maxProducts) }; }
    } catch { /* not Shopify */ }
    try {
      const products = [];
      for (let page = 1; page <= 20 && products.length < maxProducts; page++) {
        const r = await get(`${origin}/wp-json/wc/store/v1/products?per_page=100&page=${page}`, { fetchImpl, timeoutMs });
        const list = r.status === 200 && /json/.test(r.type) ? JSON.parse(r.text) : null;
        if (!Array.isArray(list) || !list.length) break;
        for (const p of list) products.push({ id: p.slug || String(p.id), title: decodeHtml(p.name), description: `${p.short_description || ''} ${p.description || ''}`, tags: (p.tags || []).map((t) => t.name), url: p.permalink });
      }
      if (products.length) { log(`WooCommerce catalog: ${products.length} products`); return { platform: 'woocommerce', products: products.slice(0, maxProducts) }; }
    } catch { /* not WooCommerce */ }
  }
  const r = await get(u.href, { fetchImpl, timeoutMs });
  if (r.status >= 400) throw new Error(`${u.href} returned HTTP ${r.status}`);
  const title = (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(r.text) || [])[1];
  const main = (/<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(r.text) || /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(r.text) || [null, r.text])[1];
  return { platform: 'page', products: [{ id: u.pathname, title: title ? decodeHtml(title).trim() : u.href, description: main, tags: '', url: u.href }] };
}

const decodeHtml = (s) => String(s ?? '').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
