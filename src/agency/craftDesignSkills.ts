/**
 * CorpOS Part 23 — Agency Craft Skills Pack (`src/agency/craftDesignSkills.ts`)
 *
 * Pure Node.js ESM built-ins, ZERO external npm dependencies, browser-safe.
 * Distills three permanent design-engineering disciplines wired directly into
 * Devansh (`eng-frontend`), Zoya (`qa-design-critic`), `aiCreativeEngine.ts`,
 * `signatureEngines.ts`, and `web-studio.mjs`:
 *
 *   1. EMIL_MOTION_SKILL       — GPU-only tactile motion, strong ease-out, reduced-motion safety
 *   2. IMPECCABLE_POLISH_SKILL — 8px spatial rhythm, 4-step clamp() editorial hierarchy, tabular-nums
 *   3. TASTE_ANTI_SLOP_SKILL   — Hard ban on AI-slop clichés, neon purple/pink gradients & icon-circle grids
 */

import {
  ALLOWED_AI_SLOTS,
  BLOCKED_AI_SLOTS,
  MEDIA_SLOT_POLICY,
  validateMediaSlot,
  renderClientPhotoReadyOrTypographicCard,
  type BlockedAiSlot,
} from './mediaGuardrail.ts';

export {
  ALLOWED_AI_SLOTS,
  BLOCKED_AI_SLOTS,
  MEDIA_SLOT_POLICY,
  validateMediaSlot,
  renderClientPhotoReadyOrTypographicCard,
};

/**
 * Enforces CorpOS Zero-Fake Media Policy at render time:
 * - If a client supplied a verified real photo URL, returns `client_photo` mode.
 * - If no real client photo is supplied yet for a blocked real-world slot
 *   (`menu_dish`, `team_portrait`, `client_interior`, `real_product`, `property_photo`),
 *   renders a Luxury Typographic Card or Client-Photo-Ready slot — NEVER fake AI media.
 */
export function enforceZeroFakeMediaSlot(options: {
  slot: string;
  title: string;
  subtitle?: string;
  priceInr?: string | number;
  clientPhotoUrl?: string | null;
}): {
  allowedAiBackdrop: boolean;
  renderMode: 'client_photo' | 'typographic_card_or_client_slot' | 'ai_backdrop_allowed';
  html: string;
} {
  const realUrl = String(options.clientPhotoUrl || '').trim();
  if (realUrl && /^https?:\/\//i.test(realUrl)) {
    return {
      allowedAiBackdrop: false,
      renderMode: 'client_photo',
      html: `<figure class="craft-client-media" data-media-source="client_photo" data-media-slot="${options.slot}" data-photo-grade="editorial_warm"><img class="craft-graded-photo" src="${realUrl}" alt="${options.title}" loading="lazy" /></figure>`,
    };
  }
  const check = validateMediaSlot(options.slot);
  if (!check.allowed) {
    const safeSlot = (BLOCKED_AI_SLOTS as readonly string[]).includes(check.slot)
      ? (check.slot as BlockedAiSlot)
      : 'real_product';
    const card = renderClientPhotoReadyOrTypographicCard({
      slot: safeSlot,
      title: options.title,
      subtitle: options.subtitle,
      priceInr: options.priceInr,
    });
    return {
      allowedAiBackdrop: false,
      renderMode: 'typographic_card_or_client_slot',
      html: card.html,
    };
  }
  return {
    allowedAiBackdrop: true,
    renderMode: 'ai_backdrop_allowed',
    html: '',
  };
}

export const MEDIA_AUTHENTICITY_DIRECTIVE = [
  '4. STRICT MEDIA AUTHENTICITY GUARDRAIL (ZERO FAKE AI PHOTOS):',
  `   - AI backdrop generation (Cloudflare FLUX.1-schnell or procedural CSS/WebGL) is permitted ONLY for atmospheric/editorial slots: ${ALLOWED_AI_SLOTS.join(', ')}.`,
  `   - HARD BLOCK AI photo fabrication for real-world client proof slots: ${BLOCKED_AI_SLOTS.join(', ')}.`,
  '   - Whenever real client photos are not yet supplied for menus, dishes, services, team portraits, interiors, products, or properties, render clean Luxury Typographic Menu/Service Cards or structured Client-Photo-Ready slots — NEVER fake AI photos or duplicate stock images.',
].join('\n');

export interface CraftSkillDefinition {
  id: 'emil_motion' | 'impeccable_polish' | 'taste_anti_slop';
  name: string;
  discipline: string;
  principles: readonly string[];
  tokens: Readonly<Record<string, string | number | readonly string[]>>;
  forbidden: readonly string[];
}

export interface CraftDesignChecks {
  hasReducedMotion: boolean;
  hasStrongEaseOut: boolean;
  hasTactileActivePress: boolean;
  hasGpuOnlyTransitions: boolean;
  noLinearOrBouncyUiMotion: boolean;
  hasTabularNumsOnPrices: boolean;
  hasClampEditorialScale: boolean;
  hasOpticalTypographyRhythm: boolean;
  noAiSlopCliches: boolean;
  noNeonPurpleIndigoGradient: boolean;
  noIconInCircleCardGrid: boolean;
}

export interface CraftDesignAuditResult {
  passed: boolean;
  score: number;
  motionScore: number;
  impeccableScore: number;
  tasteScore: number;
  defects: string[];
  hardFails: string[];
  matchedCliches: string[];
  checks: CraftDesignChecks;
}

