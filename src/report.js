import { LAWS } from './rules.js';

const SEV = { high: 'HIGH  ', medium: 'MEDIUM', low: 'LOW   ', check: 'CHECK ' };
const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export function formatText(res, { source = '', max = 50 } = {}) {
  const s = res.summary;
  const o = [`Green claims check${source ? `: ${source}` : ''}`, `${s.scanned} product(s) or page(s) scanned, ${s.withClaims} with environmental claims, ${s.withHigh} with high-risk claims.`, ''];
  o.push('HIGH   = banned in the EU from 27 Sep 2026, or clearly misleading anywhere. MEDIUM = needs specific, provable qualification.');
  o.push('CHECK  = general claim with a specific fact next to it: acceptable if the fact is as prominent and you can prove it. LOW = worth a look.', '');
  for (const p of res.products.filter((x) => x.findings.length).slice(0, max)) {
    o.push(`${p.title || p.id}${p.url ? `  ${p.url}` : ''}`);
    for (const f of p.findings) {
      o.push(`  [${SEV[f.severity]}] ${f.title}: "${f.claim}"${f.count > 1 ? ` (x${f.count})` : ''} in ${f.field}`);
      o.push(`           "${short(f.context, 160)}"`);
      if (f.note) o.push(`           ${f.note}`);
      if (f.laws.eu) o.push(`           EU: ${short(f.laws.eu, 220)}`);
      o.push(`           fix: ${f.fix}`);
    }
    o.push('');
  }
  const more = res.products.filter((x) => x.findings.length).length - max;
  if (more > 0) o.push(`...and ${more} more. Use --json or --csv for the full list.`, '');
  if (Object.keys(s.byRule).length) {
    o.push('Claims by type:');
    for (const [rule, n] of Object.entries(s.byRule)) o.push(`  ${rule.padEnd(20)} ${n}`);
    o.push('');
  }
  o.push('This is a screening tool, not legal advice. It finds wording that regulators treat as risky; whether a claim is lawful depends on your evidence.');
  o.push('More: https://www.ahmadzia.com/tools/green-claims-check');
  return o.join('\n') + '\n';
}

const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

export function formatMarkdown(res, { source = '' } = {}) {
  const s = res.summary;
  const o = [`# Green claims check${source ? `: ${source}` : ''}`, '', `${s.scanned} scanned, ${s.withClaims} with environmental claims, **${s.withHigh} with high-risk claims**.`, ''];
  o.push('| Product | Risk | Claim | Rule | Fix |', '|---|---|---|---|---|');
  for (const p of res.products) for (const f of p.findings) o.push(`| ${esc(p.title || p.id)} | ${f.severity} | "${esc(f.claim)}" | ${esc(f.title)} | ${esc(f.fix)} |`);
  o.push('', '## Rules used', '', ...s.markets.map((m) => `- ${m}`), '', '_Screening only, not legal advice._');
  return o.join('\n') + '\n';
}

const csvCell = (v) => { const t = String(v ?? ''); return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };

export function formatCsv(res) {
  const rows = [['product_id', 'title', 'url', 'severity', 'rule', 'claim', 'field', 'context', 'eu_rule', 'uk_rule', 'us_rule', 'fix']];
  for (const p of res.products) for (const f of p.findings) rows.push([p.id, p.title, p.url, f.severity, f.rule, f.claim, f.field, f.context, f.laws.eu, f.laws.uk, f.laws.us, f.fix]);
  return rows.map((r) => r.map(csvCell).join(',')).join('\n') + '\n';
}

export { LAWS };
