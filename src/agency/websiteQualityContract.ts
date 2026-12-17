/**
 * CorpOS Part 19 (v4.23.0) — Universal Website UX & Craft Strict Contract
 * (`src/agency/websiteQualityContract.ts`)
 *
 * Pure Node.js ESM, ZERO external npm dependencies, browser-safe.
 * Permanent enforceable quality contract wired into:
 *   - `src/agency/signatureEngines.ts` (strict priced vs. feature separation, authentic unique descriptions, zero duplicate menus)
 *   - `src/agency/aiCreativeEngine.ts` (prompt contract injection + Zoya Layer 1 Zero-Defect Hard-Fail Gate)
 *   - `src/agency/web-studio.mjs` (Zoya `qa-design-critic` executable checks)
 *   - `tests/corpos.test.mjs` (unit + integration behavioral verification)
 */

import { BLOCKED_AI_SLOTS } from './mediaGuardrail.ts';
import { COMPONENT_CONSISTENCY_LIMITS } from './craftDesignSkills.ts';

export const WEBSITE_CRAFT_CONTRACT_VERSION = '34.0.0';

export const DELEGATION_LOOP_STAGES = Object.freeze([
  'playbook',
  'toolbox',
  'proof_checklist',
] as const);

export const VANITY_PRICING_TIER_NAMES = Object.freeze([
  'gold',
  'platinum',
  'diamond',
  'silver',
  'bronze',
] as const);

export const PRICING_COMPARISON_ROW_LIMITS = Object.freeze({
  minRecommended: 6,
  maxAllowed: 10,
} as const);

export interface PricingTierDescriptor {
  name: string;
  priceText?: string | null;
  features?: readonly string[];
}

export interface PricingCardsContractInput {
  tiers?: readonly PricingTierDescriptor[];
  comparisonRows?: readonly string[] | number;
  hasPlanToggle?: boolean;
  contactUsWithoutPrice?: boolean;
  requirePlanToggle?: boolean;
}

export interface PricingCardsContractResult {
  passed: boolean;
  hardFails: string[];
  warnings: string[];
  details: string[];
  flaggedVanityTiers: string[];
  comparisonRowCount: number;
  checks: {
    hasExplicitStartingPrice: boolean;
    usesUseCaseTierNames: boolean;
    comparisonRowsWithinLimit: boolean;
    hasPlanToggleSupport: boolean;
  };
}

export interface ProDesignGuardrailsAuditResult {
  passed: boolean;
  hardFails: string[];
  warnings: string[];
  details: string[];
  counts: {
    primaryButtonStyles: number;
    secondaryButtonStyles: number;
    cardStyles: number;
    adHocInlineFontSizes: number;
  };
  checks: {
    componentStyleLimitsRespected: boolean;
    lockedTypeScalePresent: boolean;
    mobileHoverMediaVisible: boolean;
    unifiedPhotoColorGradingPresent: boolean;
    scannableCopyStructure: boolean;
  };
}

export interface DelegationProofChecklistResult {
  passed: boolean;
  hardFails: string[];
  details: string[];
  checks: {
    zeroBlockedAiSlotImages: boolean;
    emailOnlyNoPhoneOrWhatsappLeaks: boolean;
    interactiveControlsWired: boolean;
    responsiveAndReducedMotionFallbacks: boolean;
  };
}

export interface PricedServiceItem {
  title: string;
  price: string;
  numericPrice: number | null;
  currencySymbol: string;
  description: string;
}

export type FeatureHighlightCategory =
  | 'booking'
  | 'whatsapp'
  | 'delivery'
  | 'emergency'
  | 'experience';

export interface FeatureHighlightItem {
  title: string;
  category: FeatureHighlightCategory;
  description: string;
  ctaLabel: string;
}

export interface PartitionedServicesResult {
  pricedItems: PricedServiceItem[];
  featureHighlights: FeatureHighlightItem[];
}

export interface WebsiteQualityContractAudit {
  passed: boolean;
  hardFails: string[];
  details: string[];
  checks: {
    singleCanonicalMenu: boolean;
    pricedVsFeatureSeparation: boolean;
    nonHijackingInlineStepper: boolean;
    zeroBannedRoboticCopy: boolean;
    uniqueItemDescriptions: boolean;
    zeroEmptyMediaFrames: boolean;
    mobileHeaderAndScrollOffset: boolean;
    zeroAlertOrConfirmPopups: boolean;
  };
  proofChecklist?: DelegationProofChecklistResult;
  pricingCardsContract?: PricingCardsContractResult;
  proDesignGuardrails?: ProDesignGuardrailsAuditResult;
}

/**
 * Concise, structured universal contract injected into EVERY AI Creative system/user prompt.
 */
export const WEBSITE_CRAFT_CONTRACT = [
  '=== UNIVERSAL WEBSITE UX & CRAFT CONTRACT (STRICT — AUTO-FAIL IF VIOLATED) ===',
  'EVERY WEBSITE MUST HAVE:',
  '1. Clear above-the-fold Value Proposition (Brand + Niche + City + 1 Primary CTA + 1 Secondary CTA) visible within the first mobile screen.',
  '2. Single-row compact sticky header (height <= 64px on mobile, flex-wrap: nowrap) with live ORDER (N) counter and clean mobile menu drawer toggle; secondary nav links inline on desktop (>= 768px) only.',
  '3. One canonical, non-duplicated Services / Menu section with unique, niche-authentic 1-sentence descriptions per item.',
  '4. Working interactive conversion flow: clicking + ADD turns into an inline − qty + stepper in place (NEVER auto-opening the drawer), updates ORDER (N) + slim bottom summary bar (N items · ₹Total — View Order →), and opens the slide-over Order/Enquiry Drawer ONLY on explicit ORDER (N) / View Order → click; plus booking/contact form with inline confirmation (zero alert()/confirm()).',
  '5. Real high-contrast typography (WCAG AA/AAA), sharp 0px–2px architectural buttons, pure typographic serif wordmark, scroll-margin-top: 84px on every section[id], overflow-x: clip, and generous breathing room.',
  '6. Clean footer with real business name, city, service promise, and working section links.',
  '',
  'EVERY WEBSITE MUST NEVER HAVE:',
  '1. Duplicate menu/service sections or out-of-sync cart counters.',
  '2. Non-priced service features (Table Booking, Instant WhatsApp Order, Free Home Delivery, 24/7 Care) rendered with — prices or + ADD cart buttons; route them to Experience Highlights / Reservation CTAs.',
  '3. Auto-opening checkout/order drawers immediately on clicking + ADD.',
  '4. Multi-row bloated sticky mobile headers (> 64px tall) or section headings hidden under sticky headers.',
  '5. Empty media frames/rectangles without a verified <img> (non-empty src) or <video>, broken <img> tags, or circular/diamond CSS/SVG monogram badges.',
  '6. Repeated copy-pasted descriptions across 2+ items or leaked template phrases ("Dedicated Specialist Team", "exacting studio standards", "Prepared in-house ... to exacting", "Lorem ipsum", "[Insert", "TBD", "demo.corpos.local").',
  '7. Bubbly pill buttons (border-radius: 999px / rounded-full), metallic gold gradients, or deprecated book-flip/3D clutter.',
].join('\n');

