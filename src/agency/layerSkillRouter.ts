import { buildDynamicLayerSkillPack } from './genomeFusionBrain.ts';
import { buildMultiFusionGenomePrompt } from './genomeFusionBrain.ts';
/**
 * CorpOS Multi-Layer Skill Router, Unique Design Synthesizer & Zoya Viewer/Buyer Brain
 * (`src/agency/layerSkillRouter.ts`)
 *
 * Pure Node.js ESM built-ins (`node:fs`, `node:path`, `node:crypto`), ZERO external npm dependencies.
 * - Maps exact repo skills (`skills/`) to each pipeline layer (1, 2, 4, 5) with strict char budgets.
 * - Synthesizes a 100% unique, non-Franken-UI Design Recipe per client (1 cohesive Base Design System
 *   for Color + Typography combined with unique Layout, Interactive Surface, and Motion Cadence).
 * - Supplies Zoya & `gemini-4-hydrogen` with a domain-specific Viewer & Indian Buyer Empathy Brain.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export type StudioServiceCategory =
  | 'wedding'
  | 'catalog'
  | 'builder_plot'
  | 'catering'
  | 'business_website';

export type StudioLayerNumber = 1 | 2 | 4 | 5;

export interface UniqueDesignRecipe {
  recipeId: string;
  serviceCategory: StudioServiceCategory;
  baseDesignSystem: string;
  baseDesignExcerpt: string;
  layoutStructure: string;
  interactivePattern: string;
  motionProfile: string;
  promptBlock: string;
}

export interface ZoyaBuyerEmpathyRubric {
  serviceCategory: StudioServiceCategory;
  viewerPersona: string;
  first3SecondsCheck: string;
  buyerDecisionChecklist: readonly string[];
  visualRejectionTriggers: readonly string[];
  promptBlock: string;
}

export interface LayerSkillBundle {
  layer: StudioLayerNumber;
  serviceCategory: StudioServiceCategory;
  loadedSkills: string[];
  recipe: UniqueDesignRecipe;
  buyerRubric: ZoyaBuyerEmpathyRubric;
  promptDirective: string;
}

export interface LoadLayerSkillBundleOptions {
  layer: StudioLayerNumber;
  company: string;
  niche: string;
  city?: string;
  workspaceRoot?: string;
  avoidRecipeIds?: string[];
  avoidDesignSystems?: string[];
  maxCharsPerSkill?: number;
}

const BASE_SYSTEMS_BY_CATEGORY: Record<StudioServiceCategory, readonly string[]> = Object.freeze({
  wedding: ['editorial', 'refined', 'vintage', 'terracotta', 'storytelling', 'artistic'],
  catalog: ['minimal', 'editorial', 'sleek', 'modern', 'refined', 'spacious'],
  builder_plot: ['architectural', 'minimal', 'contemporary', 'enterprise', 'sleek', 'dramatic'],
  catering: ['terracotta', 'cafe', 'editorial', 'storytelling', 'refined', 'vibrant'],
  business_website: ['modern', 'clean', 'professional', 'minimal', 'contemporary', 'bento'],
});

const LAYOUT_STRUCTURES: readonly string[] = Object.freeze([
  'asymmetric-editorial-split (40/60 hero split, generous negative space, crisp 1px hairlines)',
  'gallery-monolith-rail (full-bleed typographic hero, horizontal snap showcase rail, rhythmic contrast bands)',
  'bento-command-grid (modular bento proof grid, sticky summary drawer, high-clarity numerical specs)',
  'chaptered-scroll-story (numbered editorial chapters 01/02/03, alternating light/tinted bands, sticky mobile CTA)',
  'architectural-blueprint-deck (precision hairline grid, tabular-nums specs, tabbed interactive studio stage)',
]);

const INTERACTIVE_PATTERNS: readonly string[] = Object.freeze([
  'tactile-drawer-and-live-pill-summary (instant bottom summary bar + zero-reload drawer breakdown)',
  'segmented-filter-and-card-spotlight (category filter tabs + subtle hairline focus highlight on active cards)',
  'live-slider-and-tabular-receipt (smooth range controls with tabular-nums live calculation receipt)',
  'expandable-spec-sheet-and-whatsapp-handoff (clean detail accordion + pre-filled WhatsApp summary handoff)',
]);

const MOTION_PROFILES: readonly string[] = Object.freeze([
  'calm-editorial-glide (subtle GPU-only opacity/translateY reveals, zero bounce, luxury pacing)',
  'crisp-architectural-snap (fast 220ms cubic-bezier transitions on tabs/cards, restrained scroll reveals)',
  'warm-ceremonial-fade (soft staggered section fades, gentle hairline draw-in, prefers-reduced-motion safe)',
]);

export function classifyStudioServiceCategory(niche: string): StudioServiceCategory {
  const n = String(niche || '').toLowerCase();
  if (/(wedding|vivah|shaadi|invite|invitation|microsite|engagement|sangeet)/i.test(n)) {
    return 'wedding';
  }
  if (/(catalog|catalogue|saree|silk|jewel|boutique|shop|store|emporium|garment|furniture)/i.test(n)) {
    return 'catalog';
  }
  if (/(cater|thali|buffet|menu[-_\s]?builder|banquet|halwai|feast)/i.test(n)) {
    return 'catering';
  }
  if (/(plot|builder|villa|flat|rera|real[-_\s]?estate|property|township|developer|emi)/i.test(n)) {
    return 'builder_plot';
  }
  return 'business_website';
}

function readCompactSkill(absPath: string, maxChars: number): string {
  try {
    if (!fs.existsSync(absPath)) return '';
    const raw = fs.readFileSync(absPath, 'utf8');
    // Strip YAML frontmatter and excessive blank lines for token efficiency
    const cleaned = raw
      .replace(/^---[\s\S]*?---\s*/m, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (cleaned.length <= maxChars) return cleaned;
    return `${cleaned.slice(0, maxChars).trim()}\n...[truncated for layer token budget]`;
  } catch {
    return '';
  }
}