export const EMIL_MOTION_SKILL: CraftSkillDefinition = Object.freeze({
  id: 'emil_motion',
  name: 'Emil Motion Engineering',
  discipline: 'Tactile, High-Craft GPU Motion',
  principles: Object.freeze([
    'GPU-Only Properties: animate ONLY transform and opacity (never width, height, top, left, or margin).',
    'Strong Ease-Out Curve: use cubic-bezier(0.23, 1, 0.32, 1) for entrances, drawers, and reveals (220ms–450ms max).',
    'Crisp Micro-Interactions: hover states, toggles, and cart steppers respond within 150ms–200ms.',
    'Tactile Button Press Feedback: apply transform: scale(0.97) on :active for every interactive button and stepper.',
    'Mandatory Accessibility Fallback: include @media (prefers-reduced-motion: reduce) neutralizing non-essential transitions and animations.',
  ]),
  tokens: Object.freeze({
    easeOut: 'cubic-bezier(0.23, 1, 0.32, 1)',
    entranceDurationMs: '220ms–450ms',
    microDurationMs: '150ms–200ms',
    activePressTransform: 'scale(0.97)',
    allowedProperties: Object.freeze(['transform', 'opacity']),
  }),
  forbidden: Object.freeze([
    'Animating layout properties (width, height, top, left, margin)',
    'Bouncy or cartoonish overshoot keyframes / spring curves on UI controls',
    'Linear easing on UI interactions, drawers, or buttons',
    'Omitting @media (prefers-reduced-motion: reduce)',
  ]),
});

export const IMPECCABLE_POLISH_SKILL: CraftSkillDefinition = Object.freeze({
  id: 'impeccable_polish',
  name: 'Impeccable Polish',
  discipline: 'Layout, Typography & Optical Spacing',
  principles: Object.freeze([
    'Strict 8px Spatial Rhythm: spacing scale restricted to 8px, 16px, 24px, 32px, 48px, 72px, 104px with generous section breathing room.',
    '4-Step Editorial Type Scale via clamp(): Display Hero clamp(2.2rem, 5vw, 4.4rem), Section Title clamp(1.6rem, 3vw, 2.75rem), Body 15px–16px (line-height: 1.6, max-width: 62ch), Micro-label 11px uppercase (letter-spacing: 0.16em).',
    'Optical Alignment & Tracking: tighten display headings to -0.02em and enforce font-variant-numeric: tabular-nums on every ₹ price, ledger column, and cart total.',
    'Restrained Hairline Surface Discipline: strict WCAG AA/AAA contrast, maximum 1 subtle 1px solid hairline divider per row/band, and zero nested box-inside-box borders.',
  ]),
  tokens: Object.freeze({
    spacingScalePx: Object.freeze(['8px', '16px', '24px', '32px', '48px', '72px', '104px']),
    heroClamp: 'clamp(2.2rem, 5vw, 4.4rem)',
    sectionTitleClamp: 'clamp(1.6rem, 3vw, 2.75rem)',
    bodySize: '15px–16px',
    bodyLineHeight: 1.6,
    bodyMaxMeasure: '62ch',
    microLabelSize: '11px',
    microLabelTracking: '0.16em',
    displayTracking: '-0.02em',
    numericVariant: 'tabular-nums',
  }),
  forbidden: Object.freeze([
    'Missing font-variant-numeric: tabular-nums on ₹ prices or order totals',
    'Nested box-inside-box bordered cards or heavy multi-layered dividers',
    'Unconstrained 100%-width prose lines exceeding 62ch measure',
    'Low-contrast muted grey text failing WCAG AA readability',
  ]),
});

export const TASTE_ANTI_SLOP_SKILL: CraftSkillDefinition = Object.freeze({
  id: 'taste_anti_slop',
  name: 'Taste Anti-AI-Slop Direction',
  discipline: 'Editorial Restraint & Authentic Local Craft',
  principles: Object.freeze([
    'Authentic Architectural Composition: commit to asymmetric editorial layouts, open hairline ledgers, and calm surface hierarchy instead of repetitive SaaS templates.',
    'Natural Full-Bleed Photography & Zero Fake AI Photos: present real client photography cleanly with disciplined typography; when real client photos are not yet supplied for menus, services, team portraits, interiors, products, or properties, render Luxury Typographic Menu/Service Cards or Client-Photo-Ready slots—never fake AI photos or duplicate stock images.',
    'Authentic Indian SMB Voice: write grounded copy citing the real neighborhood, owner/doctor name, verified dishes/services, and honest ₹ pricing.',
    'Zero AI-Slop Visuals or Copy: strictly forbid purple/indigo-to-pink gradients, neon dark-mode SaaS glows, repetitive 3-column icon-in-a-circle feature cards, and cliché marketing copy.',
  ]),
  tokens: Object.freeze({
    allowedAiSlots: ALLOWED_AI_SLOTS,
    blockedAiSlots: BLOCKED_AI_SLOTS,
    bannedCliches: Object.freeze([
      'Elevate your experience',
      'Unleash the power',
      'Crafted to perfection',
      'Dedicated Specialist Team',
      'exacting studio standards',
    ]),
    bannedVisualTropes: Object.freeze([
      'Purple/indigo-to-pink linear gradients',
      'Neon dark-mode SaaS box-shadow glows',
      'Repetitive 3-column icon-in-a-circle feature grids',
      'Glassmorphism clutter overlaid on busy photos',
      'Fake AI-generated dishes, team faces, interiors, products, or duplicate stock photos',
    ]),
  }),
  forbidden: Object.freeze([
    'Generic purple/indigo-to-pink gradients or neon dark-mode SaaS glows',
    'Repetitive 3-column icon-in-a-circle feature card grids',
    'Cheesy AI clichés ("Elevate your experience", "Unleash the power", "Crafted to perfection", "Dedicated Specialist Team")',
    'Glassmorphism card clutter obscuring real photography',
    'AI-fabricated menu dishes, team portraits, client interiors, real products, property photos, or duplicate stock images',
  ]),
});