export const BANNED_ROBOTIC_COPY_PATTERNS: ReadonlyArray<{
  label: string;
  regex: RegExp;
}> = Object.freeze([
  { label: 'Dedicated Specialist Team', regex: /\bDedicated\s+Specialist\s+Team\b/i },
  { label: 'exacting studio standards', regex: /\bexacting\s+studio\s+standards\b/i },
  {
    label: 'Prepared in-house ... to exacting',
    regex: /Prepared\s+in-house(?:\s+in\s+[^.<\n]{1,80})?\s+to\s+exacting/i,
  },
  { label: 'Lorem ipsum', regex: /\blorem\s+ipsum\b/i },
  { label: '[Insert placeholder', regex: /\[Insert\b/i },
  { label: 'TBD placeholder', regex: /\bTBD\b/ },
  { label: 'demo.corpos.local', regex: /\bdemo\.corpos\.local\b/i },
]);

const NON_PRICED_SERVICE_FEATURE_RE =
  /\b(?:table\s+book(?:ing)?|rooftop\s+table|instant\s+whatsapp|whatsapp\s+order|free\s+(?:home\s+)?delivery|home\s+delivery|24\s*\/\s*7|emergency\s+care|valet\s+parking|private\s+site\s+tour|site\s+visit|clubhouse|complimentary|reservation|home\s+sample\s+collection|walk-?in\s+consult)\b/i;

/**
 * Parses a single `--services` entry for an explicit price (`₹420`, `Rs. 500`, `$25`, `₹1.15Cr`).
 */
export function parseServicePriceEntry(raw: string): {
  title: string;
  price: string;
  numericPrice: number | null;
  currencySymbol: string;
  hasExplicitPrice: boolean;
} {
  const clean = String(raw || '').trim();
  if (!clean) {
    return {
      title: '',
      price: '',
      numericPrice: null,
      currencySymbol: '₹',
      hasExplicitPrice: false,
    };
  }

  const priceMatch = clean.match(
    /(₹|Rs\.?|\$)\s*([0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|Lakh|Lakhs|Crore|K))?(?:\s*[-–]\s*(?:₹|Rs\.?|\$)?\s*[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|Lakh|Lakhs|Crore|K))?)?(?:\s*\/\s*[A-Za-z]+)?)/i,
  );
  if (priceMatch) {
    const rawSym = priceMatch[1].trim();
    const currencySymbol = rawSym === '$' ? '$' : '₹';
    const amountPart = priceMatch[2].trim();
    const rawNum = amountPart.replace(/,/g, '').match(/^([0-9]+(?:\.[0-9]+)?)/);
    const hasMultiplier = /(?:L|Cr|Lakh|Crore|K)/i.test(amountPart);
    const numericPrice =
      rawNum && !hasMultiplier ? Math.round(Number(rawNum[1])) : null;
    const title = clean
      .replace(/\([^)]*(?:₹|Rs\.?|\$)[^)]*\)/gi, '')
      .replace(
        /(?:₹|Rs\.?|\$)\s*[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|Lakh|Lakhs|Crore|K))?(?:\s*[-–]\s*(?:₹|Rs\.?|\$)?\s*[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|Lakh|Lakhs|Crore|K))?)?(?:\s*\/\s*[A-Za-z]+)?/gi,
        '',
      )
      .replace(/[-–:|]+$/g, '')
      .replace(/\(\s*\)/g, '')
      .trim();
    return {
      title: title || clean,
      price: `${currencySymbol}${amountPart}`,
      numericPrice: Number.isFinite(numericPrice) ? numericPrice : null,
      currencySymbol,
      hasExplicitPrice: true,
    };
  }

  return {
    title: clean,
    price: '',
    numericPrice: null,
    currencySymbol: '₹',
    hasExplicitPrice: false,
  };
}

function classifyFeatureHighlight(title: string): {
  category: FeatureHighlightCategory;
  ctaLabel: string;
} {
  const t = String(title || '').toLowerCase();
  if (/whatsapp|chat|instant\s+order/.test(t)) {
    return { category: 'whatsapp', ctaLabel: 'Order on WhatsApp' };
  }
  if (/table|rooftop|book|reserv|seat|dining|visit|tour/.test(t)) {
    return { category: 'booking', ctaLabel: 'Reserve Now' };
  }
  if (/delivery|takeaway|dispatch|home/.test(t)) {
    return { category: 'delivery', ctaLabel: 'Check Delivery' };
  }
  if (/emergency|24\s*\/\s*7|urgent|trauma/.test(t)) {
    return { category: 'emergency', ctaLabel: 'Priority Desk' };
  }
  return { category: 'experience', ctaLabel: 'Enquire Directly' };
}

/**
 * Generates a unique, concise, niche-authentic 1-sentence description for each offering,
 * guaranteeing zero repeated descriptions across any two items on the same page.
 */