function stableHashIndex(seed: string, length: number): number {
  if (length <= 1) return 0;
  const hex = crypto.createHash('sha256').update(seed).digest('hex').slice(0, 8);
  return parseInt(hex, 16) % length;
}

const _genomeNicheMap: Record<string, string> = {
  wedding: 'niche-wedding',
  catalog: 'niche-digital-catalogue',
  builder_plot: 'niche-plot-map',
  catering: 'niche-catering',
  hotel: 'niche-hotel',
  clinic: 'niche-clinic',
  salon_gym: 'niche-salon-gym',
  coaching: 'niche-coaching',
  midc: 'niche-midc',
  real_estate: 'niche-real-estate',
};

export function synthesizeUniqueDesignRecipe(options: {
  company: string;
  niche: string;
  city?: string;
  workspaceRoot?: string;
  avoidRecipeIds?: string[];
  avoidDesignSystems?: string[];
  maxDesignChars?: number;
}): UniqueDesignRecipe {
  const root = options.workspaceRoot || process.cwd();
  const serviceCategory = classifyStudioServiceCategory(options.niche);
  const avoidSystems = new Set((options.avoidDesignSystems || []).map((s) => s.toLowerCase()));
  const avoidRecipes = new Set(options.avoidRecipeIds || []);

  const dsRoot = path.join(root, 'skills/stitch-pack/design-systems-67/awesome-design-skills-main/skills');
  const preferred = BASE_SYSTEMS_BY_CATEGORY[serviceCategory].filter((name) =>
    fs.existsSync(path.join(dsRoot, name, 'DESIGN.md')),
  );
  const pool = preferred.length > 0 ? preferred : ['editorial', 'minimal', 'modern', 'refined'];
  const filteredPool = pool.filter((s) => !avoidSystems.has(s.toLowerCase()));
  const finalPool = filteredPool.length > 0 ? filteredPool : pool;

  const baseSeed = `${options.company || 'client'}|${options.niche || 'business'}|${options.city || 'india'}`;
  let salt = 0;
  let baseDesignSystem = finalPool[0];
  let layoutStructure = LAYOUT_STRUCTURES[0];
  let interactivePattern = INTERACTIVE_PATTERNS[0];
  let motionProfile = MOTION_PROFILES[0];
  let recipeId = '';

  // Try up to 8 deterministic salts to avoid colliding with avoidRecipeIds
  for (let attempt = 0; attempt < 8; attempt += 1) {
    salt = attempt;
    const s = salt === 0 ? baseSeed : `${baseSeed}#${salt}`;
    baseDesignSystem = finalPool[stableHashIndex(`${s}:ds`, finalPool.length)];
    layoutStructure = LAYOUT_STRUCTURES[stableHashIndex(`${s}:layout`, LAYOUT_STRUCTURES.length)];
    interactivePattern = INTERACTIVE_PATTERNS[stableHashIndex(`${s}:ui`, INTERACTIVE_PATTERNS.length)];
    motionProfile = MOTION_PROFILES[stableHashIndex(`${s}:motion`, MOTION_PROFILES.length)];
    recipeId = `rcp_${crypto
      .createHash('sha256')
      .update(`${baseDesignSystem}|${layoutStructure}|${interactivePattern}|${motionProfile}`)
      .digest('hex')
      .slice(0, 10)}`;
    if (!avoidRecipes.has(recipeId)) break;
  }

  const designMdPath = path.join(dsRoot, baseDesignSystem, 'DESIGN.md');
  const baseDesignExcerpt = readCompactSkill(designMdPath, options.maxDesignChars ?? 1600);

  let promptBlock = [
    `=== UNIQUE CLIENT DESIGN RECIPE (${recipeId}) — COHESIVE CRAFT & MOTION ===`,
    `- Service Category: ${serviceCategory}`,
    `- Brand Typography & Identity Anchor: "${baseDesignSystem}" (keep typography pairing & brand accent cohesive; for Standard Tier use 1 unified surface palette, and for Flagship/Showcase Tier smoothly shift chapter surface palettes & atmospheric mood across scroll chapters as specified in the Tier Rules)`,
    `- Unique Layout Architecture: ${layoutStructure}`,
    `- Unique Interactive Surface Pattern: ${interactivePattern}`,
    `- Motion Profile (GPU-smooth CSS, GSAP ScrollTrigger, & subtle Canvas atmospheric motion; never break native mobile scrolling): ${motionProfile}`,
    `- STRICT UNIQUENESS RULE: Do NOT clone a generic template or repeat identical flat card stacks; honor the exact layout architecture and interactive pattern above with clear visual focal points.`,
    baseDesignExcerpt ? `\n--- Base Design System Tokens (${baseDesignSystem}) ---\n${baseDesignExcerpt}` : '',
  ]
    .filter(Boolean)
    .join('\n');
  const _nicheKey = String(options.niche || '').toLowerCase();
  const _gVault = _nicheKey.includes('hotel') ? 'niche-hotel'
    : _nicheKey.includes('clinic') ? 'niche-clinic'
    : _nicheKey.includes('salon') || _nicheKey.includes('gym') ? 'niche-salon-gym'
    : _nicheKey.includes('coach') ? 'niche-coaching'
    : _nicheKey.includes('midc') ? 'niche-midc'
    : _nicheKey.includes('estate') ? 'niche-real-estate'
    : (_genomeNicheMap[serviceCategory] || 'layouts-architecture');
  const _genomeDna = buildMultiFusionGenomePrompt(root, _gVault, `${options.company || 'client'}:${options.niche || 'web'}`, 1800);
  if (_genomeDna.selectedFiles.length) {
  }
  const _gsapCore = readCompactSkill(path.join(root, 'skills/gsap-core/SKILL.md'), 700);
  const _gsapScroll = readCompactSkill(path.join(root, 'skills/gsap-scrolltrigger/SKILL.md'), 700);
  const _extraBrain = [_genomeDna.promptContext, _gsapCore ? '## GSAP CORE SKILL\n' + _gsapCore : '', _gsapScroll ? '## GSAP SCROLLTRIGGER SKILL\n' + _gsapScroll : ''].filter(Boolean).join('\n\n');
  if (_extraBrain) {
    promptBlock = promptBlock + '\n\n' + _extraBrain;
  }

  return {
    recipeId,
    serviceCategory,
    baseDesignSystem,
    baseDesignExcerpt,
    layoutStructure,
    interactivePattern,
    motionProfile,
    promptBlock,
  };
}