export type ColorRatioModeId = 'minimal' | 'expressive' | 'maximalist';

export type UnifiedPhotoGradePresetId =
  | 'editorial_warm'
  | 'clean_studio_neutral'
  | 'moody_obsidian_film';

export interface UnifiedPhotoColorGradePreset {
  readonly id: UnifiedPhotoGradePresetId;
  readonly label: string;
  readonly warmthDeg: string;
  readonly contrast: number;
  readonly saturation: number;
  readonly brightness: number;
  readonly sepia: number;
  readonly microGrainOpacity: number;
  readonly cssFilter: string;
  readonly overlayTint: string;
}

export const UNIFIED_PHOTO_COLOR_GRADE_PRESETS: Readonly<
  Record<UnifiedPhotoGradePresetId, UnifiedPhotoColorGradePreset>
> = Object.freeze({
  editorial_warm: Object.freeze({
    id: 'editorial_warm',
    label: 'Editorial Warm Film (Hospitality, Luxury & Atelier)',
    warmthDeg: '-2deg',
    contrast: 1.06,
    saturation: 0.94,
    brightness: 0.99,
    sepia: 0.08,
    microGrainOpacity: 0.045,
    cssFilter: 'contrast(1.06) saturate(0.94) brightness(0.99) sepia(0.08) hue-rotate(-2deg)',
    overlayTint: 'rgba(212, 168, 83, 0.05)',
  }),
  clean_studio_neutral: Object.freeze({
    id: 'clean_studio_neutral',
    label: 'Clean Studio Neutral (Clinics, Coaching & Modern B2B)',
    warmthDeg: '0deg',
    contrast: 1.04,
    saturation: 0.96,
    brightness: 1.01,
    sepia: 0.02,
    microGrainOpacity: 0.025,
    cssFilter: 'contrast(1.04) saturate(0.96) brightness(1.01) sepia(0.02)',
    overlayTint: 'rgba(15, 23, 42, 0.02)',
  }),
  moody_obsidian_film: Object.freeze({
    id: 'moody_obsidian_film',
    label: 'Moody Obsidian Film (Dark Luxury, Fine Dining & Architecture)',
    warmthDeg: '-3deg',
    contrast: 1.1,
    saturation: 0.9,
    brightness: 0.95,
    sepia: 0.06,
    microGrainOpacity: 0.055,
    cssFilter: 'contrast(1.1) saturate(0.9) brightness(0.95) sepia(0.06) hue-rotate(-3deg)',
    overlayTint: 'rgba(12, 10, 9, 0.08)',
  }),
});

/**
 * Returns the cohesive CSS color-grading preset and ready-to-inject stylesheet block
 * so mixed real client phone-camera photos look like one unified studio shoot.
 */
export function getUnifiedPhotoColorGrade(
  presetId: UnifiedPhotoGradePresetId | string = 'editorial_warm',
): UnifiedPhotoColorGradePreset & { css: string } {
  const key = (
    presetId in UNIFIED_PHOTO_COLOR_GRADE_PRESETS ? presetId : 'editorial_warm'
  ) as UnifiedPhotoGradePresetId;
  const preset = UNIFIED_PHOTO_COLOR_GRADE_PRESETS[key];
  const css = [
    `:root {`,
    `  --craft-photo-grade-preset: "${preset.id}";`,
    `  --craft-photo-filter: ${preset.cssFilter};`,
    `  --craft-photo-warmth: ${preset.warmthDeg};`,
    `  --craft-photo-contrast: ${preset.contrast};`,
    `  --craft-photo-saturation: ${preset.saturation};`,
    `  --craft-photo-grain-opacity: ${preset.microGrainOpacity};`,
    `  --craft-photo-overlay-tint: ${preset.overlayTint};`,
    `}`,
    `.craft-graded-photo, .craft-client-media img {`,
    `  filter: var(--craft-photo-filter);`,
    `  transition: filter 220ms cubic-bezier(0.23, 1, 0.32, 1), transform 280ms cubic-bezier(0.23, 1, 0.32, 1);`,
    `}`,
    `.craft-client-media {`,
    `  position: relative;`,
    `  overflow: hidden;`,
    `}`,
    `.craft-client-media::after {`,
    `  content: "";`,
    `  position: absolute;`,
    `  inset: 0;`,
    `  pointer-events: none;`,
    `  background: var(--craft-photo-overlay-tint);`,
    `  opacity: calc(var(--craft-photo-grain-opacity) * 8);`,
    `  mix-blend-mode: soft-light;`,
    `}`,
  ].join('\n');

  return Object.freeze({ ...preset, css });
}

