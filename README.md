# green-claims-check

<!-- badges -->
[![npm](https://img.shields.io/npm/v/green-claims-check?color=3a7a4e&label=npm)](https://www.npmjs.com/package/green-claims-check) [![CI](https://github.com/MuhammadAhmadZia/green-claims-check/actions/workflows/ci.yml/badge.svg)](https://github.com/MuhammadAhmadZia/green-claims-check/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-0d2018)](LICENSE) [![Agent skill](https://img.shields.io/badge/agent%20skill-green--claims--check-c5dfc9)](skills/green-claims-check/SKILL.md) [![Guide](https://img.shields.io/badge/guide-ahmadzia.com-3a7a4e)](https://www.ahmadzia.com/tools/green-claims-check)

**Find greenwashing risks in your product pages before regulators do.** Scans your whole Shopify or WooCommerce catalog, a product export, or any page for environmental claims such as "eco-friendly", "carbon neutral", "biodegradable" or "recyclable", and explains each one against the rules in the EU, the UK and the US, with a suggested fix.

```bash
npx green-claims-check https://your-store.com
```

No account, no API key, no dependencies. It reads the same public catalog endpoints your storefront already serves.

## Why now

- **EU, from 27 September 2026:** Directive (EU) 2024/825 ("Empowering Consumers for the Green Transition") bans, in all circumstances, generic claims like "eco-friendly" or "sustainable" without recognised excellent environmental performance, product claims of being "climate neutral" based on carbon offsets, and sustainability labels that are not certified by a third party or set up by a public authority. It applies to every business selling to EU consumers, including stores outside the EU.
- **UK, since 6 April 2025:** under the Digital Markets, Competition and Consumers Act 2024, the CMA can decide for itself that a claim breaks consumer law and fine up to 10% of global turnover. The CMA's Green Claims Code sets out what it expects.
- **US:** the FTC Green Guides (16 CFR Part 260) explain how the FTC applies the FTC Act to environmental claims such as "recyclable", "compostable" and "non-toxic".

Most of the risky wording sits in product descriptions written years ago, and nobody rereads 500 product pages. This tool does.

## What it finds

| Claim | Example | Risk | Main rule |
|---|---|---|---|
| Climate neutrality based on offsets | "carbon neutral delivery", "klimaneutral", "climate positive" | High | EU Annex I 4c (banned) |
| Generic environmental claim | "eco-friendly", "sustainable", "planet-friendly", "nachhaltig", "écologique" | High, or Check if a specific fact sits next to it | EU Annex I 4a; FTC 260.4 |
| Self-made sustainability label or badge | "our eco label", "Planet Approved badge" (also read from image alt text) | High | EU Annex I 2a |
| Future targets | "net zero by 2030", "we will be plastic-free" | Medium | EU Art. 6(2)(d): needs a public plan and independent verification |
| Biodegradable, compostable | "biodegradable", "compostable mailer" | Medium unless conditions and standard are given | FTC 260.7, 260.8 |
| Recyclable | "100% recyclable" | Medium unless the part and the collection route are given | EU Annex I 4b; FTC 260.12 |
| Free-of and non-toxic | "chemical-free", "non-toxic" | Medium | FTC 260.9, 260.10 |
| Legal requirement shown as a feature | "CFC-free", "phosphate-free" | Medium | EU Annex I 10a |
| Comparisons | "30% less CO2 than…" | Medium | CMA principle 4; FTC 260.3(d) |
| Plastic-free, zero waste | "plastic-free packaging" | Medium | Must hold for linings, tape and labels too |
| Recycled content without a share | "made from recycled materials" | Low | FTC 260.13 |
| Durability and repair | "lasts a lifetime", "repairable" | Low | EU Annex I 23g, 23h |

Claims are recognised in English and the most common German, French, Spanish, Italian and Dutch forms. Normal product words are left alone: "forest green", "durable canvas", "low-impact sports bra" and "natural light" are not claims.

**Risk levels.** HIGH means banned in the EU from 27 September 2026, or plainly misleading anywhere. MEDIUM means it needs specific, provable qualification. CHECK means a general claim with a specific fact next to it (recital 9 of the Directive allows that when the specification is clear and as prominent as the claim). LOW is worth a look.

## Usage

```bash
# whole catalog (Shopify /products.json or the WooCommerce Store API)
npx green-claims-check https://your-store.com

# one page, such as your About or Sustainability page
npx green-claims-check https://your-store.com/pages/sustainability

# a Shopify product export, or any CSV/JSON with title and description columns
npx green-claims-check products_export.csv --csv claims.csv --md claims.md

# one sentence, while writing copy
npx green-claims-check "Our eco-friendly tote is carbon neutral"

# only the EU rules, fail a CI job on high-risk claims
npx green-claims-check products_export.csv --market eu --fail-on high
```

The `--csv` file has one row per claim (product, risk, claim, sentence, EU, UK and US rule, fix), ready to share with whoever writes your copy.

### From code

```js
import { scanText, scanCatalog, loadUrl } from 'green-claims-check';

scanText('Our eco-friendly candle is carbon neutral.');
const { products } = await loadUrl('https://your-store.com');
const report = scanCatalog(products, { markets: ['eu', 'uk'] });
```

## What it is not

It is a screening tool, not legal advice. It finds wording that regulators treat as risky. Whether a claim is lawful depends on your evidence: a certified EU Ecolabel product may say more than one without it, and a precise claim can still be false. It reads text, not images; badge images are checked only through their alt text. Product labels and packaging are outside its view.

Not law: the EU Green Claims Directive proposal (pre-approval of claims) was listed for withdrawal in the Commission's 2027 work programme. California's SB 343 ("truth in recycling") was due on 4 October 2026, but a federal court preliminarily enjoined its enforcement on 14 July 2026; the tool still flags "recyclable" claims under the FTC Guides.

## Sustainable Development Goals

This tool supports **SDG target 12.8** (ensure people have the relevant information and awareness for sustainable lifestyles): shoppers can only choose greener products when claims are specific and true. It also supports **target 12.6** (encourage companies to adopt sustainable practices and reporting), by showing a store exactly which claims it must back with evidence, and **target 8.3**: small exporters, including the many Pakistani stores that sell to EU customers, get the same check that large brands pay legal teams for.

## About

Built by [Ahmad Zia](https://www.ahmadzia.com), an AI and e-commerce consultant and green-AI researcher. MIT licensed.

<!-- ahmadzia-links -->
## Guide, help and author

- **Full guide with examples and FAQs:** [www.ahmadzia.com/tools/green-claims-check](https://www.ahmadzia.com/tools/green-claims-check)
- **Background reading:** [Digital product passport timeline for online sellers](https://www.ahmadzia.com/blog/digital-product-passport-timeline-online-sellers)
- **All 30 free tools and agent skills:** [ahmadzia.com/tools](https://www.ahmadzia.com/tools) · [ahmadzia.com/skills](https://www.ahmadzia.com/skills)
- **Want it set up, fixed or tuned for your store?** [Book a free call](https://www.ahmadzia.com/contact)

Built by **[Ahmad Zia](https://www.ahmadzia.com)** (Muhammad Ahmad Zia), an AI consultant for ecommerce since 2020 and green AI researcher at the University of Lahore. [Research](https://www.ahmadzia.com/research) · [Google Scholar](https://scholar.google.com/citations?user=sqjdX2EAAAAJ&hl=en) · [ORCID](https://orcid.org/0000-0002-3208-6246) · [LinkedIn](https://www.linkedin.com/in/muhammad-ahmadzia/) · [GitHub](https://github.com/MuhammadAhmadZia)
<!-- /ahmadzia-links -->

## More compliance and sustainability tools

- [dpp-readiness](https://github.com/MuhammadAhmadZia/dpp-readiness): Is your store ready for EU digital product passports and GPSR?
- [returns-reducer](https://github.com/MuhammadAhmadZia/returns-reducer): Find out why products come back and what to fix first
- [ai-carbon-report](https://github.com/MuhammadAhmadZia/ai-carbon-report): Turn LLM usage logs into an energy, carbon and water report
- [green-site-audit](https://github.com/MuhammadAhmadZia/green-site-audit): Measure the carbon footprint of a web page or online store
- [sdg-alignment](https://github.com/MuhammadAhmadZia/sdg-alignment): Map products, papers and grants to UN SDG targets, with evidence

All 30 tools and agent skills: [github.com/MuhammadAhmadZia](https://github.com/MuhammadAhmadZia) · [ahmadzia.com/tools](https://www.ahmadzia.com/tools)