export function getZoyaBuyerEmpathyRubric(nicheOrCategory: string): ZoyaBuyerEmpathyRubric {
  const serviceCategory = (['wedding', 'catalog', 'builder_plot', 'catering', 'business_website'].includes(
    nicheOrCategory,
  )
    ? nicheOrCategory
    : classifyStudioServiceCategory(nicheOrCategory)) as StudioServiceCategory;

  const rubrics: Record<StudioServiceCategory, Omit<ZoyaBuyerEmpathyRubric, 'serviceCategory' | 'promptBlock'>> = {
    wedding: {
      viewerPersona: 'Indian Wedding Guest opening the invite link on WhatsApp mobile (390px viewport)',
      first3SecondsCheck:
        'Couple names, wedding date/muhurat, venue city, and a warm royal atmosphere must be unmistakable within 3 seconds above the fold.',
      buyerDecisionChecklist: [
        'Are all ceremonies (Haldi, Mehendi, Sangeet, Muhurat/Reception) scannable with exact date, time, and dress/venue cues?',
        'Is Google Maps / venue directions effortless to tap on a phone?',
        'Does the RSVP form/WhatsApp confirmation work in 2 taps without asking for unnecessary fields?',
        'Does typography feel celebratory and refined (not corporate SaaS or cheap neon)?',
        'Are countdown/gallery/music controls completely unobtrusive and mobile-friendly?',
      ],
      visualRejectionTriggers: [
        'Generic corporate blue buttons or SaaS pricing cards on a wedding invite',
        'Text overlapping decorative borders on 390px mobile screens',
        'Broken RSVP button or dead anchor link',
      ],
    },
    catalog: {
      viewerPersona: 'Indian Retail/Boutique Shopper browsing products on mobile before messaging on WhatsApp',
      first3SecondsCheck:
        'Store brand, hero collection, visible INR prices, and category filters must appear immediately without clutter.',
      buyerDecisionChecklist: [
        'Can a shopper filter categories and add/adjust quantities in 1 tap?',
        'Does the live cart summary / sticky bottom bar accurately update total items and INR amount?',
        'Does the WhatsApp Checkout button generate a clean, itemized order message?',
        'Are product cards aligned cleanly with tabular-nums pricing and zero broken placeholders?',
        'Is trust established (location, store heritage, authentic product specs)?',
      ],
      visualRejectionTriggers: [
        'Cart total stuck at ₹0 or NaN when clicking Add',
        'Cramped 3-column product cards squished on mobile phones',
        'Missing WhatsApp order summary or unclickable checkout CTA',
      ],
    },
    builder_plot: {
      viewerPersona: 'Maharashtra & India NA Plot or Villa Buyer comparing layout availability, RERA trust, and monthly EMI',
      first3SecondsCheck:
        'Project name, location advantage, RERA/PMRDA credibility, starting plot price, and clear path to Plot Map + EMI must stand out in 3 seconds.',
      buyerDecisionChecklist: [
        'Can a buyer visually distinguish Available, Hold, and Sold plots at a glance and click a plot to inspect sq.ft, facing, and price?',
        'Does the EMI calculator show a realistic default calculation on load AND recalculate cleanly when sliders/inputs move?',
        'Are all figures formatted cleanly in Indian currency (Lakhs / ₹ with tabular-nums) with zero NaN/undefined?',
        'Is there a clear, frictionless Site Visit Booking / Brochure WhatsApp CTA?',
        'Does the overall aesthetic project high-ticket architectural authority (dark obsidian or crisp architectural grid)?',
      ],
      visualRejectionTriggers: [
        'Plot map unreadable or overflowing horizontally on mobile (390px)',
        'EMI calculator showing ₹0 or NaN on first load, or broken slider listeners',
        'Missing Available/Hold/Sold color legend or unclickable plot tiles',
      ],
    },
    catering: {
      viewerPersona: 'Wedding or Event Host comparing per-plate packages and estimating total guest budget',
      first3SecondsCheck:
        'Caterer heritage, per-plate pricing tiers, and interactive Menu Builder / Guest Count Estimator must be crystal clear immediately.',
      buyerDecisionChecklist: [
        'Can the host toggle dishes/tiers and adjust guest count (e.g. 100–1000) to see per-plate and grand total update live?',
        'Is a realistic default guest estimate shown immediately on load (never stuck at ₹0)?',
        'Does the WhatsApp Quote button include the selected menu items, guest count, and estimated budget?',
        'Are Veg/Maharashtrian/Royal Feast categories organized cleanly with appetizing typography?',
        'Is mobile sticky quote summary easy to reach with one thumb?',
      ],
      visualRejectionTriggers: [
        'Selecting dishes does not update the live total or produces NaN',
        'Wall of unformatted dish text with no visual hierarchy',
        'Broken quote button or missing guest count control',
      ],
    },
    business_website: {
      viewerPersona: 'Local Indian Customer evaluating whether this business is trustworthy enough to call or message',
      first3SecondsCheck:
        'Business name, core service, city/location, credibility proof, and primary Contact/Booking CTA must be unmistakable above the fold.',
      buyerDecisionChecklist: [
        'Does the hero immediately explain what the business does and who it serves?',
        'Are services, transparent value/pricing, and customer proof cleanly structured?',
        'Is the primary conversion path (WhatsApp / Booking / Email) visible and working on mobile and desktop?',
        'Does the visual craft look like a bespoke studio build rather than an AI template?',
        'Is contrast, spacing, and mobile readability 100% clean with zero horizontal overflow?',
      ],
      visualRejectionTriggers: [
        'Generic AI buzzwords or fake stock claims',
        'Poor text contrast or overlapping mobile header/footer elements',
        'Dead navigation links or non-functional interactive widgets',
      ],
    },
  };

  const r = rubrics[serviceCategory];
  const promptBlock = [
    `=== ZOYA ADVANCED VIEWER & BUYER BRAIN (${serviceCategory.toUpperCase()}) ===`,
    `Viewer Persona: ${r.viewerPersona}`,
    `3-Second First-Impression Gate: ${r.first3SecondsCheck}`,
    `Buyer Decision Checklist:`,
    ...r.buyerDecisionChecklist.map((item, idx) => `  ${idx + 1}. ${item}`),
    `Instant Rejection Triggers (MUST FIX if present):`,
    ...r.visualRejectionTriggers.map((item) => `  - ${item}`),
    '  - [ANTI-CLASH VISUAL HARMONY] Reject clashing colors or unreadable contrast (<4.5:1) caused by mixing mismatched palettes',
    '  - [ANTI-CLASH VISUAL HARMONY] Reject font chaos (>3 discordant fonts or missing Devanagari fallback on Marathi/Hindi text)',
    '  - [ANTI-CLASH VISUAL HARMONY] Reject overlapping/clipped cards, horizontal scroll overflow on 390px mobile, or competing noisy animations',
    '  - [ANTI-CLASH VISUAL HARMONY] Reject generic copy-paste backgrounds (shared spinning dotted orbit rings or identical constellation dots)',
    '  - [ZOYA VISUAL GATE] Judge the ACTUAL rendered visual craft — if it looks ugly, messy, or amateurish (<8.5/10), REJECT and redesign cleanly',
  ].join('\n');

  return {
    serviceCategory,
    ...r,
    promptBlock,
  };
}