export const LOCKED_TYPE_SCALE_TOKENS = Object.freeze({
  H1: Object.freeze({
    token: '--type-h1',
    size: 'clamp(2.2rem, 5vw, 4.4rem)',
    lineHeight: 1.08,
    weight: 700,
    letterSpacing: '-0.02em',
  }),
  H2: Object.freeze({
    token: '--type-h2',
    size: 'clamp(1.6rem, 3vw, 2.75rem)',
    lineHeight: 1.16,
    weight: 600,
    letterSpacing: '-0.015em',
  }),
  H3: Object.freeze({
    token: '--type-h3',
    size: 'clamp(1.25rem, 2vw, 1.65rem)',
    lineHeight: 1.25,
    weight: 600,
    letterSpacing: '-0.01em',
  }),
  H4: Object.freeze({
    token: '--type-h4',
    size: '1.0625rem',
    lineHeight: 1.35,
    weight: 600,
    letterSpacing: '0em',
  }),
  Body1: Object.freeze({
    token: '--type-body1',
    size: '1rem',
    lineHeight: 1.6,
    weight: 400,
    letterSpacing: '0em',
  }),
  Body2: Object.freeze({
    token: '--type-body2',
    size: '0.875rem',
    lineHeight: 1.55,
    weight: 400,
    letterSpacing: '0.005em',
  }),
  Button: Object.freeze({
    token: '--type-button',
    size: '0.875rem',
    lineHeight: 1.2,
    weight: 600,
    letterSpacing: '0.04em',
  }),
  Link: Object.freeze({
    token: '--type-link',
    size: '0.9375rem',
    lineHeight: 1.4,
    weight: 500,
    letterSpacing: '0.01em',
  }),
} as const);

export const COLOR_60_30_10_MODES = Object.freeze({
  minimal: Object.freeze({
    id: 'minimal' as ColorRatioModeId,
    primaryBasePct: 60,
    secondarySurfacePct: 30,
    accentCtaPct: 10,
    primaryCtaHighestContrast: true,
    description: 'Calm monochrome canvas (60%) + architectural surface (30%) + single high-contrast Primary CTA accent (10%).',
  }),
  expressive: Object.freeze({
    id: 'expressive' as ColorRatioModeId,
    primaryBasePct: 60,
    secondarySurfacePct: 30,
    accentCtaPct: 10,
    primaryCtaHighestContrast: true,
    description: 'Editorial ground (60%) + rich tonal band/typography contrast (30%) + high-contrast signature Primary CTA (10%).',
  }),
  maximalist: Object.freeze({
    id: 'maximalist' as ColorRatioModeId,
    primaryBasePct: 60,
    secondarySurfacePct: 30,
    accentCtaPct: 10,
    primaryCtaHighestContrast: true,
    description: 'Deep brand canvas (60%) + layered craft textures/color-graded photography (30%) + unmistakable Primary CTA peak contrast (10%).',
  }),
});

export const COMPONENT_CONSISTENCY_LIMITS = Object.freeze({
  maxPrimaryButtonStyles: 1,
  maxSecondaryButtonStyles: 1,
  maxCardStyles: 2,
});

export const VISUAL_LANGUAGE_LOCK_TOKENS = Object.freeze({
  cornerRadiusToken: '--craft-radius-lock',
  shadowDepthToken: '--craft-shadow-lock',
  spacingScaleToken: '--craft-space-1',
  iconStrokeToken: '--craft-icon-stroke',
  mobileNoHoverMediaQuery: '@media (hover: none), (pointer: coarse), (max-width: 768px)',
});

export const MOBILE_NO_HOVER_REVEAL_CSS = `
    /* Guardrail 8: Mobile No-Hover Rule — desktop hover-revealed media must stay visible on touchscreens */
    @media (hover: none), (pointer: coarse), (max-width: 768px) {
      [data-hover-reveal],
      .hover-reveal-media,
      .card-hover-media,
      .hover-media-overlay {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        max-height: none !important;
      }
    }
`;

export interface ProDesignGuardrailRule {
  readonly number: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly id:
    | 'visual_hierarchy_over_fixed_patterns'
    | 'strict_component_consistency'
    | 'contrast_and_readability'
    | 'color_ratio_60_30_10'
    | 'locked_type_scale'
    | 'scannable_copy_structure'
    | 'unified_photo_color_grading'
    | 'full_visual_language_and_mobile_no_hover';
  readonly title: string;
  readonly rule: string;
  readonly tokens: Readonly<Record<string, unknown>>;
}