export function generateAuthenticItemDescription(
  title: string,
  niche: string,
  index: number,
  usedDescriptions: Set<string>,
  city?: string | null,
): string {
  const t = String(title || '').toLowerCase();
  const n = String(niche || '').toLowerCase();
  const cleanTitle = String(title || 'House Offering').trim();
  const area = city ? String(city).split(',')[0].trim() : '';

  let candidate = '';

  // Culinary / Restaurant / Cafe / Bakery specific authentic copy
  if (/tandoori|platter|kebab|tikka|grill/.test(t)) {
    candidate =
      'Char-grilled over glowing clay-oven embers with hand-ground whole spices and cooling mint chutney.';
  } else if (/mutton\s*thali|non-?veg\s*thali|shahi.*thali/.test(t)) {
    candidate =
      'Slow-simmered spiced mutton curry served with tambda-pandhra rassa, hand-patted bhakri, and fragrant indrayani rice.';
  } else if (/veg.*thali|kolhapuri.*thali|special\s*thali|thali/.test(t)) {
    candidate =
      'Balanced regional brass-plate feast pairing seasonal slow-cooked curries, warm rotis, dal, and house accompaniments.';
  } else if (/misal/.test(t)) {
    candidate =
      'Sprouted moth-bean usal topped with crisp farsan, fresh coriander, lime, and toasted buttered pav.';
  } else if (/biryani|pulao/.test(t)) {
    candidate =
      'Aged long-grain basmati sealed on slow dum with saffron-steeped aromatics and roasted caramelized onions.';
  } else if (/solkadhi|kokum|cooler|mocktail|drink|pitcher/.test(t)) {
    candidate =
      'Chilled Konkan kokum infusion whisked with freshly pressed coconut milk, green chilli, and roasted cumin.';
  } else if (/puran\s*poli|gulab|kheer|halwa|dessert|sweet|cake|pastry/.test(t)) {
    candidate =
      'Warm house-made traditional sweet folded with cardamom, saffron strands, and clarified cow ghee.';
  } else if (/pour\s*over|espresso|coffee|latte|cappuccino|brew/.test(t)) {
    candidate =
      'Single-estate freshly roasted beans extracted to order for balanced cocoa body and clean citrus aromatics.';
  } else if (/matcha|tea|chai/.test(t)) {
    candidate =
      'First-harvest stone-milled leaves whisked to a fine velvet micro-foam with pure umami finish.';
  } else if (/butter\s*chicken|paneer|dal\s*makhani|curry|handi|masala/.test(t)) {
    candidate =
      'Simmered slowly in toasted spice bases and fresh tomato-cashew reduction for layered table warmth.';
  }
  // Real Estate / Architecture
  else if (/penthouse|sky\s*villa|duplex|villa/.test(t)) {
    candidate =
      'Expansive corner residence with private wrap-around terrace decks, cross-ventilated living halls, and unobstructed horizon views.';
  } else if (/2\s*bhk|3\s*bhk|4\s*bhk|residence|apartment|flat/.test(t)) {
    candidate =
      'Vastu-aligned floor plan maximizing natural daylight, wide sundeck balconies, and acoustic privacy for everyday living.';
  } else if (/clubhouse|pool|terrace|lounge/.test(t)) {
    candidate =
      'Residents-only leisure pavilion featuring temperature-controlled swimming lanes, quiet reading corners, and landscaped decks.';
  }
  // Clinic / Dental / Medical
  else if (/root\s*canal|endodont/.test(t)) {
    candidate =
      'Microscope-assisted rotary endodontic care designed for gentle, single-sitting tooth preservation and rapid comfort.';
  } else if (/implant|crown|bridge|prostho/.test(t)) {
    candidate =
      'Biocompatible titanium implant placement planned via 3D digital scan for natural bite strength and long-term aesthetics.';
  } else if (/aligner|braces|ortho|smile|veneer|whitening/.test(t)) {
    candidate =
      'Custom digital smile calibration mapping facial proportions for comfortable, predictable orthodontic alignment.';
  } else if (/clean|scaling|checkup|consult|diagnost|skin|facial|laser/.test(t)) {
    candidate =
      'Thorough specialist evaluation using calibrated diagnostic imaging and a clear, step-by-step clinical care plan.';
  }
  // Salon / Bridal / Spa / Boutique / Jewellery
  else if (/bridal|makeup|airbrush/.test(t)) {
    candidate =
      'Long-wear waterproof HD finish tailored to natural skin undertones, lighting conditions, and ceremonial draping.';
  } else if (/keratin|hair|gloss|color|cut|spa|massage/.test(t)) {
    candidate =
      'Botanical restorative treatment sealing cuticle smoothness and natural movement without harsh ammonia build-up.';
  } else if (/paithani|saree|silk|lehenga|couture/.test(t)) {
    candidate =
      'Handwoven mulberry silk heirloom finished with pure zari pallu motifs and authentic loom craftsmanship.';
  } else if (/kundan|choker|necklace|diamond|gold|ring|bangle/.test(t)) {
    candidate =
      'Hand-set hallmark-certified fine jewellery finished by master karigars for balanced drape and heirloom brilliance.';
  }
  // Industrial / CNC / Engineering / Fitness / Coaching
  else if (/cnc|vmc|turning|milling|machin|die|mold/.test(t)) {
    candidate =
      'Micron-grade multi-axis machining verified with digital CMM inspection reports and strict batch traceability.';
  } else if (/membership|coaching|training|fitness|pilates|yoga/.test(t)) {
    candidate =
      'Structured progressive strength and mobility programming tracked weekly against measurable endurance milestones.';
  } else if (/rooftop|candlelight|table\s*book|reservation/.test(t)) {
    candidate =
      'Reserve preferred evening seating ahead of arrival with tailored group table arrangements and timely seating.';
  } else if (/whatsapp|instant\s*order/.test(t)) {
    candidate =
      'Send your curated selection directly to our front desk for rapid confirmation without third-party commissions.';
  } else if (/delivery|takeaway/.test(t)) {
    candidate =
      'Tamper-sealed heat-retaining packaging dispatched fresh from our kitchen directly to your doorstep.';
  } else if (/emergency|24\s*\/\s*7/.test(t)) {
    candidate =
      'Priority rapid-response desk dedicated to urgent assistance whenever immediate attention is required.';
  } else if (/restaurant|dining|hotel|cafe|food|bakery|kitchen/.test(n)) {
    const culinaryAngles = [
      `Freshly prepared ${cleanTitle} crafted in small batches with whole roasted spices and balanced plating.`,
      `House signature ${cleanTitle} cooked to order for crisp texture, layered aroma, and clean finish.`,
      `Chef-curated ${cleanTitle} highlighting seasonal ingredients and unhurried flame preparation.`,
      `Made-to-order ${cleanTitle} plated warm with complementary house-ground accompaniments.`,
    ];
    candidate = culinaryAngles[index % culinaryAngles.length];
  } else if (/real estate|builder|property|architect/.test(n)) {
    const estateAngles = [
      `${cleanTitle} engineered with high-ceiling spatial volume, natural ventilation, and low-maintenance finishes.`,
      `${cleanTitle} designed around quiet sunlight corridors, wide decks, and enduring structural materials.`,
      `${cleanTitle} offering transparent carpet-area specifications and thoughtfully planned resident amenities.`,
    ];
    candidate = estateAngles[index % estateAngles.length];
  } else if (/clinic|dental|doctor|medical|hospital|skin|derma/.test(n)) {
    const clinicAngles = [
      `${cleanTitle} delivered under strict sterilization protocols with gentle chairside guidance and clear follow-up.`,
      `${cleanTitle} combining digital precision diagnostics with conservative, patient-first clinical treatment.`,
      `${cleanTitle} planned individually for predictable recovery, comfort, and transparent treatment timelines.`,
    ];
    candidate = clinicAngles[index % clinicAngles.length];
  } else {
    const bespokeAngles = [
      `Dedicated ${cleanTitle} executed end-to-end with documented milestones and transparent upfront scope.`,
      `Tailored ${cleanTitle} structured for measurable outcomes, attentive oversight, and punctual completion.`,
      `Specialized ${cleanTitle} combining seasoned craft with clear deliverables${area ? ` for ${area} clients` : ''}.`,
      `Direct ${cleanTitle} handled by senior practitioners with responsive scheduling and consistent finish.`,
    ];
    candidate = bespokeAngles[index % bespokeAngles.length];
  }

  // Guarantee strict uniqueness across the entire page (zero repeated copy-pasted descriptions)
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  if (usedDescriptions.has(norm(candidate))) {
    const differentiators = [
      `Specifically curated for ${cleanTitle} with attentive finishing and clear scheduling.`,
      `${cleanTitle} tailored to order with fresh preparation and verified quality checks.`,
      `Bespoke ${cleanTitle} offering transparent scope and direct front-desk coordination.`,
      `Signature ${cleanTitle} delivered with thoughtful detail${area ? ` across ${area}` : ''}.`,
    ];
    let resolved = `${cleanTitle}: ${candidate}`;
    for (const alt of differentiators) {
      if (!usedDescriptions.has(norm(alt))) {
        resolved = alt;
        break;
      }
    }
    candidate = resolved;
  }

  usedDescriptions.add(norm(candidate));
  return candidate;
}

/**
 * Strictly separates `--services` into:
 *  - `pricedItems`: items with an explicit supplied price (`₹420`, `Rs. 500`, `$25`) -> Orderable Menu / Pricing Ledger
 *  - `featureHighlights`: items without a price (Booking, WhatsApp Order, Delivery, Highlights) -> Experience Highlights / CTAs
 */
export function partitionServicesByPricing(
  rawServices: string[] | undefined | null,
  context: { company?: string; niche?: string; city?: string | null } = {},
): PartitionedServicesResult {
  const input = Array.isArray(rawServices)
    ? rawServices.map((s) => String(s || '').trim()).filter(Boolean).slice(0, 12)
    : [];

  const usedDescriptions = new Set<string>();
  const pricedItems: PricedServiceItem[] = [];
  const featureHighlights: FeatureHighlightItem[] = [];
  const niche = String(context.niche || 'Studio');

  input.forEach((raw, idx) => {
    const parsed = parseServicePriceEntry(raw);
    if (!parsed.title) return;

    if (parsed.hasExplicitPrice) {
      pricedItems.push({
        title: parsed.title,
        price: parsed.price,
        numericPrice: parsed.numericPrice,
        currencySymbol: parsed.currencySymbol,
        description: generateAuthenticItemDescription(
          parsed.title,
          niche,
          idx,
          usedDescriptions,
          context.city,
        ),
      });
    } else {
      const cls = classifyFeatureHighlight(parsed.title);
      featureHighlights.push({
        title: parsed.title,
        category: cls.category,
        ctaLabel: cls.ctaLabel,
        description: generateAuthenticItemDescription(
          parsed.title,
          niche,
          idx,
          usedDescriptions,
          context.city,
        ),
      });
    }
  });

  // If the caller supplied zero services at all, provide clean non-priced experience highlights
  // (NEVER invent fake ₹ prices!)
  if (pricedItems.length === 0 && featureHighlights.length === 0) {
    const defaults = [
      'Private Consultation & Walkthrough',
      'Bespoke Commission Planning',
      'Direct Front-Desk Scheduling',
    ];
    defaults.forEach((title, idx) => {
      const cls = classifyFeatureHighlight(title);
      featureHighlights.push({
        title,
        category: cls.category,
        ctaLabel: cls.ctaLabel,
        description: generateAuthenticItemDescription(
          title,
          niche,
          idx,
          usedDescriptions,
          context.city,
        ),
      });
    });
  }

  return { pricedItems, featureHighlights };
}

/**
 * Strips duplicate AI-generated menu/service sections when a Signature Engine mounts a canonical
 * `#sig-ledger` menu/services stage so there is strictly ONE canonical list synced with one `cart` state.
 * Also rewrites internal nav anchors (`#menu`, `#services`, `#offerings`, `#pricing`) to `#sig-ledger`
 * so removing a duplicate section never introduces a broken anchor.
 */
