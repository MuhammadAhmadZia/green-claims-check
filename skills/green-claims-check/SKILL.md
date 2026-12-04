---
name: green-claims-check
description: "Finds and fixes greenwashing risks in store product copy under EU Directive 2024/825, the UK Green Claims Code and FTC Green Guides. Use before EU sales or for eco-friendly or carbon neutral copy."
license: MIT
metadata:
  author: Ahmad Zia (https://www.ahmadzia.com)
  version: "0.1.0"
  companion-package: green-claims-check
---

# Check and fix green claims

From 27 September 2026 the EU bans generic claims ("eco-friendly", "sustainable") without recognised excellent environmental performance, offset-based neutrality claims ("carbon neutral delivery") and self-made sustainability labels. The UK CMA can fine up to 10% of turnover for misleading claims. Work through the store's copy and fix it, without inventing facts.

## Step 1: Scan

```bash
npx green-claims-check@latest https://STORE.com --csv claims.csv --md claims.md
```

For a theme or headless repo, also scan the product data the site is built from (a Shopify `products_export.csv`, a JSON catalog, Markdown content files) and the About, Sustainability and shipping pages:

```bash
npx green-claims-check@latest products_export.csv https://STORE.com/pages/about
```

Also search the code for badges and banners the scan cannot see: theme snippets, icon components and image file names containing eco, green, planet, carbon or sustainable.

## Step 2: Sort by risk

- **HIGH**: offset-based neutrality, generic claims with nothing specific next to them, self-made labels. These must change before EU sales from 27 Sep 2026.
- **MEDIUM**: biodegradable, compostable, recyclable, free-of, future targets, comparisons. Keep only if qualified and provable.
- **CHECK / LOW**: specified claims and recycled-content or durability claims. Confirm the evidence exists.

## Step 3: Rewrite, using only facts the user confirms

Ask the user for the evidence before writing a replacement: material shares, certificates and licence numbers, test reports, LCA studies. Then:

- Replace generic words with the specific fact, as prominent as the original claim: "Made from 70% recycled polyester (GRS certified, licence ...)".
- Remove product-level "carbon neutral" claims based on offsets. Real reductions in the product's own life cycle may be stated; funded climate projects may be described separately, without saying the product is neutral.
- Name the part and the route for disposal claims: "Mailer compostable in industrial facilities (EN 13432)"; "Box recyclable with household paper; tape is not".
- Replace self-made badges with recognised schemes the product actually holds, with the licence number, or remove them.
- Future targets stay only if the business has a public plan with milestones and independent verification; link it.
- Remove "CFC-free", "phosphate-free" and similar where the law already requires it for every such product.

Never invent percentages, certificates or test results. If the user has no evidence, the safe rewrite is to remove the claim.

## Step 4: Verify

Rerun the scan and confirm no HIGH findings remain:

```bash
npx green-claims-check@latest https://STORE.com --fail-on high
```

## Report

List what was changed, what was removed for lack of evidence, and what evidence the user should keep on file for each remaining claim. Say clearly that this is a screening, not legal advice, and that sellers into the EU should have claims reviewed by counsel in their main markets.