export const PRO_DESIGN_GUARDRAILS: readonly ProDesignGuardrailRule[] = Object.freeze([
  Object.freeze({
    number: 1,
    id: 'visual_hierarchy_over_fixed_patterns',
    title: 'Visual Hierarchy Over Fixed Patterns',
    rule: 'Drive natural eye-flow through deliberate size, weight, spacing, and contrast hierarchy instead of rigid copy-paste F-pattern templates.',
    tokens: Object.freeze({ prioritizeDeliberateContrastFlow: true, rejectRigidFPatternBoilerplate: true }),
  }),
  Object.freeze({
    number: 2,
    id: 'strict_component_consistency',
    title: 'Strict Component Consistency',
    rule: 'Cap every site to at most 1 Primary Button style, 1 Secondary Button style, and 1–2 Card styles.',
    tokens: COMPONENT_CONSISTENCY_LIMITS,
  }),
  Object.freeze({
    number: 3,
    id: 'contrast_and_readability',
    title: 'Contrast & Readability',
    rule: 'Enforce accessible WCAG AA/AAA text-to-background contrast across both light and dark themes.',
    tokens: Object.freeze({ minNormalTextContrast: 4.5, minLargeTextContrast: 3.0, themes: Object.freeze(['light', 'dark']) }),
  }),
  Object.freeze({
    number: 4,
    id: 'color_ratio_60_30_10',
    title: '60-30-10 Color Application',
    rule: 'Support Minimal, Expressive, and Maximalist 60-30-10 splits while guaranteeing the highest visual contrast on the Primary CTA.',
    tokens: COLOR_60_30_10_MODES,
  }),
  Object.freeze({
    number: 5,
    id: 'locked_type_scale',
    title: 'Locked Type Scale',
    rule: 'Use fixed semantic type tokens (H1, H2, H3, H4, Body1, Body2, Button, Link) with zero arbitrary ad-hoc font sizes.',
    tokens: LOCKED_TYPE_SCALE_TOKENS,
  }),
  Object.freeze({
    number: 6,
    id: 'scannable_copy_structure',
    title: 'Scannable Copy Structure',
    rule: 'Break long copy into concise scannable paragraphs (<= 62ch measure, <= 3 sentences) paired with clear subheadings.',
    tokens: Object.freeze({ maxParagraphChars: 420, maxMeasureCh: 62, requireClearSubheadings: true }),
  }),
  Object.freeze({
    number: 7,
    id: 'unified_photo_color_grading',
    title: 'Unified Photo Color-Grading Utility',
    rule: 'Apply one cohesive CSS color-grade filter preset (warmth, contrast, saturation, subtle micro-grain) across all real client photos so phone shots read as a single studio shoot.',
    tokens: UNIFIED_PHOTO_COLOR_GRADE_PRESETS,
  }),
  Object.freeze({
    number: 8,
    id: 'full_visual_language_and_mobile_no_hover',
    title: 'Full Visual Language & Mobile No-Hover Rule',
    rule: 'Lock corner radius, shadow depth, spacing scale, and icon stroke together across all sections, and ensure desktop hover-revealed media stays cleanly visible on mobile touchscreens.',
    tokens: VISUAL_LANGUAGE_LOCK_TOKENS,
  }),
]);

export const CRAFT_SKILLS_PACK = Object.freeze({
  version: '34.0.0',
  packName: 'CorpOS Agency Craft Skills Pack',
  targetAgents: Object.freeze(['eng-frontend', 'qa-design-critic']),
  passingThresholds: Object.freeze({
    compositeScore: 80,
    proVisualCraftScore: 95,
  }),
  mediaSlotPolicy: MEDIA_SLOT_POLICY,
  proDesignGuardrails: PRO_DESIGN_GUARDRAILS,
  lockedTypeScale: LOCKED_TYPE_SCALE_TOKENS,
  color603010Modes: COLOR_60_30_10_MODES,
  photoColorGradePresets: UNIFIED_PHOTO_COLOR_GRADE_PRESETS,
  componentConsistencyLimits: COMPONENT_CONSISTENCY_LIMITS,
  skills: Object.freeze({
    emilMotion: EMIL_MOTION_SKILL,
    impeccablePolish: IMPECCABLE_POLISH_SKILL,
    tasteAntiSlop: TASTE_ANTI_SLOP_SKILL,
  }),
});

/**
 * Compact, high-signal prompt directive injected into Devansh (`eng-frontend`),
 * `buildCreativeDesignPrompt`, and `buildProCreativePrompt`.
 */
export const CRAFT_SKILLS_DIRECTIVE = [
  '=== CORPOS AGENCY CRAFT SKILLS PACK (EMIL MOTION + IMPECCABLE POLISH + TASTE ANTI-AI-SLOP + 8 PRO GUARDRAILS + MEDIA GUARDRAIL) ===',
  '1. EMIL MOTION ENGINEERING: Animate ONLY GPU-composited `transform` and `opacity` (NEVER animate `width`, `height`, `top`, `left`, or `margin`). Use strong ease-out `cubic-bezier(0.23, 1, 0.32, 1)` (`220ms–450ms` max for entrances/drawers, `150ms–200ms` for micro-interactions), tactile `:active { transform: scale(0.97); }` press feedback on every interactive button/stepper, ZERO bouncy keyframes, ZERO linear UI easing, and mandatory `@media (prefers-reduced-motion: reduce)`.',
  '2. IMPECCABLE POLISH: Enforce strict 8px spatial rhythm (`8px, 16px, 24px, 32px, 48px, 72px, 104px`), locked semantic type scale (`H1`, `H2`, `H3`, `H4`, `Body1`, `Body2`, `Button`, `Link`) with zero arbitrary ad-hoc font sizes, `font-variant-numeric: tabular-nums` on every ₹ price & cart total, WCAG AA/AAA contrast, max 1 `1px solid` hairline divider, and ZERO nested box-inside-box borders.',
  '3. TASTE ANTI-AI-SLOP: HARD BAN on purple/indigo-to-pink gradients, neon dark-mode SaaS glows, repetitive 3-column icon-in-a-circle feature cards, glassmorphism clutter over busy photos, and cheesy clichés ("Elevate your experience", "Unleash the power", "Crafted to perfection", "Dedicated Specialist Team"). Use asymmetric editorial layouts and grounded Indian SMB copy.',
  MEDIA_AUTHENTICITY_DIRECTIVE,
  '5. 8 PRO STUDIO DESIGN GUARDRAILS: (1) Visual hierarchy via size/weight/contrast over rigid F-pattern templates; (2) Strict component consistency — max 1 Primary Button style, 1 Secondary Button style, and 1–2 Card styles; (3) WCAG AA/AAA contrast in light & dark themes; (4) 60-30-10 color split (Minimal/Expressive/Maximalist) with highest contrast reserved for Primary CTA; (5) Locked semantic type scale (H1–H4, Body1, Body2, Button, Link); (6) Scannable copy paragraphs with clear subheadings; (7) Unified photo color-grading CSS filter + micro-grain across all real client photos; (8) Locked corner radius/shadow/spacing/icon stroke + Mobile No-Hover Rule so desktop hover-revealed media stays visible on touchscreens.',
].join('\n');