export function stripDuplicateMenuSectionsBeforeMount(
  html: string,
  hasCanonicalLedger: boolean,
): string {
  if (!hasCanonicalLedger) return String(html || '');
  let out = String(html || '');

  const removedIds: string[] = [];
  const dupSectionRe =
    /<section\b([^>]*\bid\s*=\s*["'](menu|services|offerings|pricing|tasting-menu|menu-section|services-section)["'][^>]*)>[\s\S]*?<\/section>/gi;

  out = out.replace(dupSectionRe, (fullMatch, attrs, idVal) => {
    // Preserve #corpos-signature-stage itself
    if (/data-signature-engine/i.test(attrs) || /corpos-signature-stage/i.test(attrs)) {
      return fullMatch;
    }
    removedIds.push(String(idVal || '').toLowerCase());
    return '';
  });

  if (removedIds.length > 0) {
    const uniqueRemoved = [...new Set(removedIds)];
    for (const id of uniqueRemoved) {
      const hrefRe = new RegExp(`(\\bhref\\s*=\\s*["'])#${id}(["'])`, 'gi');
      out = out.replace(hrefRe, '$1#sig-ledger$2');
    }
  }

  return out;
}

function normalizeDescriptionForDupCheck(raw: string): string {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z0-9#]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Deterministic Static + Behavioral UX & Craft Contract Audit (`auditWebsiteQualityContract`).
 * Enforces Part 19 Sections 1–4 across ALL generated websites. Any hard-fail rejects the build.
 */
export function auditWebsiteQualityContract(
  html: string,
  context: {
    company?: string;
    niche?: string;
    services?: string[];
    strictMobileHeader?: boolean;
    emailOnly?: boolean;
    strictProGuardrails?: boolean;
    requirePlanToggle?: boolean;
  } = {},
): WebsiteQualityContractAudit {
  const full = String(html || '');
  const visibleMarkup = full
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const styleBlocks = [...full.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1] || '')
    .join('\n');
  const scriptBlocks = [
    ...full.matchAll(
      /<script(?![^>]*application\/ld\+json)(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ]
    .map((m) => m[1] || '')
    .join('\n');

  const hardFails: string[] = [];
  const details: string[] = [];

  // 1. Single Canonical Menu / Services List (ZERO duplicate menu/service sections)
  const hasSigLedger = /\bid\s*=\s*["']sig-ledger["']/i.test(visibleMarkup);
  const sigLedgerCount = (
    visibleMarkup.match(/\bclass\s*=\s*["'][^"']*\bsig-ledger-list\b[^"']*["']/gi) || []
  ).length;
  const externalMenuSections = [
    ...visibleMarkup.matchAll(
      /<section\b[^>]*\bid\s*=\s*["'](menu|services|offerings|pricing|tasting-menu|menu-section|services-section)["'][^>]*>/gi,
    ),
  ];
  const singleCanonicalMenu =
    sigLedgerCount <= 1 && !(hasSigLedger && externalMenuSections.length > 0);
  if (!singleCanonicalMenu) {
    hardFails.push('DUPLICATE_MENU_SECTION_DETECTED');
    details.push(
      'Duplicate menu/services sections detected alongside canonical #sig-ledger; only ONE canonical list synced with one cart state is allowed.',
    );
  }

  // 2. Separate Priced Items vs. Non-Priced Service Features
  let pricedVsFeatureSeparation = true;
  const addBtnTagRe = /<button\b[^>]*\bdata-add-title\s*=\s*["']([^"']*)["'][^>]*>/gi;
  let addMatch: RegExpExecArray | null;
  while ((addMatch = addBtnTagRe.exec(visibleMarkup)) !== null) {
    const tag = addMatch[0];
    const title = String(addMatch[1] || '').trim();
    const priceAttrMatch = tag.match(/\bdata-add-price\s*=\s*["']([^"']*)["']/i);
    const priceVal = priceAttrMatch ? String(priceAttrMatch[1] || '').trim() : '';
    const hasPriceSymbol = /(?:₹|Rs\.?|\$)\s*[0-9]/i.test(priceVal);
    if (!hasPriceSymbol) {
      pricedVsFeatureSeparation = false;
      details.push(
        `Non-priced item "${title}" was rendered with a + ADD cart button (data-add-price="${priceVal}").`,
      );
      break;
    }
    if (NON_PRICED_SERVICE_FEATURE_RE.test(title) && !hasPriceSymbol) {
      pricedVsFeatureSeparation = false;
      details.push(`Service feature "${title}" must not appear in the cart ledger.`);
      break;
    }
  }
  // Also catch any ledger row rendering `—` / `&mdash;` price next to a `+ ADD` button
  if (
    pricedVsFeatureSeparation &&
    /<article\b[^>]*class=["'][^"']*sig-ledger-row[^"']*["'][^>]*>[\s\S]*?(?:&mdash;|—)\s*<\/span>[\s\S]*?data-add-title=/i.test(
      visibleMarkup,
    )
  ) {
    pricedVsFeatureSeparation = false;
    details.push('Ledger row rendered "—" price with an interactive + ADD button.');
  }
  if (!pricedVsFeatureSeparation) {
    hardFails.push('NON_PRICED_ITEM_IN_CART_LEDGER');
  }

  // 3. Non-Hijacking Inline Quantity Stepper (clicking + ADD MUST NOT auto-open Order Drawer)
  let nonHijackingInlineStepper = true;
  const hasCartAddButtons = /\bdata-add-title\s*=/i.test(visibleMarkup);
  if (hasCartAddButtons) {
    // Detect auto-opening drawer inside data-add-title click handler
    const addHandlerMatch = scriptBlocks.match(
      /querySelectorAll\s*\(\s*['"][^'"]*data-add-title[^'"]*['"]\s*\)[\s\S]{0,900}?\}\s*\)\s*;/i,
    );
    if (addHandlerMatch && /\bopenDrawer\s*\(\s*\)/i.test(addHandlerMatch[0])) {
      nonHijackingInlineStepper = false;
      details.push(
        'Clicking + ADD illegally auto-opens the Order Drawer; it must update an inline − 1 + stepper in place instead.',
      );
    }
    // Verify inline stepper + slim bottom summary bar exist in runtime when cart buttons exist
    const hasInlineStepperRuntime =
      /sig-inline-stepper|data-inline-dec|data-inline-inc/i.test(full);
    const hasBottomOrderBar =
      /sig-order-bar|View\s+Order/i.test(full);
    if (!hasInlineStepperRuntime || !hasBottomOrderBar) {
      nonHijackingInlineStepper = false;
      details.push(
        'Cart-enabled pages must transform + ADD into an inline − qty + stepper and render a slim View Order bottom bar when totalItems > 0.',
      );
    }
  }
  if (!nonHijackingInlineStepper) {
    hardFails.push('AUTO_OPEN_DRAWER_OR_MISSING_INLINE_STEPPER');
  }

  // 4. Zero Banned Robotic / Leaked Agency Phrases
  const matchedRoboticPhrases: string[] = [];
  for (const rule of BANNED_ROBOTIC_COPY_PATTERNS) {
    if (rule.regex.test(visibleMarkup)) {
      matchedRoboticPhrases.push(rule.label);
    }
  }
  const zeroBannedRoboticCopy = matchedRoboticPhrases.length === 0;
  if (!zeroBannedRoboticCopy) {
    hardFails.push('BANNED_ROBOTIC_COPY_DETECTED');
    details.push(
      `Banned template/robotic copy detected: ${matchedRoboticPhrases.join(', ')}`,
    );
  }

  // 5. Unique Item Descriptions (ZERO copy-pasted identical descriptions across 2+ items)
  const descMatches = [
    ...visibleMarkup.matchAll(
      /<p\b[^>]*class\s*=\s*["'][^"']*(?:sig-ledger-desc|sig-highlight-desc|menu-item-desc|service-desc)[^"']*["'][^>]*>([\s\S]*?)<\/p>/gi,
    ),
  ];
  const seenDescs = new Map<string, number>();
  let repeatedDescSample = '';
  for (const m of descMatches) {
    const norm = normalizeDescriptionForDupCheck(m[1] || '');
    if (norm.length < 24) continue;
    const count = (seenDescs.get(norm) || 0) + 1;
    seenDescs.set(norm, count);
    if (count >= 2 && !repeatedDescSample) {
      repeatedDescSample = norm.slice(0, 72);
    }
  }
  const uniqueItemDescriptions = !repeatedDescSample;
  if (!uniqueItemDescriptions) {
    hardFails.push('REPEATED_ITEM_DESCRIPTION_DETECTED');
    details.push(
      `Identical copy-pasted description repeated across 2+ items: "${repeatedDescSample}..."`,
    );
  }

  // 6. Zero Empty Media Frames (no empty dark/light placeholder rectangles or broken empty <img>)
  let zeroEmptyMediaFrames = true;
  if (/\bsig-plate-tonal\b/i.test(visibleMarkup)) {
    zeroEmptyMediaFrames = false;
    details.push(
      'Empty CSS tonal media placeholder (.sig-plate-tonal) rendered without a real <img> or <video>.',
    );
  }
  if (/<img\b(?![^>]*\bsrc\s*=\s*["'][^"'\s]+["'])/i.test(visibleMarkup)) {
    zeroEmptyMediaFrames = false;
    details.push('Broken <img> element with missing or empty src attribute detected.');
  }
  const plateFrames = [
    ...visibleMarkup.matchAll(
      /<div\b[^>]*class\s*=\s*["'][^"']*\bsig-plate-frame\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/gi,
    ),
  ];
  for (const pf of plateFrames) {
    const inner = String(pf[1] || '');
    const hasVerifiedImg = /<img\b[^>]*\bsrc\s*=\s*["'][^"'\s]+["']/i.test(inner);
    const hasVerifiedVid = /<video\b[^>]*\bsrc\s*=\s*["'][^"'\s]+["']/i.test(inner);
    if (!hasVerifiedImg && !hasVerifiedVid) {
      zeroEmptyMediaFrames = false;
      details.push('Empty .sig-plate-frame rendered without a verified <img> or <video>.');
      break;
    }
  }
  if (!zeroEmptyMediaFrames) {
    hardFails.push('EMPTY_MEDIA_FRAME_DETECTED');
  }

  // 7. Mobile-First Compact Single-Row Sticky Header (<= 64px) + Anchor Scroll Offset + Overflow Discipline
  const isArchitecturalStage =
    /data-signature-engine\s*=\s*["'][A-Z0-9_]+["']/i.test(full) ||
    /\bsig-arch-header\b/i.test(full);
  let mobileHeaderAndScrollOffset = true;
  if (isArchitecturalStage || context.strictMobileHeader) {
    const hasScrollMargin = /scroll-margin-top\s*:\s*(?:7\d|8\d|9\d|1\d\d)px/i.test(
      styleBlocks,
    );
    const hasOverflowClip = /overflow-x\s*:\s*(?:clip|hidden)/i.test(styleBlocks);
    const hasCompactMobileHeaderCss =
      /(?:max-height|height)\s*:\s*(?:5[2-9]|6[0-4])px/i.test(styleBlocks) &&
      /flex-wrap\s*:\s*nowrap/i.test(styleBlocks);
    if (!hasScrollMargin || !hasOverflowClip || !hasCompactMobileHeaderCss) {
      mobileHeaderAndScrollOffset = false;
      details.push(
        'Mobile viewport contract missing compact <=64px single-row sticky header (flex-wrap: nowrap), scroll-margin-top (84px), or overflow-x: clip.',
      );
    }
  }
  if (!mobileHeaderAndScrollOffset) {
    hardFails.push('MOBILE_HEADER_OR_SCROLL_OFFSET_VIOLATION');
  }

  // 8. Zero alert() / confirm() / prompt() Popups
  const hasBlockingPopup =
    /\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/i.test(scriptBlocks);
  const zeroAlertOrConfirmPopups = !hasBlockingPopup;
  if (!zeroAlertOrConfirmPopups) {
    hardFails.push('ALERT_OR_CONFIRM_POPUP_DETECTED');
    details.push('Blocking browser alert()/confirm()/prompt() popups are banned; use inline status feedback.');
  }

  const proofChecklist = auditDelegationProofChecklist(full, {
    emailOnly: Boolean(context.emailOnly),
  });
  if (!proofChecklist.checks.zeroBlockedAiSlotImages) {
    hardFails.push('BLOCKED_AI_SLOT_IMAGE_DETECTED');
    details.push(...proofChecklist.details.filter((d) => /BLOCKED_AI_SLOTS|AI-generated/i.test(d)));
  }
  if (context.emailOnly && !proofChecklist.checks.emailOnlyNoPhoneOrWhatsappLeaks) {
    hardFails.push('EMAIL_ONLY_CONTACT_LEAK_DETECTED');
    details.push(...proofChecklist.details.filter((d) => /email-only|WhatsApp|phone/i.test(d)));
  }

  const pricingCardsContract = validatePricingCardsContract(full, {
    requirePlanToggle: Boolean(context.requirePlanToggle),
  });
  for (const pf of pricingCardsContract.hardFails) {
    hardFails.push(pf);
  }
  if (!pricingCardsContract.passed) {
    details.push(...pricingCardsContract.details);
  }

  const proDesignGuardrails = auditProDesignGuardrails(full, {
    strictProGuardrails: Boolean(context.strictProGuardrails),
  });
  for (const gf of proDesignGuardrails.hardFails) {
    hardFails.push(gf);
  }
  if (!proDesignGuardrails.passed) {
    details.push(...proDesignGuardrails.details);
  }

  return {
    passed: hardFails.length === 0,
    hardFails: [...new Set(hardFails)],
    details,
    checks: {
      singleCanonicalMenu,
      pricedVsFeatureSeparation,
      nonHijackingInlineStepper,
      zeroBannedRoboticCopy,
      uniqueItemDescriptions,
      zeroEmptyMediaFrames,
      mobileHeaderAndScrollOffset,
      zeroAlertOrConfirmPopups,
    },
    proofChecklist,
    pricingCardsContract,
    proDesignGuardrails,
  };
}

/**
 * Step 3 of the AI Delegation Loop — Automated Proof Checklist before output delivery.
 * Verifies:
 *   1. Zero AI-generated images rendered inside BLOCKED_AI_SLOTS (`menu_dish`, `team_portrait`, `client_interior`, `real_product`, `property_photo`).
 *   2. Zero WhatsApp (`wa.me`) or phone (`tel:`, phone input prompts) leaks when `emailOnly: true`.
 *   3. Interactive controls (forms/modals) have wired listeners and zero inline `onclick=` / blocking `alert()`.
 *   4. Responsive mobile media queries and `@media (prefers-reduced-motion: reduce)` fallbacks are present.
 */
export function auditDelegationProofChecklist(
  html: string,
  options: { emailOnly?: boolean } = {},
): DelegationProofChecklistResult {
  const full = String(html || '');
  const visibleMarkup = full
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const styleBlocks = [...full.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1] || '')
    .join('\n');
  const scriptBlocks = [
    ...full.matchAll(
      /<script(?![^>]*application\/ld\+json)(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ]
    .map((m) => m[1] || '')
    .join('\n');

  const hardFails: string[] = [];
  const details: string[] = [];

  // 1. Zero AI-generated images in BLOCKED_AI_SLOTS
  const blockedPattern = BLOCKED_AI_SLOTS.join('|');
  const blockedSlotTagRe = new RegExp(
    `<[^>]+\\bdata-(?:media|ai)-slot\\s*=\\s*["'](${blockedPattern})["'][^>]*>`,
    'gi',
  );
  let zeroBlockedAiSlotImages = true;
  let slotMatch: RegExpExecArray | null;
  while ((slotMatch = blockedSlotTagRe.exec(visibleMarkup)) !== null) {
    const tag = slotMatch[0];
    const slotName = slotMatch[1];
    const isAiGeneratedTag =
      /\bdata-ai-generated\s*=\s*["']true["']/i.test(tag) ||
      /\bdata-media-source\s*=\s*["'](?:cloudflare_flux|flux_1_schnell|ai_generated)["']/i.test(tag) ||
      /flux-1-schnell|cloudflare_flux/i.test(tag);
    if (isAiGeneratedTag) {
      zeroBlockedAiSlotImages = false;
      details.push(
        `AI-generated image detected in blocked real-world slot "${slotName}" (BLOCKED_AI_SLOTS violation).`,
      );
      break;
    }
  }
  if (!zeroBlockedAiSlotImages) {
    hardFails.push('BLOCKED_AI_SLOT_IMAGE_DETECTED');
  }

  // 2. Zero WhatsApp / phone leaks on email-only agency pages
  let emailOnlyNoPhoneOrWhatsappLeaks = true;
  if (options.emailOnly) {
    const hasWaLeak = /wa\.me\/|api\.whatsapp\.com|whatsapp\.com\/send/i.test(full);
    const hasTelLeak = /\bhref\s*=\s*["']tel:|<input\b[^>]*type\s*=\s*["']tel["']/i.test(visibleMarkup);
    if (hasWaLeak || hasTelLeak) {
      emailOnlyNoPhoneOrWhatsappLeaks = false;
      hardFails.push('EMAIL_ONLY_CONTACT_LEAK_DETECTED');
      details.push(
        'Email-only page leaked WhatsApp (wa.me) or phone (tel:) contact controls.',
      );
    }
  }

  // 3. Interactive controls wired (no inline onclick/alert, and any form id is referenced by script)
  let interactiveControlsWired = true;
  const hasInlineOnclick = /\bonclick\s*=/i.test(visibleMarkup);
  const hasBlockingAlert = /\b(?:window\.)?(?:alert|confirm|prompt)\s*\(/i.test(scriptBlocks);
  if (hasInlineOnclick || hasBlockingAlert) {
    interactiveControlsWired = false;
    details.push('Inline onclick handlers or blocking alert()/confirm() calls violate wired control safety.');
  }
  const formIds = [...visibleMarkup.matchAll(/<form\b[^>]*\bid\s*=\s*["']([a-zA-Z0-9_-]+)["']/gi)].map(
    (m) => m[1],
  );
  for (const formId of formIds) {
    if (!scriptBlocks.includes(formId)) {
      interactiveControlsWired = false;
      details.push(`Interactive form "#${formId}" has no matching client-side handler in <script>.`);
      break;
    }
  }
  if (!interactiveControlsWired) {
    hardFails.push('UNWIRED_INTERACTIVE_CONTROL_DETECTED');
  }

  // 4. Responsive + prefers-reduced-motion fallbacks
  const hasReducedMotion = /prefers-reduced-motion/i.test(styleBlocks) || /prefers-reduced-motion/i.test(scriptBlocks);
  const hasResponsiveMedia =
    /@media\s*\([^)]*(?:max-width|min-width)/i.test(styleBlocks) ||
    /\b(?:sm:|md:|lg:)/i.test(visibleMarkup);
  const responsiveAndReducedMotionFallbacks = hasReducedMotion && hasResponsiveMedia;
  if (!responsiveAndReducedMotionFallbacks) {
    hardFails.push('MISSING_RESPONSIVE_OR_REDUCED_MOTION_FALLBACK');
    details.push(
      'Output must include both responsive mobile @media rules and @media (prefers-reduced-motion: reduce) fallbacks.',
    );
  }

  return {
    passed: hardFails.length === 0,
    hardFails,
    details,
    checks: {
      zeroBlockedAiSlotImages,
      emailOnlyNoPhoneOrWhatsappLeaks,
      interactiveControlsWired,
      responsiveAndReducedMotionFallbacks,
    },
  };
}

const VANITY_TIER_HEADING_RE =
  /\b(gold|platinum|diamond|silver|bronze)\b(?:\s*(?:plan|tier|pack(?:age)?|membership|edition|bundle))?/i;

const VAGUE_CONTACT_FOR_PRICING_RE =
  /\b(?:contact\s+us\s+for\s+pricing|call\s+for\s+pricing|request\s+a\s+custom\s+quote|pricing\s+on\s+request\s+only|get\s+in\s+touch\s+for\s+rates)\b/i;

const EXPLICIT_PRICE_TOKEN_RE = /(?:₹|&#8377;|Rs\.?|\$|€|£)\s*\d[\d,]*/i;

/**
 * Conversion-Grade Pricing Card Contract validator (`validatePricingCardsContract`).
 * Accepts either rendered HTML or a structured `PricingCardsContractInput` object:
 *   1. Rejects vague "Contact us for pricing" blocks that omit any explicit price or starting range.
 *   2. Flags generic vanity tier names (Gold, Platinum, Diamond, Silver, Bronze) — enforces use-case naming.
 *   3. Caps comparison rows at <= 10 high-signal differentiators (recommended 6–10; flags bloated 11+/20+ tables).
 *   4. Verifies clear plan toggle support (One-Time vs Care / Managed vs Self-Hosted / Monthly vs Annual) when applicable.
 */
export function validatePricingCardsContract(
  input: string | PricingCardsContractInput,
  options: { requirePlanToggle?: boolean } = {},
): PricingCardsContractResult {
  const hardFails: string[] = [];
  const warnings: string[] = [];
  const details: string[] = [];
  const flaggedVanityTiers: string[] = [];

  let hasExplicitStartingPrice = true;
  let usesUseCaseTierNames = true;
  let comparisonRowCount = 0;
  let hasPlanToggleSupport = false;

  if (typeof input === 'string') {
    const full = String(input || '');
    const visible = full
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

    // Locate pricing section(s) cleanly without truncating at inner </div> tags
    const pricingSectionBlocks = [
      ...visible.matchAll(
        /<section\b[^>]*(?:id|class|data-micro-component)\s*=\s*["'][^"']*(?:pricing|rate-?card|TierPricingCards|plans?)[^"']*["'][^>]*>[\s\S]*?<\/section>/gi,
      ),
    ].map((m) => m[0]);
    const pricingSurface = pricingSectionBlocks.length > 0 ? pricingSectionBlocks.join('\n') : visible;

    // 1. Reject vague "Contact us for pricing" when no explicit starting price appears alongside it
    if (VAGUE_CONTACT_FOR_PRICING_RE.test(pricingSurface) && !EXPLICIT_PRICE_TOKEN_RE.test(pricingSurface)) {
      hasExplicitStartingPrice = false;
      hardFails.push('VAGUE_CONTACT_US_WITHOUT_PRICE');
      details.push(
        'Pricing section contains vague "Contact us for pricing" copy without any visible starting price or range.',
      );
    }

    // 2. Flag vanity tier names (Gold / Platinum / Diamond) inside pricing tier cards or headings
    const tierHeadingMatches = [
      ...pricingSurface.matchAll(
        /<(?:h[2-5]|th|div|span)\b[^>]*(?:class\s*=\s*["'][^"']*(?:tier|plan|pricing|pkg|package)[^"']*["'])?[^>]*>([^<]{2,60})<\/(?:h[2-5]|th|div|span)>/gi,
      ),
    ];
    for (const m of tierHeadingMatches) {
      const fullTag = m[0];
      const text = String(m[1] || '').trim();
      const isPricingContext =
        pricingSectionBlocks.length > 0 ||
        /\b(?:tier|plan|pricing|pkg|package)\b/i.test(fullTag) ||
        /\b(?:gold|platinum|diamond|silver|bronze)\s+(?:plan|tier|pack(?:age)?|membership)\b/i.test(text);
      if (isPricingContext && VANITY_TIER_HEADING_RE.test(text)) {
        const cleaned = text.replace(/\s+/g, ' ').trim();
        // Avoid false positives on real jewellery products like "22K Gold Necklace" unless explicitly a plan/tier
        const isJewelleryItem = /\b(?:necklace|bangle|ring|earring|chain|bridal|karat|22k|24k|18k)\b/i.test(cleaned);
        if (!isJewelleryItem) {
          usesUseCaseTierNames = false;
          if (!flaggedVanityTiers.includes(cleaned)) {
            flaggedVanityTiers.push(cleaned);
          }
        }
      }
    }
    if (!usesUseCaseTierNames) {
      hardFails.push('VANITY_PRICING_TIER_NAME_DETECTED');
      details.push(
        `Generic vanity pricing tier name(s) detected (${flaggedVanityTiers.join(', ')}); use clear use-case tier names instead.`,
      );
    }

    // 3. Cap comparison table rows at 6–10 high-signal differentiators (hard-fail > 10)
    const comparisonTableMatches = [
      ...visible.matchAll(
        /<table\b[^>]*(?:class|id)\s*=\s*["'][^"']*(?:pricing|compare|comparison|plan|feature)[^"']*["'][^>]*>([\s\S]*?)<\/table>/gi,
      ),
    ];
    for (const tm of comparisonTableMatches) {
      const bodyMatch = tm[1].match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i);
      const rowSurface = bodyMatch ? bodyMatch[1] : tm[1];
      const rowCount = (rowSurface.match(/<tr\b/gi) || []).length;
      if (rowCount > comparisonRowCount) {
        comparisonRowCount = rowCount;
      }
    }
    if (comparisonRowCount === 0) {
      const dataCompareRows = (visible.match(/\bdata-comparison-row\b/gi) || []).length;
      comparisonRowCount = dataCompareRows;
    }

    // 4. Plan toggle support (Managed Live vs Self-Hosted / One-Time vs Care / Monthly vs Annual)
    hasPlanToggleSupport =
      /data-billing-toggle|data-delivery-toggle|data-plan-toggle|role\s*=\s*["']switch["']|role\s*=\s*["']tablist["']/i.test(
        pricingSurface,
      ) ||
      (/(?:one[- ]?time|self[- ]?hosted|html\s+file|monthly)/i.test(pricingSurface) &&
        /(?:managed\s+live|monthly\s+care|annual|yearly)/i.test(pricingSurface));
  } else {
    const tiers = Array.isArray(input.tiers) ? input.tiers : [];
    const hasAnyPrice = tiers.some((t) => EXPLICIT_PRICE_TOKEN_RE.test(String(t.priceText || '')));
    const hasContactUsWithoutPrice =
      Boolean(input.contactUsWithoutPrice) ||
      tiers.some((t) => {
        const pt = String(t.priceText || '').trim();
        return VAGUE_CONTACT_FOR_PRICING_RE.test(pt) && !EXPLICIT_PRICE_TOKEN_RE.test(pt);
      }) ||
      (tiers.length > 0 && !hasAnyPrice);

    if (hasContactUsWithoutPrice) {
      hasExplicitStartingPrice = false;
      hardFails.push('VAGUE_CONTACT_US_WITHOUT_PRICE');
      details.push(
        'Pricing cards omit explicit prices or rely on vague "Contact us for pricing" copy without a starting range.',
      );
    }

    for (const tier of tiers) {
      const name = String(tier.name || '').trim();
      if (name && VANITY_TIER_HEADING_RE.test(name)) {
        usesUseCaseTierNames = false;
        flaggedVanityTiers.push(name);
      }
    }
    if (!usesUseCaseTierNames) {
      hardFails.push('VANITY_PRICING_TIER_NAME_DETECTED');
      details.push(
        `Generic vanity pricing tier name(s) detected (${flaggedVanityTiers.join(', ')}); use clear use-case tier names instead.`,
      );
    }

    comparisonRowCount = Array.isArray(input.comparisonRows)
      ? input.comparisonRows.length
      : typeof input.comparisonRows === 'number'
        ? input.comparisonRows
        : 0;

    hasPlanToggleSupport = Boolean(input.hasPlanToggle);
  }

  const comparisonRowsWithinLimit = comparisonRowCount <= PRICING_COMPARISON_ROW_LIMITS.maxAllowed;
  if (!comparisonRowsWithinLimit) {
    hardFails.push('EXCESSIVE_PRICING_COMPARISON_ROWS');
    details.push(
      `Pricing comparison table has ${comparisonRowCount} rows (max ${PRICING_COMPARISON_ROW_LIMITS.maxAllowed} high-signal differentiators allowed; avoid 20+ row bloat).`,
    );
  } else if (comparisonRowCount > 0 && comparisonRowCount < PRICING_COMPARISON_ROW_LIMITS.minRecommended) {
    warnings.push(
      `Pricing comparison has ${comparisonRowCount} rows; aim for ${PRICING_COMPARISON_ROW_LIMITS.minRecommended}–${PRICING_COMPARISON_ROW_LIMITS.maxAllowed} high-signal differentiators.`,
    );
  }

  const requireToggle =
    Boolean(options.requirePlanToggle) ||
    (typeof input !== 'string' && Boolean(input.requirePlanToggle));
  if (requireToggle && !hasPlanToggleSupport) {
    hardFails.push('MISSING_PLAN_TOGGLE_SUPPORT');
    details.push(
      'Pricing block requires a clear plan toggle (e.g., One-Time vs Managed Care or Monthly vs Annual).',
    );
  }

  return {
    passed: hardFails.length === 0,
    hardFails: [...new Set(hardFails)],
    warnings,
    details,
    flaggedVanityTiers,
    comparisonRowCount,
    checks: {
      hasExplicitStartingPrice,
      usesUseCaseTierNames,
      comparisonRowsWithinLimit,
      hasPlanToggleSupport,
    },
  };
}

/**
 * Automated QA verifier for the 8 Pro Design Guardrails:
 *   - Component consistency limits (max 1 primary button style, 1 secondary button style, 1–2 card styles)
 *   - Locked semantic type scale (`--type-h1`..`--type-link` / clamp hierarchy, zero excessive ad-hoc font sizes)
 *   - Mobile No-Hover Rule (hover-revealed media must stay visible on touchscreens / mobile viewports)
 *   - Unified photo color-grading tokens on real client photography
 *   - Scannable copy structure (no giant unbroken wall-of-text paragraphs)
 */
export function auditProDesignGuardrails(
  html: string,
  options: { strictProGuardrails?: boolean } = {},
): ProDesignGuardrailsAuditResult {
  const full = String(html || '');
  const styleBlocks = [...full.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1] || '')
    .join('\n');
  const visibleMarkup = full
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');

  const hardFails: string[] = [];
  const warnings: string[] = [];
  const details: string[] = [];

  // 1. Strict Component Consistency (max 1 Primary Button style, 1 Secondary Button style, 1–2 Card styles)
  const primaryBtnVariants = new Set<string>();
  const secondaryBtnVariants = new Set<string>();
  const cardStyleVariants = new Set<string>();

  for (const m of visibleMarkup.matchAll(/\bdata-btn-variant\s*=\s*["'](primary-[a-z0-9_-]+)["']/gi)) {
    primaryBtnVariants.add(m[1].toLowerCase());
  }
  for (const m of visibleMarkup.matchAll(/\bclass\s*=\s*["'][^"']*\b(btn-primary-[a-z0-9_-]+)\b/gi)) {
    primaryBtnVariants.add(m[1].toLowerCase());
  }
  for (const m of visibleMarkup.matchAll(/\bdata-btn-variant\s*=\s*["'](secondary-[a-z0-9_-]+)["']/gi)) {
    secondaryBtnVariants.add(m[1].toLowerCase());
  }
  for (const m of visibleMarkup.matchAll(/\bclass\s*=\s*["'][^"']*\b(btn-secondary-[a-z0-9_-]+)\b/gi)) {
    secondaryBtnVariants.add(m[1].toLowerCase());
  }
  for (const m of visibleMarkup.matchAll(/\bdata-card-style\s*=\s*["']([a-z0-9_-]+)["']/gi)) {
    cardStyleVariants.add(m[1].toLowerCase());
  }
  for (const m of visibleMarkup.matchAll(/\bclass\s*=\s*["'][^"']*\b(card-style-[a-z0-9_-]+|card-variant-[a-z0-9_-]+)\b/gi)) {
    cardStyleVariants.add(m[1].toLowerCase());
  }

  const primaryButtonStyles = Math.max(primaryBtnVariants.size, /\bsig-btn-primary\b|\bbtn-primary\b/i.test(visibleMarkup) ? 1 : 0);
  const secondaryButtonStyles = Math.max(secondaryBtnVariants.size, /\bsig-btn-ghost\b|\bbtn-secondary\b/i.test(visibleMarkup) ? 1 : 0);
  const cardStyles = cardStyleVariants.size;

  const componentStyleLimitsRespected =
    primaryButtonStyles <= COMPONENT_CONSISTENCY_LIMITS.maxPrimaryButtonStyles &&
    secondaryButtonStyles <= COMPONENT_CONSISTENCY_LIMITS.maxSecondaryButtonStyles &&
    cardStyles <= COMPONENT_CONSISTENCY_LIMITS.maxCardStyles;

  if (!componentStyleLimitsRespected) {
    hardFails.push('EXCESSIVE_COMPONENT_STYLE_VARIANTS');
    details.push(
      `Component consistency limit exceeded (primaryButtons=${primaryButtonStyles}/${COMPONENT_CONSISTENCY_LIMITS.maxPrimaryButtonStyles}, secondaryButtons=${secondaryButtonStyles}/${COMPONENT_CONSISTENCY_LIMITS.maxSecondaryButtonStyles}, cardStyles=${cardStyles}/${COMPONENT_CONSISTENCY_LIMITS.maxCardStyles}).`,
    );
  }

  // 2. Locked Type Scale (semantic --type-* tokens or disciplined clamp() + low ad-hoc inline font-size count)
  const adHocInlineFontSizes = (
    visibleMarkup.match(/style\s*=\s*["'][^"']*font-size\s*:\s*\d+(?:\.\d+)?(?:px|rem|em)/gi) || []
  ).length;
  const hasLockedScaleVars =
    /--type-h1\b/i.test(styleBlocks) &&
    /--type-h2\b/i.test(styleBlocks) &&
    /--type-body1\b/i.test(styleBlocks) &&
    /--type-button\b/i.test(styleBlocks);
  const lockedTypeScalePresent =
    (hasLockedScaleVars || /clamp\(\s*[\d.]+(?:rem|px)\s*,/i.test(styleBlocks)) &&
    adHocInlineFontSizes <= 4;

  if (!lockedTypeScalePresent) {
    const msg =
      adHocInlineFontSizes > 4
        ? `Detected ${adHocInlineFontSizes} ad-hoc inline font-size overrides; use the locked semantic type scale (H1–H4, Body1, Body2, Button, Link).`
        : 'Locked semantic type scale tokens (--type-h1..--type-link) are missing.';
    if (options.strictProGuardrails) {
      hardFails.push('LOCKED_TYPE_SCALE_VIOLATION');
      details.push(msg);
    } else {
      warnings.push(msg);
    }
  }

  // 3. Mobile No-Hover Rule (any desktop hover-revealed media MUST have a mobile/no-hover visibility override)
  const hasHoverHiddenMedia =
    /(?:data-hover-reveal|hover-reveal-media|card-hover-media|hover-media-overlay)[^{}]*\{[^{}]*(?:opacity\s*:\s*0|visibility\s*:\s*hidden|display\s*:\s*none)/i.test(
      styleBlocks,
    );
  const hasMobileHoverOverride =
    /@media\s*[^{]*(?:hover\s*:\s*none|pointer\s*:\s*coarse|max-width\s*:\s*(?:76[0-8]|640|480)px)[^{]*\{[\s\S]*?(?:hover-reveal|card-hover-media|hover-media-overlay)[\s\S]*?opacity\s*:\s*1/i.test(
      styleBlocks,
    );
  const mobileHoverMediaVisible = !hasHoverHiddenMedia || hasMobileHoverOverride;
  if (!mobileHoverMediaVisible) {
    hardFails.push('HOVER_ONLY_HIDDEN_MOBILE_MEDIA');
    details.push(
      'Hover-revealed media is hidden by default without an @media (hover: none) / mobile visibility override.',
    );
  }

  // 4. Unified Photo Color-Grading Tokens
  const hasRealClientPhotos =
    /<img\b[^>]*>/i.test(visibleMarkup) || /craft-client-media|craft-graded-photo|corpos-graded-photo/i.test(visibleMarkup);
  const hasPhotoGradingTokens =
    /--(?:craft|corpos)-photo-filter\b/i.test(styleBlocks) ||
    /\.(?:craft|corpos)-graded-photo\b[^{}]*\{[^{}]*filter\s*:/i.test(styleBlocks);
  const unifiedPhotoColorGradingPresent = !hasRealClientPhotos || hasPhotoGradingTokens;
  if (!unifiedPhotoColorGradingPresent) {
    const msg =
      'Real client photos should share a unified CSS color-grading filter preset (--craft-photo-filter / .craft-graded-photo).';
    if (options.strictProGuardrails) {
      hardFails.push('MISSING_UNIFIED_PHOTO_COLOR_GRADING');
      details.push(msg);
    } else {
      warnings.push(msg);
    }
  }

  // 5. Scannable Copy Structure (flag massive wall-of-text paragraphs > 520 visible characters)
  let scannableCopyStructure = true;
  for (const pm of visibleMarkup.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)) {
    const plain = String(pm[1] || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (plain.length > 520) {
      scannableCopyStructure = false;
      const msg = `Unscannable wall-of-text paragraph (${plain.length} chars) detected; split into concise paragraphs with clear subheadings.`;
      if (options.strictProGuardrails) {
        hardFails.push('UNSCANNABLE_WALL_OF_TEXT');
        details.push(msg);
      } else {
        warnings.push(msg);
      }
      break;
    }
  }

  return {
    passed: hardFails.length === 0,
    hardFails: [...new Set(hardFails)],
    warnings,
    details,
    counts: {
      primaryButtonStyles,
      secondaryButtonStyles,
      cardStyles,
      adHocInlineFontSizes,
    },
    checks: {
      componentStyleLimitsRespected,
      lockedTypeScalePresent,
      mobileHoverMediaVisible,
      unifiedPhotoColorGradingPresent,
      scannableCopyStructure,
    },
  };
}

// === CORPOS_ZOYA_INDIA_MICRO_APP_QA ===
export type IndiaMicroAppQaType =
  | 'wedding_microsite'
  | 'digital_catalogue'
  | 'plot_availability_map'
  | 'catering_menu_builder';

export interface IndiaMicroAppQaResult {
  passed: boolean;
  appType: IndiaMicroAppQaType;
  hardFails: string[];
  warnings: string[];
}

export function auditIndiaMicroAppQuality(
  html: string,
  appType: IndiaMicroAppQaType,
): IndiaMicroAppQaResult {
  const raw = String(html || '');
  const hardFails: string[] = [];
  const warnings: string[] = [];

  if (!/prefers-reduced-motion/i.test(raw)) {
    warnings.push('MISSING_PREFERS_REDUCED_MOTION');
  }
  if (!/min-heights*:s*4[4-9]px|min-heights*:s*[5-9]dpx|paddings*:s*1[2-9]px/i.test(raw)) {
    warnings.push('CHECK_44PX_MOBILE_TAP_TARGETS');
  }

  if (appType === 'wedding_microsite') {
    if (!/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(raw)) {
      hardFails.push('WEDDING_MISSING_NOINDEX_META');
    }
    if (/panchamsupanekar0001@gmail\.com/i.test(raw)) {
      hardFails.push('PRIVATE_FOUNDER_EMAIL_LEAKED');
    }
  }

  if (appType === 'digital_catalogue' || appType === 'plot_availability_map' || appType === 'catering_menu_builder') {
    if (!/tabular-nums/i.test(raw)) {
      warnings.push('MISSING_TABULAR_NUMS_FOR_INR_FIGURES');
    }
  }

  if (appType === 'digital_catalogue' && !/wa\.me|whatsapp/i.test(raw)) {
    hardFails.push('CATALOGUE_MISSING_WHATSAPP_CHECKOUT');
  }

  if ((appType === 'plot_availability_map' || appType === 'catering_menu_builder') && !/<input[^>]+type=["']range["']|addEventListener/i.test(raw)) {
    hardFails.push('INTERACTIVE_ESTIMATOR_JS_MISSING');
  }

  return {
    passed: hardFails.length === 0,
    appType,
    hardFails,
    warnings,
  };
}