function getServiceSkillPath(root: string, category: StudioServiceCategory): string {
  switch (category) {
    case 'wedding':
      return path.join(root, 'skills/india-microapps/wedding-microsite/SKILL.md');
    case 'catalog':
      return path.join(root, 'skills/india-microapps/whatsapp-digital-catalog/SKILL.md');
    case 'builder_plot':
    case 'catering':
      return path.join(root, 'skills/india-microapps/catering-plot-estimator/SKILL.md');
    default:
      return path.join(root, 'skills/corpos-premium-web-studio/SKILL.md');
  }
}

export function loadLayerSkillBundle(options: LoadLayerSkillBundleOptions): LayerSkillBundle {
  const root = options.workspaceRoot || process.cwd();
  const maxPer = options.maxCharsPerSkill ?? 1400;
  const recipe = synthesizeUniqueDesignRecipe({
    company: options.company,
    niche: options.niche,
    city: options.city,
    workspaceRoot: root,
    avoidRecipeIds: options.avoidRecipeIds,
    avoidDesignSystems: options.avoidDesignSystems,
    maxDesignChars: Math.min(1600, maxPer + 200),
  });
  const buyerRubric = getZoyaBuyerEmpathyRubric(recipe.serviceCategory);

  const loadedSkills: string[] = [];
  const sections: string[] = [];

  const appendSkill = (label: string, absPath: string, budget = maxPer) => {
    const content = readCompactSkill(absPath, budget);
    if (content) {
      loadedSkills.push(label);
      sections.push(`--- SKILL: ${label} ---\n${content}`);
    }
  };

  const serviceSkill = getServiceSkillPath(root, recipe.serviceCategory);

  if (options.layer === 1) {
    sections.push(recipe.promptBlock);
    const dynamicUiVault = getDynamicVaultContext(root, options.niche || recipe.serviceCategory, 'layer1-ui', 5500);
    if (dynamicUiVault) {
      loadedSkills.push('genome-vault/layer1-ui');
      sections.push(`--- DYNAMIC VAULT (LAYER 1 UI & NICHE) ---\n${dynamicUiVault}`);
    }
    appendSkill(`service/${recipe.serviceCategory}`, serviceSkill, 1600);
    appendSkill(
      'stitch/enhance-prompt',
      path.join(root, 'skills/stitch-pack/official-stitch-skills/stitch-skills-main/plugins/stitch-utilities/skills/enhance-prompt/SKILL.md'),
      900,
    );
  } else if (options.layer === 2) {
    sections.push(recipe.promptBlock);
    const dynamicBuildVault = getDynamicVaultContext(root, options.niche || recipe.serviceCategory, 'layer1-ui', 6000);
    if (dynamicBuildVault) {
      loadedSkills.push('genome-vault/layer2-ui-niche');
      sections.push(`--- DYNAMIC VAULT (LAYER 2 NICHE & DESIGN) ---\n${dynamicBuildVault}`);
    }
    appendSkill(`service/${recipe.serviceCategory}`, serviceSkill, 1600);
    appendSkill('corpos-premium-web-studio', path.join(root, 'skills/corpos-premium-web-studio/SKILL.md'), 1200);
    appendSkill(
      'impeccable',
      path.join(root, 'skills/imported-design-packs/impeccable/.gemini__skills__impeccable__SKILL.md'),
      1100,
    );
    appendSkill('magic-ui', path.join(root, 'skills/magic-ui/SKILL.md'), 900);
    appendSkill(
      'make-interfaces-feel-better',
      path.join(root, 'skills/imported-design-packs/make-interfaces-feel-better/skills__make-interfaces-feel-better__SKILL.md'),
      900,
    );
  } else if (options.layer === 4) {
    sections.push(buyerRubric.promptBlock);
    const dynamicTasteVault = getDynamicVaultContext(root, options.niche || recipe.serviceCategory, 'layer2-motion', 3600);
    if (dynamicTasteVault) {
      loadedSkills.push('genome-vault/layer4-taste-qa');
      sections.push(`--- DYNAMIC VAULT (COMMON-SENSE TASTE QA) ---\n${dynamicTasteVault}`);
    }
    sections.push(recipe.promptBlock);
    appendSkill(
      'impeccable',
      path.join(root, 'skills/imported-design-packs/impeccable/.gemini__skills__impeccable__SKILL.md'),
      1200,
    );
    appendSkill(
      'transitions-polish',
      path.join(root, 'skills/imported-design-packs/transitions-dev/skills__transitions-polish__SKILL.md'),
      1100,
    );
    appendSkill(
      'make-interfaces-feel-better',
      path.join(root, 'skills/imported-design-packs/make-interfaces-feel-better/skills__make-interfaces-feel-better__SKILL.md'),
      1000,
    );
  } else if (options.layer === 5) {
    const dynamicMotionVault = getDynamicVaultContext(root, options.niche || recipe.serviceCategory, 'layer2-motion', 6500);
    if (dynamicMotionVault) {
      loadedSkills.push('genome-vault/layer5-motion-3d');
      sections.push(`--- DYNAMIC VAULT (LAYER 5 3D & MOTION) ---\n${dynamicMotionVault}`);
    }
    appendSkill('web-motion-master', path.join(root, 'skills/web-motion-master/SKILL.md'), 1200);
    appendSkill('gsap-performance', path.join(root, 'skills/gsap-performance/SKILL.md'), 900);
    appendSkill('gsap-scrolltrigger', path.join(root, 'skills/gsap-scrolltrigger/SKILL.md'), 900);
  }

  return {
    layer: options.layer,
    serviceCategory: recipe.serviceCategory,
    loadedSkills,
    recipe,
    buyerRubric,
    promptDirective: sections.join('\n\n'),
  };
}

export function getDynamicVaultContext(root: string, nicheHint: string, layer: 'layer1-ui' | 'layer2-motion', maxChars = 4200): string {
  return buildDynamicLayerSkillPack(root, nicheHint, layer, maxChars);
}