/**
 * Reusable pure CSS rules embedded in Signature Engines & Web Studio builds
 * to guarantee Emil Motion + Impeccable Polish invariants at render time.
 */
export const CRAFT_SKILLS_SHARED_CSS = `
    /* === Agency Craft Skills Pack (Emil Motion + Impeccable Polish + Taste) === */
    :root {
      --craft-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
      --craft-motion-micro: 180ms;
      --craft-motion-enter: 340ms;
      --craft-space-1: 8px;
      --craft-space-2: 16px;
      --craft-space-3: 24px;
      --craft-space-4: 32px;
      --craft-space-6: 48px;
      --craft-space-9: 72px;
      --craft-space-13: 104px;
      --craft-radius-lock: 2px;
      --craft-shadow-lock: 0 12px 32px -18px rgba(0, 0, 0, 0.28);
      --craft-icon-stroke: 1.5px;
      --type-h1: clamp(2.2rem, 5vw, 4.4rem);
      --type-h2: clamp(1.6rem, 3vw, 2.75rem);
      --type-h3: clamp(1.25rem, 2vw, 1.65rem);
      --type-h4: 1.0625rem;
      --type-body1: 1rem;
      --type-body2: 0.875rem;
      --type-button: 0.875rem;
      --type-link: 0.9375rem;
      --craft-photo-filter: contrast(1.06) saturate(0.94) brightness(0.99) sepia(0.08) hue-rotate(-2deg);
      --craft-photo-grain-opacity: 0.045;
      --craft-photo-overlay-tint: rgba(212, 168, 83, 0.05);
    }

    .craft-graded-photo,
    .craft-client-media img {
      filter: var(--craft-photo-filter);
    }

    .craft-client-media {
      position: relative;
      overflow: hidden;
    }

    .craft-client-media::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: var(--craft-photo-overlay-tint);
      opacity: calc(var(--craft-photo-grain-opacity) * 8);
      mix-blend-mode: soft-light;
    }

    h1, .hero-title, .sig-display-serif {
      letter-spacing: -0.02em;
    }

    p {
      max-width: 62ch;
      line-height: 1.6;
    }

    .sig-ledger-price,
    .sig-ledger-index,
    .sig-order-bar-summary,
    .sig-drawer-total,
    .sig-drawer-line-price,
    .sig-stepper-qty,
    .price-pill,
    .service-price,
    [data-price-inr] {
      font-variant-numeric: tabular-nums;
    }

    button,
    .btn,
    .sig-btn-primary,
    .sig-btn-ghost,
    .sig-add-btn,
    .sig-stepper-btn,
    .sig-order-bar-cta,
    .sig-mobile-nav-toggle,
    .filter-pill,
    .faq-trigger {
      transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1), color 180ms cubic-bezier(0.23, 1, 0.32, 1), border-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    button:active,
    .btn:active,
    .sig-btn-primary:active,
    .sig-btn-ghost:active,
    .sig-add-btn:active,
    .sig-stepper-btn:active,
    .sig-order-bar-cta:active,
    .sig-mobile-nav-toggle:active,
    .filter-pill:active,
    .faq-trigger:active {
      transform: scale(0.97);
    }

    @media (hover: none), (pointer: coarse), (max-width: 768px) {
      [data-hover-reveal],
      .hover-reveal-media,
      .card-hover-media,
      .hover-media-overlay {
        opacity: 1 !important;
        visibility: visible !important;
        transform: none !important;
        max-height: none !important;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      *,
      *::before,
      *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
      button:active,
      .btn:active,
      .sig-btn-primary:active,
      .sig-btn-ghost:active,
      .sig-add-btn:active,
      .sig-stepper-btn:active {
        transform: none !important;
      }
    }
`;

const AI_SLOP_CLICHE_RULES: ReadonlyArray<{ label: string; regex: RegExp }> = Object.freeze([
  { label: 'Elevate your', regex: /\belevate\s+your\b/i },
  { label: 'Unleash the', regex: /\bunleash\s+the\b/i },
  { label: 'Crafted to perfection', regex: /\bcrafted\s+to\s+perfection\b/i },
  { label: 'Dedicated Specialist Team', regex: /\bdedicated\s+specialist\s+team\b/i },
  { label: 'exacting studio standards', regex: /\bexacting\s+studio\s+standards\b/i },
]);

