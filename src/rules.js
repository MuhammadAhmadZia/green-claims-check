// Green claim rules, checked against primary sources (December 2026):
//  EU: Directive (EU) 2024/825 "Empowering Consumers for the Green Transition" (EmpCo), amending the Unfair
//      Commercial Practices Directive 2005/29/EC. Member States apply it from 27 September 2026.
//  UK: CMA Green Claims Code (2021) and the Digital Markets, Competition and Consumers Act 2024, under which the
//      CMA can fine up to 10% of global turnover since 6 April 2025.
//  US: FTC Green Guides, 16 CFR Part 260 (2012 text; a review has been open since December 2022).
// The EU Green Claims Directive proposal is not law: the Commission listed it for withdrawal in its 2027 work programme.

export const LAWS = {
  eu: 'EU (Directive 2024/825, applies from 27 Sep 2026)',
  uk: 'UK (CMA Green Claims Code, DMCC Act 2024)',
  us: 'US (FTC Green Guides, 16 CFR 260)',
};

// Words in EU languages are included for the claims most often translated on EU storefronts.
const W = (list) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${list.join('|')})(?![\\p{L}\\p{N}])`, 'giu');

/**
 * severity: high   = prohibited outright in the EU from 27 Sep 2026, or plainly misleading anywhere
 *           medium = allowed only with specific, substantiated qualification
 *           low    = worth checking
 * specifiable: a nearby specific fact (percentage, certified material, scheme) can make the claim acceptable.
 */
export const RULES = [
  {
    id: 'offset-neutral',
    severity: 'high',
    title: 'Climate-neutral claim (usually based on carbon offsets)',
    re: W(['carbon[ -]neutral', 'climate[ -]neutral', 'co2[ -]neutral', 'co₂[ -]neutral', 'carbon[ -]positive', 'climate[ -]positive', 'carbon[ -]negative', 'climate[ -]compensated',
      'net[ -]zero (?:product|delivery|shipping|order|package|parcel)s?', 'carbon[ -]free (?:delivery|shipping)', 'offset(?:s|ting)? (?:the )?(?:carbon|co2|emissions)(?: of)?(?: your| this| every)? (?:order|delivery|shipping|purchase|product)',
      'reduced climate impact', 'limited co2 footprint', 'klimaneutral(?:e|er|es|en)?', 'co2-neutral(?:e|er|es|en)?', 'neutre en carbone', 'climatiquement neutre', 'neutro en carbono', 'climáticamente neutro',
      'a impatto zero', 'carbon neutral', 'klimaatneutraal', 'co2-neutraal']),
    laws: {
      eu: 'Annex I point 4c: claiming a neutral, reduced or positive greenhouse gas impact of a product based on offsetting is banned in all circumstances (recital 12 lists "climate neutral", "carbon positive", "climate net zero", "climate compensated", "reduced climate impact" and "limited CO2 footprint").',
      uk: 'Green Claims Code: neutrality claims must say whether they rely on offsetting, and the offsetting must be credible. The CMA treats unexplained "carbon neutral" claims as likely misleading.',
      us: '16 CFR 260.5: offset claims need competent and reliable evidence, and must disclose if the offset reductions will not occur for two years or more.',
    },
    fix: 'Remove product-level neutrality claims that rely on offsets. You may state real reductions in the product\'s own life cycle ("made with 100% renewable electricity at our workshop"), and you may separately describe climate projects you fund, as long as you do not say the product is neutral because of them.',
  },
  {
    id: 'generic-claim',
    severity: 'high',
    specifiable: true,
    title: 'Generic environmental claim',
    re: W(['eco[ -]?friendly', 'environmentally[ -]friendly', 'environment[ -]friendly', 'earth[ -]friendly', 'planet[ -]friendly', 'climate[ -]friendly', 'nature[\'’]s friend', 'nature[ -]friendly',
      'ecological', 'environmentally (?:correct|responsible|conscious|sound|safe)', 'good for the (?:planet|environment|earth)', 'kind to the (?:planet|earth|environment)', 'better for the (?:planet|environment|earth)',
      'green(?:er)? (?:product|choice|option|alternative|packaging|delivery|shipping)', 'eco[ -]?conscious', 'eco[ -]?(?:product|choice|option|packaging)', 'sustainable', 'sustainably made', 'responsibly made',
      'conscious (?:choice|fashion|collection)', 'zero[ -]impact', 'guilt[ -]free', 'planet[ -]positive', 'nature[ -]positive', 'earth[ -]positive',
      'umweltfreundlich(?:e|er|es|en)?', 'nachhaltig(?:e|er|es|en)?', 'ökologisch(?:e|er|es|en)?', 'klimafreundlich(?:e|er|es|en)?',
      'respectueu(?:x|se) de l[\'’]environnement', 'écologique', 'écoresponsable', 'ecológic[oa]s?', 'sostenibles?', 'respetuos[oa] con el medio ambiente', 'ecologic[oa]', 'sostenibile', 'milieuvriendelijk(?:e)?', 'duurzaam', 'duurzame']),
    laws: {
      eu: 'Annex I point 4a: a generic environmental claim is banned unless you can show "recognised excellent environmental performance" (EU Ecolabel or an officially recognised ISO 14024 type I ecolabel). Recital 9: it is not generic if the claim is specified in clear and prominent terms on the same medium.',
      uk: 'Green Claims Code principles 1 and 2: claims must be truthful, accurate, clear and unambiguous. Broad terms like "eco-friendly" or "sustainable" are likely to mislead unless they can be shown to apply to the whole product and life cycle.',
      us: '16 CFR 260.4: marketers should not make unqualified general environmental benefit claims; qualify them with specific benefits.',
    },
    fix: 'Replace the general word with the specific, provable fact next to it, as prominently as the claim: for example "made from 70% recycled polyester (GRS certified)" instead of "eco-friendly", or "dyed with plant-based dyes" instead of "sustainable".',
  },
  {
    id: 'unofficial-label',
    severity: 'high',
    title: 'Sustainability label or badge that may not be certified',
    re: W(['eco[ -]?(?:label|badge|seal|certified|approved|stamp)', 'green (?:label|badge|seal|certified|stamp|choice badge)', 'sustainab(?:le|ility) (?:label|badge|seal|certified|choice)', 'planet[ -]approved', 'earth[ -]approved',
      'climate[ -](?:label|badge|seal|certified)', 'conscious (?:label|badge)', 'our (?:own )?(?:eco|green|sustainability|planet) (?:label|badge|seal|score|rating|promise)', 'eco[ -]?score', 'green (?:score|rating)']),
    laws: {
      eu: 'Annex I point 2a: displaying a sustainability label that is not based on a certification scheme (third-party verified) or established by public authorities is banned in all circumstances. Labels you create yourself are not allowed from 27 Sep 2026.',
      uk: 'Green Claims Code principle 1: labels and badges must not suggest independent approval that does not exist.',
      us: '16 CFR 260.6: certifications and seals must disclose the basis and any material connection, and imply only the benefits actually certified.',
    },
    fix: 'Use only recognised schemes with third-party verification (EU Ecolabel, Nordic Swan, Blue Angel, FSC, PEFC, GOTS, OEKO-TEX, GRS or RCS, Fairtrade, Rainforest Alliance, bluesign, Cradle to Cradle Certified, BPI or TÜV OK compost), name the scheme and licence number, and remove self-made badges.',
  },
  {
    id: 'future-performance',
    severity: 'medium',
    title: 'Future environmental target',
    re: /\b(?:net[ -]zero|carbon[ -]neutral|climate[ -]neutral|carbon[ -]negative|plastic[ -]free|zero[ -]waste|100% (?:recyclable|renewable|recycled|sustainable)|fully (?:recyclable|sustainable|circular))\b[^.!?\n]{0,40}\b(?:by|until|before|in) (?:20[2-9]\d)\b|\b(?:we (?:will|aim to|are committed to|pledge to|commit to)|our (?:goal|target|mission|commitment) is to)\b[^.!?\n]{0,60}\b(?:net[ -]zero|carbon[ -]neutral|climate[ -]neutral|plastic[ -]free|zero[ -]waste|sustainable|recyclable|emissions)\b/giu,
    laws: {
      eu: 'Article 6(2)(d) of Directive 2005/29/EC as amended: a claim about future environmental performance is misleading unless backed by clear, objective, public and verifiable commitments in a detailed, realistic implementation plan with measurable, time-bound targets, regularly checked by an independent third-party expert whose findings are available to consumers.',
      uk: 'Green Claims Code principle 6 and CMA guidance on targets: future claims need a clear, credible plan and progress you can evidence.',
      us: 'FTC Act Section 5 and 16 CFR 260.2: you need a reasonable basis for the claim when you make it.',
    },
    fix: 'Link the target to a public implementation plan with interim milestones and an independent verification report, or remove it from product pages.',
  },
  {
    id: 'biodegradable',
    spec: /\b(?:EN 13432|EN 14995|ASTM D(?:6400|6868|5511|5338)|ISO 1(?:4855|7088)|industrial(?:ly)?|home compost|within \d+\s?(?:days|weeks|months)|in \d+\s?(?:days|weeks|months)|TÜV|OK compost|certified|marine|soil)\b/i,
    severity: 'medium',
    specifiable: true,
    title: 'Biodegradable, degradable or bio-based claim',
    re: W(['biodegradable', 'bio[ -]degradable', 'degradable', 'photodegradable', 'oxo[ -]degradable', 'bio[ -]?based', 'plant[ -]based plastic', 'biologisch abbaubar(?:e|er|es|en)?', 'biodégradable', 'biodegradabile', 'biologisch afbreekbaar']),
    laws: {
      eu: 'Recital 9 of Directive 2024/825 names "biodegradable" and "biobased" as generic claims when not specified. Oxo-degradable plastic products are banned in the EU (Single-Use Plastics Directive 2019/904).',
      uk: 'Green Claims Code: say how, where and how fast it breaks down; avoid claims that encourage littering.',
      us: '16 CFR 260.8: an unqualified degradable claim needs evidence that the whole item breaks down completely within a reasonably short time (one year) after customary disposal. Items usually landfilled or incinerated should not make unqualified degradable claims.',
    },
    fix: 'State the conditions and the standard: "Biodegrades in industrial composting facilities within 12 weeks (EN 13432)", and say what share of the product it covers.',
  },
  {
    id: 'compostable',
    spec: /\b(?:EN 13432|ASTM D(?:6400|6868)|industrial(?:ly)?|home|OK compost|TÜV|BPI|certified|certificate)\b/i,
    severity: 'medium',
    specifiable: true,
    title: 'Compostable claim',
    re: W(['compostable', 'home[ -]compostable', 'kompostierbar(?:e|er|es|en)?', 'compostabile', 'composteerbaar']),
    laws: {
      eu: 'Unspecified, it is a generic claim (recital 9 logic). Industrial-only compostability must be stated; EN 13432 is the usual standard for packaging.',
      uk: 'Green Claims Code: be clear whether it is home or industrial compostable and whether facilities are available.',
      us: '16 CFR 260.7: compostable claims must hold for all materials in the item (except minor ones), and must be qualified if home composting is not safe or municipal facilities are not available to a substantial majority.',
    },
    fix: 'Say "industrially compostable (EN 13432 / ASTM D6400 certified, certificate no. ...)" or "home compostable (TÜV OK compost HOME)", and name the part that is compostable.',
  },
  {
    id: 'recyclable',
    spec: /\b(?:box|bottle|jar|lid|cap|label|tin|can|carton|bag|mailer|pouch|packaging|wrapper|tube|kerbside|curbside|household|collection|drop[- ]off|where facilities exist|check locally|OPRL|How2Recycle)\b/i,
    severity: 'medium',
    specifiable: true,
    title: 'Recyclable claim',
    re: W(['recyclable', '100% recyclable', 'fully recyclable', 'infinitely recyclable', 'easy to recycle', 'recycelbar(?:e|er|es|en)?', 'recyclable à 100 ?%', 'reciclable', 'riciclabile', 'recyclebaar']),
    laws: {
      eu: 'Annex I point 4b: a claim about the entire product when it concerns only one part (for example only the packaging) is banned. A plain "recyclable" without saying which part is at risk.',
      uk: 'Green Claims Code: say which parts are recyclable and whether collection is widely available.',
      us: '16 CFR 260.12: unqualified "recyclable" only if collection facilities are available to a substantial majority (60%) of consumers where the item is sold; otherwise qualify it. California SB 343 restricts the chasing arrows and "recyclable" for items not recyclable in the state; a federal court preliminarily enjoined its enforcement on 14 July 2026.',
    },
    fix: 'Say which part is recyclable and where: "Box recyclable with household paper; tape and inner bag are not."',
  },
  {
    id: 'recycled-content',
    spec: /\b\d{1,3}(?:[.,]\d+)?\s?%/,
    severity: 'low',
    specifiable: true,
    title: 'Recycled-content claim without a percentage',
    re: /\b(?:made (?:from|with|of) recycled|recycled (?:material|materials|plastic|polyester|cotton|fibres|fibers|paper|packaging)|upcycled|aus recycelten?|en matières? recyclées?|de materiales reciclados)\b(?![^.!?\n]{0,30}\d)/giu,
    laws: {
      eu: 'Annex I point 4b: do not present partial recycled content as if it applies to the whole product.',
      uk: 'Green Claims Code: state the percentage and whether it is pre- or post-consumer.',
      us: '16 CFR 260.13: claims for products only partly made of recycled material should be qualified with the amount, by weight.',
    },
    fix: 'Add the share and the part: "Shell made from 60% post-consumer recycled polyester (GRS)."',
  },
  {
    id: 'free-of',
    severity: 'medium',
    title: '"Free of" or "non-toxic" claim',
    re: W(['non[ -]toxic', 'toxin[ -]free', 'chemical[ -]free', 'no chemicals', 'free from (?:all )?(?:chemicals|toxins|nasties)', 'chemikalienfrei(?:e|er|es|en)?', 'sans produits chimiques', 'sin químicos', 'senza sostanze chimiche']),
    laws: {
      eu: 'Unfair Commercial Practices Directive Article 6: "chemical-free" is false (everything is made of chemicals) and misleading.',
      uk: 'Green Claims Code principle 1: claims must be accurate; absolute claims need a very high level of evidence.',
      us: '16 CFR 260.10: "non-toxic" implies non-toxic to people and the environment and needs competent and reliable scientific evidence; 260.9: "free-of" claims can mislead if the item contains a substance with similar risk.',
    },
    fix: 'Name the specific substance and the test: "Free from PFAS (tested to < 25 ppb total fluorine, lab report ...)".',
  },
  {
    id: 'legal-requirement',
    severity: 'medium',
    title: 'Legal requirement presented as a special feature',
    re: W(['cfc[ -]free', 'ozone[ -]friendly', 'phosphate[ -]free', 'lead[ -]free paint', 'asbestos[ -]free', 'microbead[ -]free', 'free of microbeads']),
    laws: {
      eu: 'Annex I point 10a: presenting requirements imposed by law on all products in the category as a distinctive feature of your offer is banned. For example CFCs are banned under the Montreal Protocol, phosphates in household laundry detergents under Regulation (EU) 259/2012.',
      uk: 'Green Claims Code principles 1 and 3: implying an advantage that every product must have by law, without saying so, can mislead consumers.',
      us: '16 CFR 260.9 and 260.11: "free of" and "ozone-friendly" claims mislead when the substance is banned anyway or other ozone-depleting substances remain.',
    },
    fix: 'Remove the claim, or say plainly that it is a legal requirement for all such products ("Like all detergents sold in the EU, phosphate-free").',
  },
  {
    id: 'plastic-zero-waste',
    spec: /\b(?:cardboard|paper|glass|alumini?um|tin|steel|wood|bamboo|cotton|jute|compostable|outer packaging|packaging|wrapping|tape)\b/i,
    severity: 'medium',
    specifiable: true,
    title: 'Plastic-free or zero-waste claim',
    re: W(['plastic[ -]free', '100% plastic[ -]free', 'zero[ -]waste', 'waste[ -]free', 'plastikfrei(?:e|er|es|en)?', 'sans plastique', 'sin plástico', 'senza plastica', 'plasticvrij(?:e)?']),
    laws: {
      eu: 'Annex I point 4b and Article 6: the claim must be true for the whole product and packaging it refers to, including coatings, glues, labels and linings.',
      uk: 'Green Claims Code principle 3: do not omit material information (for example plastic linings or tape).',
      us: 'FTC Act Section 5: absolute claims need evidence they are literally true.',
    },
    fix: 'Say exactly what is plastic-free ("Plastic-free outer packaging: cardboard box and paper tape") and check linings, glues and labels.',
  },
  {
    id: 'durability-repair',
    severity: 'low',
    title: 'Durability or repairability claim',
    re: W(['lasts? (?:a )?lifetime', 'lifetime (?:durability|quality)', 'built to last forever', 'indestructible', 'never needs replacing', 'fully repairable', 'easy to repair', 'repairable', 'buy it for life']),
    laws: {
      eu: 'Annex I points 23g and 23h: falsely claiming a good has a certain durability in normal use, or presenting a good as repairable when it is not, are banned in all circumstances.',
      uk: 'Green Claims Code principle 1: claims must be accurate and evidenced.',
      us: 'FTC Act Section 5: durability claims need a reasonable basis (tests or warranty data).',
    },
    fix: 'Back it with a test or a warranty and spare-parts availability: "Tested to 50,000 rub cycles (Martindale); spare zips available for 5 years."',
  },
  {
    id: 'comparative',
    severity: 'medium',
    title: 'Comparative environmental claim',
    re: /\b(?:\d{1,3}\s?%\s?(?:less|lower|fewer|reduced)\s(?:co2|co₂|carbon|emissions|water|energy|plastic|waste)|(?:greener|cleaner|more sustainable|more eco[ -]?friendly|lower (?:carbon|impact)) than|(?:half|a third) (?:the )?(?:carbon|emissions|water|plastic))\b/giu,
    laws: {
      eu: 'Article 6 and 7 of Directive 2005/29/EC: comparisons must state what is compared and on what basis; the amended Directive adds information requirements for sustainability comparisons.',
      uk: 'Green Claims Code principle 4: comparisons must be fair and meaningful, comparing like with like on the same basis.',
      us: '16 CFR 260.3(d): comparative claims should make the basis for comparison clear and be substantiated.',
    },
    fix: 'State the baseline, method and source: "30% less CO2e per pair than our 2024 model (cradle-to-gate LCA, ISO 14067, verified by ...)".',
  },
];

// A nearby specific fact makes a general claim acceptable in the EU (recital 9) and qualified under the FTC Guides.
export const SPECIFIC = /\b\d{1,3}(?:[.,]\d+)?\s?%|\b(?:certified|certificate|licen[cs]e no\.?|EN 13432|ASTM D6400|ISO 1402[0-9]|ISO 14067|LCA|life[ -]cycle assessment|EU Ecolabel|Nordic Swan|Blue Angel|Blauer Engel|FSC|PEFC|GOTS|OEKO-TEX|GRS|RCS|Fairtrade|Rainforest Alliance|bluesign|Cradle to Cradle|BPI|OK compost|organic cotton|recycled (?:polyester|cotton|nylon|plastic|paper|wool|aluminium|aluminum|glass)|renewable (?:electricity|energy)|solar[- ]powered|post-consumer)\b/i;

export const SCHEMES = /\b(?:EU Ecolabel|Nordic Swan|Swan Ecolabel|Blue Angel|Blauer Engel|FSC|PEFC|GOTS|OEKO-TEX|Global Recycled Standard|GRS|Recycled Claim Standard|RCS|Fairtrade|Rainforest Alliance|bluesign|Cradle to Cradle Certified|BPI|OK compost|Soil Association|USDA Organic|EU organic|Energy Star|EPEAT|TCO Certified)\b/i;
