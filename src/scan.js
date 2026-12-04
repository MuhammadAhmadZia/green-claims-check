// Find environmental claims in product text and explain them against EU, UK and US rules.
import { RULES, SPECIFIC, SCHEMES, LAWS } from './rules.js';

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', '#39': "'", rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—', eacute: 'é', egrave: 'è', ouml: 'ö', uuml: 'ü', auml: 'ä', szlig: 'ß' };
export const decode = (s) => String(s ?? '').replace(/&(#x[0-9a-f]+|#\d+|[a-z0-9]+);/gi, (m, e) => {
  if (e[0] === '#') { const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)); return Number.isFinite(n) ? String.fromCodePoint(n) : m; }
  return ENT[e.toLowerCase()] ?? m;
});

/** Visible text of an HTML fragment, keeping image alt text (badges are often images). */
export function htmlText(html) {
  return decode(String(html ?? '')
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<img\b[^>]*\balt\s*=\s*["']([^"']*)["'][^>]*>/gi, ' $1. ')
    .replace(/<\/(p|div|li|h[1-6]|tr|section|article)>|<br\s*\/?>/gi, '. ')
    .replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function sentenceAround(text, index, length) {
  const before = text.slice(0, index);
  const start = Math.max(before.search(/[^.!?\n]*$/), index - 200, 0);
  const restIdx = text.slice(index + length).search(/[.!?\n]/);
  const end = restIdx < 0 ? Math.min(text.length, index + length + 200) : Math.min(index + length + restIdx + 1, index + length + 200);
  return text.slice(start, end).trim();
}

const RANK = { high: 3, medium: 2, low: 1, check: 1 };

/**
 * Scan one piece of text.
 * @param {string} text  plain text (use htmlText for HTML)
 * @param {{field?: string, markets?: string[]}} [opts]
 * @returns {Array<{rule, title, severity, claim, context, specified, field, laws, fix}>}
 */
export function scanText(text, { field = 'text', markets = ['eu', 'uk', 'us'] } = {}) {
  const out = [];
  const t = String(text ?? '');
  if (!t.trim()) return out;
  for (const r of RULES) {
    for (const m of t.matchAll(r.re)) {
      const claim = m[0];
      const context = sentenceAround(t, m.index, claim.length);
      let severity = r.severity;
      let note = null;
      // The specification may be in the same or an adjacent sentence ("same medium, clear and prominent").
      const rest = `${t.slice(Math.max(0, m.index - 150), m.index)} ${t.slice(m.index + claim.length, m.index + claim.length + 150)}`;
      const specified = !!(r.specifiable && (r.spec ? r.spec.test(rest) : SPECIFIC.test(rest)));
      if (specified) {
        severity = severity === 'high' ? 'check' : 'low';
        note = 'A specific fact appears next to the claim. Keep it as prominent as the claim and make sure you can prove it.';
      }
      if (r.id === 'unofficial-label' && SCHEMES.test(context)) {
        severity = 'low';
        note = 'Names a recognised scheme. Show the scheme logo and licence number and make sure the certification covers this product.';
      }
      out.push({ rule: r.id, title: r.title, severity, claim, context, specified, note, field, laws: Object.fromEntries(markets.filter((k) => r.laws[k]).map((k) => [k, r.laws[k]])), fix: r.fix });
    }
  }
  // Inside the claims already found, the longer match wins ("100% recyclable" over "recyclable").
  return out.filter((f, i) => !out.some((g, j) => j !== i && g.rule === f.rule && g.context === f.context && g.claim.length > f.claim.length && g.claim.toLowerCase().includes(f.claim.toLowerCase())));
}

/**
 * Scan one product (title, description HTML, tags) and merge repeated findings.
 * @param {{id?, title?, description?, tags?, url?}} product
 */
export function scanProduct(product, opts = {}) {
  const fields = [
    ['title', String(product.title ?? '')],
    ['description', htmlText(product.description ?? product.body_html ?? '')],
    ['tags', Array.isArray(product.tags) ? product.tags.join(', ') : String(product.tags ?? '')],
  ];
  const found = fields.flatMap(([field, text]) => scanText(text, { ...opts, field }));
  const merged = new Map();
  for (const f of found) {
    const key = `${f.rule}|${f.claim.toLowerCase()}`;
    const prev = merged.get(key);
    if (!prev) merged.set(key, { ...f, count: 1 });
    else {
      prev.count++;
      // The worst occurrence decides: an unspecified "eco-friendly" in the title is not excused by a specified one below.
      if (RANK[f.severity] > RANK[prev.severity]) Object.assign(prev, { severity: f.severity, context: f.context, specified: f.specified, note: f.note, field: f.field });
    }
  }
  const findings = [...merged.values()].sort((a, b) => RANK[b.severity] - RANK[a.severity]);
  const worst = findings[0]?.severity || null;
  return { id: product.id ?? null, title: product.title ?? '', url: product.url ?? null, findings, worst };
}

/** Scan many products and summarise. */
export function scanCatalog(products, opts = {}) {
  const results = products.map((p) => scanProduct(p, opts));
  const bySeverity = { high: 0, medium: 0, low: 0, check: 0 };
  const byRule = {};
  for (const r of results) for (const f of r.findings) {
    bySeverity[f.severity]++;
    byRule[f.rule] = (byRule[f.rule] || 0) + 1;
  }
  const flagged = results.filter((r) => r.findings.length);
  return {
    products: results,
    summary: {
      scanned: results.length,
      withClaims: flagged.length,
      withHigh: results.filter((r) => r.worst === 'high').length,
      bySeverity,
      byRule: Object.fromEntries(Object.entries(byRule).sort((a, b) => b[1] - a[1])),
      markets: (opts.markets || ['eu', 'uk', 'us']).map((m) => LAWS[m]),
    },
  };
}