const NEON_PURPLE_PINK_GRADIENT_PATTERNS: readonly RegExp[] = Object.freeze([
  // CSS linear/radial gradient mixing purple/indigo/violet with pink/fuchsia/magenta/cyan neon
  /(?:linear|radial)-gradient\([^;{}]*(?:#(?:a855f7|9333ea|7c3aed|8b5cf6|6366f1|4f46e5|c026d3|d946ef|ec4899|f43f5e|ff00ff)|\b(?:purple|indigo|violet|fuchsia|magenta)\b)[^;{}]*(?:#(?:ec4899|f472b6|db2777|d946ef|a855f7|8b5cf6|6366f1|06b6d4|22d3ee)|\b(?:pink|fuchsia|magenta|purple|violet|cyan)\b)/i,
  // Tailwind utility purple/indigo-to-pink/fuchsia gradients
  /\bfrom-(?:purple|indigo|violet)-(?:400|500|600|700)\b[^"'>]{0,90}\b(?:via|to)-(?:pink|fuchsia|purple|rose|indigo)-(?:400|500|600|700)\b/i,
  // Neon purple/pink SaaS glow box-shadow
  /box-shadow\s*:\s*[^;{}]*0\s+0\s+(?:1[6-9]|[2-9]\d)px[^;{}]*(?:rgba\(\s*(?:168,\s*85,\s*247|139,\s*92,\s*246|99,\s*102,\s*241|236,\s*72,\s*153|217,\s*70,\s*239)|#(?:a855f7|8b5cf6|6366f1|ec4899|d946ef))/i,
]);

function extractStyleBlocks(html: string): string {
  return [...String(html || '').matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1] || '')
    .join('\n');
}

function extractVisibleTextHtml(html: string): string {
  return String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
}

function detectIconInCircleCardGrid(visibleMarkup: string, styleBlocks: string): boolean {
  // Explicit icon-circle class pattern repeated >= 3 times
  const explicitIconCircles = (
    visibleMarkup.match(
      /class\s*=\s*["'][^"']*\b(?:icon-circle|feature-icon-circle|circle-icon-badge|saas-icon-circle)\b[^"']*["']/gi,
    ) || []
  ).length;
  if (explicitIconCircles >= 3) {
    return true;
  }

  // Tailwind repetitive 3-column grid + >= 3 rounded-full square icon wrappers (w-10..16 h-10..16 rounded-full)
  const hasThreeColGrid =
    /\b(?:md:|lg:)?grid-cols-3\b/i.test(visibleMarkup) ||
    /grid-template-columns\s*:\s*repeat\(\s*3\b/i.test(styleBlocks);
  if (hasThreeColGrid) {
    const roundedCircleIconBoxes = (
      visibleMarkup.match(
        /class\s*=\s*["'][^"']*(?:\brounded-full\b[^"']*\b(?:w-(?:10|12|14|16)|h-(?:10|12|14|16))\b|\b(?:w-(?:10|12|14|16)|h-(?:10|12|14|16))\b[^"']*\brounded-full\b)[^"']*["']/gi,
      ) || []
    ).length;
    if (roundedCircleIconBoxes >= 3) {
      return true;
    }

    const cssCircularIconBadges =
      /\.(?:feature-icon|card-icon|service-icon|icon-badge|icon-wrap)[^{}]*\{[^{}]*border-radius\s*:\s*(?:50%|999(?:9)?px)/i.test(
        styleBlocks,
      );
    const matchingIconElements = (
      visibleMarkup.match(
        /class\s*=\s*["'][^"']*\b(?:feature-icon|card-icon|service-icon|icon-badge|icon-wrap)\b[^"']*["']/gi,
      ) || []
    ).length;
    if (cssCircularIconBadges && matchingIconElements >= 3) {
      return true;
    }
  }

  return false;
}

/**
 * Deterministic 3-pillar craft auditor invoked by Zoya (`qa-design-critic`)
 * inside `auditProVisualCraft()` and `runExecutableHtmlQa()`.
 */
export function auditCraftDesignSkills(html: string): CraftDesignAuditResult {
  const full = String(html || '');
  const styleBlocks = extractStyleBlocks(full);
  const visibleMarkup = extractVisibleTextHtml(full);
  const defects: string[] = [];
  const hardFails: string[] = [];

  // =========================================================================
  // PILLAR 1 — EMIL MOTION ENGINEERING (0–100)
  // =========================================================================
  const hasReducedMotion = /prefers-reduced-motion/i.test(full);
  const hasStrongEaseOut =
    /cubic-bezier\(\s*0\.23\s*,\s*1\s*,\s*0\.32\s*,\s*1\s*\)/i.test(styleBlocks) ||
    /cubic-bezier\(\s*0\.22\s*,\s*1\s*,\s*0\.36\s*,\s*1\s*\)/i.test(styleBlocks) ||
    /--(?:craft|corpos)-ease-out/i.test(styleBlocks);
  const hasTactileActivePress =
    /:active\b[^{}]*\{[^{}]*transform\s*:\s*scale\(\s*0\.9[5-8]\s*\)/i.test(styleBlocks) ||
    /\bactive:scale-95\b|\bactive:scale-\[0\.97\]/i.test(visibleMarkup);
  const hasLayoutPropertyTransition =
    /transition(?:-property)?\s*:[^;{}]*\b(?:width|height|top|left|margin(?:-(?:top|right|bottom|left))?)\b/i.test(
      styleBlocks,
    );
  const hasGpuOnlyTransitions = !hasLayoutPropertyTransition;
  const hasBouncyOrLinearUiMotion =
    /cubic-bezier\(\s*[^,]+,\s*[^,]+,\s*[^,]+,\s*(?:1\.[2-9]|[2-9]\d*(?:\.\d+)?)\s*\)/i.test(
      styleBlocks,
    ) ||
    /animation(?:-name)?\s*:[^;{}]*\bbounce\b/i.test(styleBlocks) ||
    /(?:button|\.btn|\.card|\.sig-btn)[^{}]*\{[^{}]*transition\s*:[^;{}]*\blinear\b/i.test(
      styleBlocks,
    );
  const noLinearOrBouncyUiMotion = !hasBouncyOrLinearUiMotion;

  let motionScore = 100;
  if (!hasReducedMotion) {
    motionScore -= 45;
    defects.push('MISSING_PREFERS_REDUCED_MOTION');
    hardFails.push('MISSING_PREFERS_REDUCED_MOTION');
  }
  if (!hasStrongEaseOut) {
    motionScore -= 15;
    defects.push('MISSING_STRONG_EASE_OUT_CURVE');
  }
  if (!hasTactileActivePress) {
    motionScore -= 10;
    defects.push('MISSING_TACTILE_ACTIVE_PRESS');
  }
  if (!hasGpuOnlyTransitions) {
    motionScore -= 20;
    defects.push('LAYOUT_PROPERTY_TRANSITION_DETECTED');
  }
  if (!noLinearOrBouncyUiMotion) {
    motionScore -= 15;
    defects.push('BOUNCY_OR_LINEAR_UI_MOTION_DETECTED');
  }
  motionScore = Math.max(0, Math.min(100, motionScore));

  // =========================================================================
  // PILLAR 2 — IMPECCABLE POLISH (0–100)
  // =========================================================================
  const hasInrPriceLedger =
    /(?:₹|&#8377;|&\#8377;)\s*\d[\d,]*/i.test(visibleMarkup) ||
    /sig-ledger-price|price-pill|service-price/i.test(visibleMarkup);
  const hasTabularNums =
    /font-variant-numeric\s*:\s*[^;{}]*tabular-nums/i.test(styleBlocks) ||
    /\btabular-nums\b/i.test(visibleMarkup);
  const hasTabularNumsOnPrices = !hasInrPriceLedger || hasTabularNums;

  const hasClampEditorialScale =
    /clamp\(\s*[\d.]+(?:rem|px)\s*,/i.test(styleBlocks) ||
    /\btext-\[clamp\(/i.test(visibleMarkup);
  const hasOpticalTypographyRhythm =
    /letter-spacing\s*:\s*-0\.0[1-4]em/i.test(styleBlocks) ||
    /letter-spacing\s*:\s*0\.1[4-9]em|letter-spacing\s*:\s*0\.2\dem/i.test(styleBlocks) ||
    /max-width\s*:\s*(?:5[6-9]|6[0-8])ch/i.test(styleBlocks);

  let impeccableScore = 100;
  if (!hasTabularNumsOnPrices) {
    impeccableScore -= 40;
    defects.push('MISSING_TABULAR_NUMS_ON_PRICES');
    hardFails.push('MISSING_TABULAR_NUMS_ON_PRICES');
  }
  if (!hasClampEditorialScale) {
    impeccableScore -= 15;
    defects.push('MISSING_CLAMP_EDITORIAL_SCALE');
  }
  if (!hasOpticalTypographyRhythm) {
    impeccableScore -= 10;
    defects.push('MISSING_OPTICAL_TYPOGRAPHY_RHYTHM');
  }
  impeccableScore = Math.max(0, Math.min(100, impeccableScore));

  // =========================================================================
  // PILLAR 3 — TASTE ANTI-AI-SLOP DIRECTION (0–100)
  // =========================================================================
  const matchedCliches = AI_SLOP_CLICHE_RULES.filter((rule) =>
    rule.regex.test(visibleMarkup),
  ).map((rule) => rule.label);
  const noAiSlopCliches = matchedCliches.length === 0;

  const styleAndMarkup = `${styleBlocks}\n${visibleMarkup}`;
  const hasNeonPurpleIndigoGradient = NEON_PURPLE_PINK_GRADIENT_PATTERNS.some((re) =>
    re.test(styleAndMarkup),
  );
  const noNeonPurpleIndigoGradient = !hasNeonPurpleIndigoGradient;

  const hasIconInCircleCardGrid = detectIconInCircleCardGrid(visibleMarkup, styleBlocks);
  const noIconInCircleCardGrid = !hasIconInCircleCardGrid;

  let tasteScore = 100;
  if (!noAiSlopCliches) {
    tasteScore -= 45;
    defects.push('AI_SLOP_CLICHE_COPY_DETECTED');
    hardFails.push('AI_SLOP_CLICHE_COPY_DETECTED');
  }
  if (!noNeonPurpleIndigoGradient) {
    tasteScore -= 45;
    defects.push('NEON_PURPLE_INDIGO_GRADIENT_DETECTED');
    hardFails.push('NEON_PURPLE_INDIGO_GRADIENT_DETECTED');
  }
  if (!noIconInCircleCardGrid) {
    tasteScore -= 40;
    defects.push('ICON_IN_CIRCLE_CARD_GRID_DETECTED');
    hardFails.push('ICON_IN_CIRCLE_CARD_GRID_DETECTED');
  }
  tasteScore = Math.max(0, Math.min(100, tasteScore));

  const rawComposite = Math.round(
    motionScore * 0.34 + impeccableScore * 0.33 + tasteScore * 0.33,
  );
  const score = hardFails.length > 0 ? Math.min(rawComposite, 65) : rawComposite;
  const passed = hardFails.length === 0 && score >= CRAFT_SKILLS_PACK.passingThresholds.compositeScore;

  return {
    passed,
    score,
    motionScore,
    impeccableScore,
    tasteScore,
    defects: [...new Set(defects)],
    hardFails: [...new Set(hardFails)],
    matchedCliches,
    checks: {
      hasReducedMotion,
      hasStrongEaseOut,
      hasTactileActivePress,
      hasGpuOnlyTransitions,
      noLinearOrBouncyUiMotion,
      hasTabularNumsOnPrices,
      hasClampEditorialScale,
      hasOpticalTypographyRhythm,
      noAiSlopCliches,
      noNeonPurpleIndigoGradient,
      noIconInCircleCardGrid,
    },
  };
}
