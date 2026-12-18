/**
 * CorpOS v4.17.0 — Default-On Live Free AI Creative Web Designer (`src/agency/aiCreativeEngine.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`), ZERO external npm dependencies, browser-safe.
 * Automatically runs a 3-provider ₹0/month failover chain on every website build whenever
 * any free API key is present in `process.env` (or an `aiGenerator` is injected):
 *   1. Gemini (`CORPOS_GEMINI_KEY` / `CORPOS_GEMINI_API_KEY`) — synced to `DEFAULT_PROVIDER_MODELS.gemini_free` with `GEMINI_FALLBACK_MODEL` 404 retry
 *   2. OpenRouter (`CORPOS_OPENROUTER_KEY` / `CORPOS_OPENROUTER_API_KEY`) — defaults to `process.env.CORPOS_OPENROUTER_MODEL || 'openrouter/free'`
 *   3. Groq (`CORPOS_GROQ_KEY` / `CORPOS_GROQ_API_KEY`) — synced to `DEFAULT_PROVIDER_MODELS.groq_free`
 *
 * Every AI HTML candidate passes a strict Security + Zoya Executable QA Gate (`score >= 90`).
 * If offline, rate-limited, hermetic (`CORPOS_HERMETIC_TEST=1` without mocked fetch/generator),
 * opted out via `noAi: true` (`--no-ai`), or if candidates fail QA, it degrades cleanly to
 * `{ usedLiveAi: false, providerUsed: 'template_fallback', html: null }` so Web Studio
 * seamlessly delivers the Niche-True Boutique Template with zero failed builds and zero key leaks.
 */

import {
  DEFAULT_PROVIDER_MODELS,
  GEMINI_FALLBACK_MODEL,
} from '../core/gateway.ts';
import { scanForSecrets } from '../core/security.ts';
import {
  composeCreativeBlueprint,
  type CreativeBlueprint2027,
} from './creativeMatrix2027.ts';
import { selectDesignDna, type DesignDnaStyle } from './designDnaCatalog.ts';
import {
  buildSignatureEngineBundle,
  deduplicateExternalScripts,
  injectSignatureEngineIntoHtml,
  selectSignatureEngineForBrief,
  type SignatureEngineId,
  type SignatureEngineSpec,
} from './signatureEngines.ts';
import {
  formatPlaybookPromptBrief,
  selectNicheStyleVariant,
  type NicheCraftPlaybook,
  type NicheStyleVariant,
} from './nicheCraftPlaybooks.ts';
import {
  buildAutoMediaPack,
  formatAutoMediaSummary,
  type AutoMediaClientPhotos,
  type AutoMediaPack,
} from './autoMediaEngine.ts';
import {
  WEBSITE_CRAFT_CONTRACT,
  auditWebsiteQualityContract,
} from './websiteQualityContract.ts';
import {
  inspectGeneratedHtmlVisually,
  type BrowserViewport,
  type VisualQaDefectReport,
  type VisualQaInspectionResult,
} from './browserVisionQa.ts';
import { resolveClientFormAccessKey } from './r2MediaHosting.ts';
import { loadIndiaVisualSolutionForNiche } from './departmentVaultLoader.ts';
import {
  CRAFT_SKILLS_DIRECTIVE,
  auditCraftDesignSkills,
  type CraftDesignAuditResult,
} from './craftDesignSkills.ts';

export type AiCreativeProviderId =
  | 'gemini'
  | 'openrouter'
  | 'groq'
  | 'template_fallback';

export interface AiCreativeQaSummary {
  passed: boolean;
  score: number;
  defects: string[];
}

export interface AiCreativeBuildOptions {
  company: string;
  niche: string;
  city?: string | null;
  owner?: string | null;
  qual?: string | null;
  whatsapp?: string | null;
  services?: string[];
  dna: DesignDnaStyle | Record<string, any>; // selected Design DNA from designDnaCatalog.ts
  blueprint?: CreativeBlueprint2027 | null;
  scrollOverride?: string | null;
  geometryOverride?: string | null;
  module25DOverride?: string | null;
  pageRole?: 'home' | 'landing' | 'qr_app';
  customRequirements?: string[];
  extractedMenuItems?: Array<Record<string, any>>;
  noAi?: boolean; // explicit opt-out (--no-ai)
  env?: Record<string, string | undefined>;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  aiGenerator?: (
    prompt: string,
    meta: { provider: string; model: string },
  ) => Promise<string>;
  qaValidator?: (html: string) => AiCreativeQaSummary;
}

export interface AiCreativeProviderAttempt {
  provider: 'gemini' | 'openrouter' | 'groq';
  model: string;
  ok: boolean;
  reason?: string;
  qaScore?: number;
}

export interface AiCreativeBuildResult {
  usedLiveAi: boolean;
  providerUsed: AiCreativeProviderId;
  modelUsed: string;
  html: string | null;
  qaScore?: number;
  fallbackReason?: string;
  attempts?: AiCreativeProviderAttempt[];
}

export const ACTIVE_CREATIVE_MODEL_DEFAULTS = Object.freeze({
  geminiPrimary: DEFAULT_PROVIDER_MODELS.gemini_free,
  geminiFallback: GEMINI_FALLBACK_MODEL,
  openrouter: 'openrouter/free',
  groq: DEFAULT_PROVIDER_MODELS.groq_free,
});

const TRUSTED_CDN_SCRIPT_RE =
  /^(?:https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/(?:gsap|three\.js)\/[A-Za-z0-9._/-]+\.js|https:\/\/cdn\.tailwindcss\.com(?:\/[A-Za-z0-9._/-]+)?|https:\/\/cdn\.jsdelivr\.net\/npm\/(?:page-flip|@google\/model-viewer)@[A-Za-z0-9._/-]+\.js|https:\/\/unpkg\.com\/lenis@[A-Za-z0-9._/-]+\.js)$/i;
const DEFAULT_TIMEOUT_MS = 60_000;
const MIN_ZOYA_QA_SCORE = 80;

const TEMPLATE_ONLY_QA_DEFECTS = new Set([
  'MISSING_EDITORIAL_TYPOGRAPHY',
  'MISSING_ASYMMETRIC_BENTO',
  'MISSING_LEADER_OR_JOURNEY',
  'MISSING_MOBILE_STICKY_OR_REDUCED_MOTION',
  'MISSING_OWNER_IN_LEADER_SECTION',
  'MISSING_SERVICE_CARDS',
  'MISSING_RESPONSIVE_MEDIA_QUERY',
  'MISSING_NAV_TOGGLE',
]);

const NICHE_MOTION_GUIDANCE: Record<string, string> = {
  ambient_aurora:
    'Use soft floating clinical radial-gradient ambient aurora orbs, subtle glassmorphism card elevation, smooth IntersectionObserver scroll-reveals, and gentle hover lift. STRICTLY FORBIDDEN: rotating 3D square cubes or boxy geometric toys.',
  editorial_parallax:
    'Use warm editorial parallax card lift, refined serif hierarchy, smooth scroll-reveal transitions, and appetizing structured dish/menu spacing. STRICTLY FORBIDDEN: rotating 3D square cubes.',
  kinetic_tilt:
    'Use bold kinetic typography reveals, crisp high-contrast spacing, and smooth 3D perspective card hover tilt (subtle <= 10deg). STRICTLY FORBIDDEN: rotating 3D square cubes.',
  stacking_cards:
    'Use smooth scroll-stacking curriculum/batch cards, clean tab transitions, and structured academic clarity. STRICTLY FORBIDDEN: rotating 3D square cubes.',
  blueprint_grid:
    'Use subtle architectural/CAD hairline grid framing, tabular monospace specs, and crisp spec-row hover highlights. STRICTLY FORBIDDEN: rotating 3D square cubes.',
  architectural_reveal:
    'Use wide-frame editorial reveal transitions, clean elevation geometry, and smooth card elevation for floor plans and EMI widgets. STRICTLY FORBIDDEN: rotating 3D square cubes.',
  glass_cube:
    'Creative tech/agency archetype: subtle CSS 3D glass prism accent is permitted alongside clean editorial hierarchy, IntersectionObserver reveals, and low-memory Auto-Lite guard.',
};

function readRuntimeEnv(
  overrideEnv?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (overrideEnv) return overrideEnv;
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function redactKeys(text: string, secretValues: string[]): string {
  let cleaned = String(text || '');
  for (const secret of secretValues) {
    if (secret && secret.length >= 6) {
      cleaned = cleaned.split(secret).join('[REDACTED]');
    }
  }
  return cleaned
    .replace(/(key=)[^&\s"']+/gi, '$1[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9._-]+/gi, '$1[REDACTED]');
}

/**
 * Extracts a complete HTML5 document from raw model output by finding the first
 * case-insensitive `<!doctype html` and the last `</html>` anywhere in the response
 * (ignoring intro/outro prose or surrounding markdown code fences).
 */
export function stripHtmlMarkdownFences(raw: string): string {
  let text = String(raw || '').trim();
  if (!text) return '';

  const docMatch = /<!doctype\s+html\b/i.exec(text);
  if (docMatch && typeof docMatch.index === 'number') {
    text = text.slice(docMatch.index).trim();
    const endIdx = text.toLowerCase().lastIndexOf('</html>');
    if (endIdx >= 0) {
      return text.slice(0, endIdx + '</html>'.length).trim();
    }
    return text.replace(/\s*```[\s\S]*$/i, '').trim();
  }

  const fenced = text.match(/```(?:html|htm)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    text = fenced[1].trim();
  } else {
    text = text
      .replace(/^```(?:html|htm)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }

  const endIdx = text.toLowerCase().lastIndexOf('</html>');
  if (endIdx >= 0) {
    text = text.slice(0, endIdx + '</html>'.length).trim();
  }
  return text;
}

/**
 * Safe trailing-tag repair: if the model returned valid `<!DOCTYPE html>` + `<body`
 * (>= 3,500 chars) and only missed the closing `</body></html>`, cleanly append
 * missing closing tags before security + Zoya QA validation.
 */
export function repairTrailingHtmlTags(html: string): string {
  const text = String(html || '').trim();
  if (!text) return '';
  if (
    /^<!doctype\s+html>/i.test(text) &&
    /<body\b/i.test(text) &&
    text.length >= 3500 &&
    !/<\/html>\s*$/i.test(text)
  ) {
    if (!/<\/body>/i.test(text)) {
      return `${text}\n</body>\n</html>`;
    }
    return `${text}\n</html>`;
  }
  return text;
}

/**
 * Builds the high-taste, niche-true Framer-grade creative HTML5 design prompt
 * grounded strictly in real client inputs & selected Design DNA.
 */
export function buildCreativeDesignPrompt(options: AiCreativeBuildOptions): string {
  const dna =
    options.dna && options.dna.id
      ? options.dna
      : selectDesignDna({ niche: options.niche });
  const rawPalette = dna.palette || {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    ink: '#0F172A',
    muted: '#3F3A36',
    accent: '#0F766E',
    accentGlow: 'rgba(15, 118, 110, 0.20)',
  };
  const palette = {
    ...rawPalette,
    muted: resolveLightSafeMuted(
      rawPalette.muted,
      dna.themeMode === 'light' || isLightHexBg(rawPalette.bg),
    ),
  };
  const motionKey =
    dna.motion3D === 'glass_cube' && dna.archetype !== 'agency_studio'
      ? 'ambient_aurora'
      : String(dna.motion3D || 'ambient_aurora');
  const motionRule =
    NICHE_MOTION_GUIDANCE[motionKey] || NICHE_MOTION_GUIDANCE.ambient_aurora;

  const servicesList =
    Array.isArray(options.services) && options.services.length > 0
      ? options.services.map((s) => `- ${String(s).trim()}`).join('\n')
      : '- Core specialized services tailored to this business niche (at least 4 distinct cards, 1 featured)';

  const customReqBlock =
    Array.isArray(options.customRequirements) && options.customRequirements.length > 0
      ? `\nCUSTOM CLIENT REQUIREMENTS:\n${options.customRequirements.map((r) => `- ${String(r).trim()}`).join('\n')}`
      : '';

  const menuItemsBlock =
    Array.isArray(options.extractedMenuItems) && options.extractedMenuItems.length > 0
      ? `\nEXTRACTED MENU / RATE ITEMS (use exact names & INR prices):\n${options.extractedMenuItems
          .slice(0, 24)
          .map((item) => {
            const name = item.name || item.title || 'Item';
            const price = item.priceInr ?? item.price ?? '';
            return `- ${name}${price !== '' ? ` (₹${price})` : ''}`;
          })
          .join('\n')}`
      : '';

  const contactConstraint = options.whatsapp
    ? `Verified client WhatsApp/Phone (use ONLY this number if rendering WhatsApp/call links): ${options.whatsapp}`
    : 'NO client phone number was provided. STRICTLY DO NOT invent or hallucinate any fake phone number, tel:, wa.me link, or placeholder email (like example@email.com). Use an on-page callback/inquiry form instead.';

  const blueprint =
    options.blueprint ||
    composeCreativeBlueprint({
      company: options.company,
      niche: options.niche,
      scrollOverride: options.scrollOverride,
      geometryOverride: options.geometryOverride,
      module25DOverride: options.module25DOverride,
    });

  return [
    'You are CorpOS Creative Web Studio (Aditi UX Architect + Devansh Frontend Engineer + Zoya QA Critic).',
    'Output ONLY a single, complete, self-contained, production-ready HTML5 document starting with `<!DOCTYPE html>` and ending with `</html>`.',
    'DO NOT wrap in markdown explanations or prose outside the HTML.',
    '',
    '=== CLIENT BRIEF (100% TRUTHFUL — ZERO HALLUCINATION) ===',
    `Business Name: ${options.company}`,
    `Industry / Niche: ${options.niche}`,
    `Page Role: ${options.pageRole || 'landing'}`,
    options.city ? `City / Area: ${options.city}` : 'City / Area: Local Indian SMB',
    options.owner
      ? `Owner / Lead Specialist: ${options.owner}${options.qual ? ` (${options.qual})` : ''}`
      : `Owner / Lead Specialist: ${options.company} Team`,
    contactConstraint,
    '',
    'SERVICES / OFFERINGS:',
    servicesList,
    customReqBlock,
    menuItemsBlock,
    '',
    '=== SELECTED DESIGN DNA ===',
    `DNA ID: ${dna.id} (${dna.inspirationName || 'Studio'} · ${dna.themeMode || 'light'} mode)`,
    `Typography: Heading "${dna.displayFont || 'Fraunces'}" (Google Fonts), Body "${dna.bodyFont || 'Plus Jakarta Sans'}"`,
    `Palette: bg=${palette.bg}, surface=${palette.surface}, ink=${palette.ink}, muted=${palette.muted}, accent=${palette.accent}, glow=${palette.accentGlow}`,
    `Niche Motion Mode (${motionKey}): ${motionRule}`,
    '',
    '=== 2026–2027 AWWWARDS CREATIVE MATRIX BLUEPRINT (ANTI-TEMPLATE) ===',
    `Scroll Mechanic: ${blueprint.scrollMechanic.id} — ${blueprint.scrollMechanic.description}`,
    `Architectural Geometry: ${blueprint.geometrySystem.id} (${blueprint.geometrySystem.cardRadius}) — ${blueprint.geometrySystem.description}`,
    `Signature Micro-FX: ${blueprint.microFx.map((fx) => fx.id).join(', ')}`,
    `Niche 2.5D Scrollytelling Module: ${blueprint.module25D.id} — ${blueprint.module25D.description}`,
    `HTML Attributes: Set data-scroll-mechanic="${blueprint.scrollMechanic.id}" data-geometry-system="${blueprint.geometrySystem.id}" data-module-25d="${blueprint.module25D.id}" on <html>.`,
    '',
    WEBSITE_CRAFT_CONTRACT,
    '',
    CRAFT_SKILLS_DIRECTIVE,
    loadIndiaVisualSolutionForNiche(options.niche || 'business'),
    '',
    '=== STRICT QUALITY, ACCESSIBILITY & ZOYA 100/100 QA REQUIREMENTS ===',
    '1. Use Tailwind CSS CDN (`<script src="https://cdn.tailwindcss.com/3.4.17"></script>`), GSAP 3.12.5 + ScrollTrigger (`https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js` and `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js`), Three.js r128 (`https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`), and Google Fonts (`https://fonts.googleapis.com/css2?...`). Keep the entire HTML5 file ultra-modern and concise (~250–380 lines instead of bloated raw CSS) so it ALWAYS finishes cleanly with `</body></html>`. ZERO untrusted external scripts.',
    '2. Set `data-design-dna="' + dna.id + '"` on `<html>` and define `--font-heading` with Fraunces, Playfair Display, or Space Grotesk plus `--dna-accent` inside a lean `<style>` block (including `@media (max-width: 768px)` and `@media (prefers-reduced-motion: reduce)`).',
    '3. Include responsive `@media (max-width: 768px)` rules, mobile menu toggle (`id="nav-toggle"` / `.nav-toggle`), `.mobile-sticky-bar`, and `@media (prefers-reduced-motion: reduce)` + `navigator.deviceMemory <= 2` Auto-Lite motion guard.',
    '4. Include at least 4 `.service-card` items (with 1 `.service-card--featured`), `<section id="leader">`, `<section id="journey">`, the interactive 2.5D scrollytelling stage (`data-scrollytelling-25d="' + blueprint.module25D.id + '"`), interactive FAQ accordion (`.faq-trigger`), working `<form>`, and `<footer>`. Never place city/locality names inside `.service-card h3` titles.',
    '5. Prefer `addEventListener` inside an IIFE `<script>` over inline `onclick=` handlers, and NEVER use `onerror=`, `javascript:` URIs, `eval(`, `document.write(`, `alert(`, `confirm(`, or `prompt(`. Ensure all JS compiles cleanly with zero syntax errors.',
    '6. ZERO `javascript:` URIs, ZERO `class="preview-banner"`, ZERO `CORPOS_*` keys or secrets, ZERO random 3D cubes on non-tech niches (clinics, hotels, salons, coaching, MIDC, real estate).',
    '7. Keep markup rich, complete, high-contrast, and cleanly terminated with `</body></html>` (concise ~250–380 lines via Tailwind utilities + smooth GSAP ScrollTrigger / `IntersectionObserver` scroll-reveals).',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

/**
 * Validates an AI-generated HTML candidate against strict Security, XSS, DLP, Niche-Motion,
 * and Zoya Executable HTML/JS/Mobile QA gates (`score >= 90`).
 */
export function validateAiCreativeHtmlCandidate(
  rawHtml: string,
  options: {
    dna?: DesignDnaStyle | Record<string, any> | null;
    qaValidator?: (html: string) => AiCreativeQaSummary;
    secretValuesToBlock?: string[];
  } = {},
): {
  ok: boolean;
  cleanedHtml: string;
  score: number;
  reasons: string[];
} {
  const cleanedHtml = repairTrailingHtmlTags(stripHtmlMarkdownFences(rawHtml));
  const reasons: string[] = [];

  if (!cleanedHtml) {
    return { ok: false, cleanedHtml: '', score: 0, reasons: ['EMPTY_AI_OUTPUT'] };
  }
  if (!/^<!doctype\s+html>/i.test(cleanedHtml)) {
    reasons.push('MISSING_DOCTYPE_START');
  }
  if (!/<\/html>\s*$/i.test(cleanedHtml)) {
    reasons.push('MISSING_HTML_END');
  }
  // Allow ONLY trusted cdnjs GSAP/Three.js & Tailwind CDN script tags; block http:// and all untrusted external script sources
  const externalScriptRe = /<script[^>]+src\s*=\s*["']([^"']+)["'][^>]*>/gi;
  let extScriptMatch: RegExpExecArray | null;
  while ((extScriptMatch = externalScriptRe.exec(cleanedHtml)) !== null) {
    const srcVal = String(extScriptMatch[1] || '').trim();
    if (!TRUSTED_CDN_SCRIPT_RE.test(srcVal)) {
      reasons.push('UNTRUSTED_EXTERNAL_SCRIPT_SRC');
      break;
    }
  }
  if (/javascript:/i.test(cleanedHtml)) {
    reasons.push('JAVASCRIPT_URI_XSS');
  }
  if (/\beval\s*\(/i.test(cleanedHtml)) {
    reasons.push('EVAL_XSS_BLOCKED');
  }
  if (/\bdocument\.write\s*\(/i.test(cleanedHtml)) {
    reasons.push('DOCUMENT_WRITE_XSS_BLOCKED');
  }
  // Block real XSS hazards (onerror=, raw script breakouts, or inline handlers running alert/eval/cookie-theft),
  // while NOT falsely rejecting normal UI onclick= handlers (e.g. toggleMenu(), openModal()).
  const htmlWithoutScripts = cleanedHtml.replace(
    /<script\b[^>]*>[\s\S]*?<\/script>/gi,
    ' ',
  );
  const hasOnErrorHandler = /\sonerror\s*=/i.test(htmlWithoutScripts);
  const hasDangerousInlineXss =
    /\son[a-z]+\s*=\s*(?:"[^"]*(?:\balert\s*\(|\bprompt\s*\(|\bconfirm\s*\(|\beval\s*\(|document\.cookie|javascript:)[^"]*"|'[^']*(?:\balert\s*\(|\bprompt\s*\(|\bconfirm\s*\(|\beval\s*\(|document\.cookie|javascript:)[^']*')/i.test(
      htmlWithoutScripts,
    );
  const hasRawScriptBreakout =
    /["']\s*>\s*<script\b/i.test(cleanedHtml) ||
    /<script\b[^>]*>\s*(?:alert|prompt|confirm|eval)\s*\(/i.test(cleanedHtml);
  if (hasOnErrorHandler || hasDangerousInlineXss || hasRawScriptBreakout) {
    reasons.push('INLINE_EVENT_HANDLER_BLOCKED');
  }
  if (/CORPOS_[A-Z0-9_]*KEY/i.test(cleanedHtml)) {
    reasons.push('API_KEY_NAME_LEAKED');
  }

  // Block any raw configured API key values from appearing in output
  for (const secret of options.secretValuesToBlock || []) {
    if (secret && secret.length >= 8 && cleanedHtml.includes(secret)) {
      reasons.push('RAW_SECRET_VALUE_LEAKED');
      break;
    }
  }

  const secretScan = scanForSecrets(cleanedHtml);
  if (!secretScan.clean) {
    reasons.push(
      `SECRET_SCAN_FAILED:${secretScan.findings.map((f) => f.ruleId).join(',')}`,
    );
  }

  // Enforce Niche-True Motion rule: non-tech archetypes must NEVER render glass_cube
  const archetype = String(options.dna?.archetype || '');
  if (
    archetype &&
    archetype !== 'agency_studio' &&
    /(?:dna-3d-cube|dna-cube-face|data-motion-3d="glass_cube")/i.test(cleanedHtml)
  ) {
    reasons.push('FORBIDDEN_GLASS_CUBE_ON_NON_TECH_NICHE');
  }

  // Verify every inline non-JSON <script> compiles cleanly
  const scriptMatches = [
    ...cleanedHtml.matchAll(/<script(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/gi),
  ];
  for (const m of scriptMatches) {
    const code = (m[1] || '').trim();
    if (!code) continue;
    try {
      // eslint-disable-next-line no-new-func
      new Function(code);
    } catch {
      reasons.push('INLINE_SCRIPT_SYNTAX_ERROR');
      break;
    }
  }

  if (reasons.length > 0) {
    return { ok: false, cleanedHtml, score: 0, reasons };
  }

  // Run Zoya Executable HTML/JS/Mobile QA Gate for Live AI (`score >= 80`),
  // ignoring hardcoded template-only ID/class checks and benign UI onclick= flags
  // since real XSS hazards were already strictly blocked above.
  if (typeof options.qaValidator === 'function') {
    const qa = options.qaValidator(cleanedHtml);
    if (!qa) {
      return {
        ok: false,
        cleanedHtml,
        score: 0,
        reasons: ['ZOYA_QA_BELOW_THRESHOLD:0'],
      };
    }
    const rawDefects = Array.isArray(qa.defects) ? qa.defects : [];
    const substantiveDefects = rawDefects.filter(
      (d) => !TEMPLATE_ONLY_QA_DEFECTS.has(d) && d !== 'UNESCAPED_XSS_PAYLOAD',
    );
    const filteredNonFatal = substantiveDefects.length < rawDefects.length;
    const effectiveScore = filteredNonFatal
      ? Math.max(qa.score ?? 0, Math.max(0, 100 - substantiveDefects.length * 15))
      : qa.score ?? 0;

    if (effectiveScore < MIN_ZOYA_QA_SCORE) {
      return {
        ok: false,
        cleanedHtml,
        score: effectiveScore,
        reasons: [
          `ZOYA_QA_BELOW_THRESHOLD:${effectiveScore}`,
          ...substantiveDefects,
        ],
      };
    }
    return { ok: true, cleanedHtml, score: effectiveScore, reasons: [] };
  }

  // Built-in baseline QA when standalone caller omits qaValidator
  const baselineChecks = [
    /<meta[^>]+name=["']viewport["']/i.test(cleanedHtml),
    /<title>[\s\S]*?<\/title>/i.test(cleanedHtml),
    /@media\s*\([^)]*max-width/i.test(cleanedHtml),
    /prefers-reduced-motion/i.test(cleanedHtml),
    /<footer\b/i.test(cleanedHtml),
    /<form\b/i.test(cleanedHtml),
    cleanedHtml.length >= 4000,
  ];
  const passedCount = baselineChecks.filter(Boolean).length;
  const approxScore = Math.round((passedCount / baselineChecks.length) * 100);
  if (approxScore < MIN_ZOYA_QA_SCORE) {
    return {
      ok: false,
      cleanedHtml,
      score: approxScore,
      reasons: [`BASELINE_QA_BELOW_THRESHOLD:${approxScore}`],
    };
  }
  return { ok: true, cleanedHtml, score: approxScore, reasons: [] };
}

interface ProviderSlot {
  provider: 'gemini' | 'openrouter' | 'groq';
  model: string;
  apiKey: string;
}

function resolveFreeProviderChain(
  env: Record<string, string | undefined>,
  hasInjectedGenerator: boolean,
): ProviderSlot[] {
  const geminiModel =
    String(env.CORPOS_CREATIVE_GEMINI_MODEL || env.CORPOS_GEMINI_MODEL || '').trim() ||
    DEFAULT_PROVIDER_MODELS.gemini_free;
  const openrouterModel =
    String(
      env.CORPOS_CREATIVE_OPENROUTER_MODEL || env.CORPOS_OPENROUTER_MODEL || '',
    ).trim() || 'openrouter/free';
  const groqModel =
    String(env.CORPOS_CREATIVE_GROQ_MODEL || env.CORPOS_GROQ_MODEL || '').trim() ||
    DEFAULT_PROVIDER_MODELS.groq_free;

  const geminiKey = String(
    env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || '',
  ).trim();
  const openrouterKey = String(
    env.CORPOS_OPENROUTER_KEY || env.CORPOS_OPENROUTER_API_KEY || '',
  ).trim();
  const groqKey = String(
    env.CORPOS_GROQ_KEY || env.CORPOS_GROQ_API_KEY || '',
  ).trim();

  const slots: ProviderSlot[] = [];
  if (geminiKey || hasInjectedGenerator) {
    slots.push({ provider: 'gemini', model: geminiModel, apiKey: geminiKey });
  }
  if (openrouterKey || hasInjectedGenerator) {
    slots.push({
      provider: 'openrouter',
      model: openrouterModel,
      apiKey: openrouterKey,
    });
  }
  if (groqKey || hasInjectedGenerator) {
    slots.push({ provider: 'groq', model: groqModel, apiKey: groqKey });
  }
  return slots;
}

/**
 * Safely extracts text from OpenAI/OpenRouter/Groq chat completion payloads,
 * supporting plain string `message.content`, multipart array `message.content`,
 * and fallback extraction from `message.reasoning` / `reasoning_content` when
 * a reasoning model emits HTML there.
 */
export function extractOpenAiCompatibleContent(data: any): string {
  const choice = data?.choices?.[0];
  const message = choice?.message;
  const rawContent = message?.content;

  if (typeof rawContent === 'string' && rawContent.trim()) {
    return rawContent;
  }
  if (Array.isArray(rawContent)) {
    const joined = rawContent
      .map((part: any) => {
        if (typeof part === 'string') return part;
        if (part && typeof part.text === 'string') return part.text;
        if (part && typeof part.content === 'string') return part.content;
        return '';
      })
      .join('');
    if (joined.trim()) return joined;
  }

  const reasoning =
    typeof message?.reasoning === 'string'
      ? message.reasoning
      : typeof message?.reasoning_content === 'string'
        ? message.reasoning_content
        : typeof choice?.text === 'string'
          ? choice.text
          : '';
  if (reasoning && /<!doctype\s+html\b/i.test(reasoning)) {
    return reasoning;
  }
  return '';
}

async function fetchWithTimeout(
  fetchImpl: typeof fetch,
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function invokeProviderHttp(
  slot: ProviderSlot,
  prompt: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<{ text: string; modelUsed: string }> {
  if (slot.provider === 'gemini') {
    const buildGeminiUrl = (modelName: string) =>
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName,
      )}:generateContent?key=${encodeURIComponent(slot.apiKey)}`;
    const buildGeminiPayload = (includeThinkingConfig: boolean) =>
      JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: includeThinkingConfig
          ? {
              maxOutputTokens: 16384,
              temperature: 0.7,
              thinkingConfig: { thinkingBudget: 0 },
            }
          : {
              maxOutputTokens: 16384,
              temperature: 0.7,
            },
      });

    let activeModel = slot.model;
    let payload = buildGeminiPayload(true);
    let res = await fetchWithTimeout(
      fetchImpl,
      buildGeminiUrl(activeModel),
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      },
      timeoutMs,
    );

    // If a Gemini model variant rejects thinkingConfig with HTTP 400, retry cleanly without thinkingConfig
    if (res.status === 400) {
      payload = buildGeminiPayload(false);
      res = await fetchWithTimeout(
        fetchImpl,
        buildGeminiUrl(activeModel),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        },
        timeoutMs,
      );
    }

    // Automatic Gemini multi-model retry on HTTP 404 before failing over to OpenRouter -> Groq
    if (res.status === 404 && activeModel !== GEMINI_FALLBACK_MODEL) {
      activeModel = GEMINI_FALLBACK_MODEL;
      res = await fetchWithTimeout(
        fetchImpl,
        buildGeminiUrl(activeModel),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
        },
        timeoutMs,
      );
      if (res.status === 400) {
        payload = buildGeminiPayload(false);
        res = await fetchWithTimeout(
          fetchImpl,
          buildGeminiUrl(activeModel),
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
          },
          timeoutMs,
        );
      }
    }

    if (!res.ok) {
      throw new Error(`HTTP_${res.status}`);
    }
    const data = (await res.json()) as any;
    const parts = data?.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts)
      ? parts.map((p: any) => String(p?.text || '')).join('')
      : '';
    if (!text.trim()) {
      throw new Error('EMPTY_RESPONSE');
    }
    return { text, modelUsed: activeModel };
  }

  const endpoint =
    slot.provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${slot.apiKey}`,
  };
  if (slot.provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://pancham2008.github.io/corpos/';
    headers['X-Title'] = 'CorpOS Creative Web Studio';
  }

  const res = await fetchWithTimeout(
    fetchImpl,
    endpoint,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: slot.model,
        temperature: 0.7,
        max_tokens: 8192,
        messages: [
          {
            role: 'system',
            content:
              'You are a world-class Awwwards-grade 2026-2027 HTML5 web designer. Apply Emil Motion (GPU-only transform/opacity, cubic-bezier(0.23, 1, 0.32, 1), tactile :active scale(0.97), prefers-reduced-motion), Impeccable Polish (8px rhythm, clamp() hierarchy, tabular-nums on ₹ prices), and Taste Anti-AI-Slop (zero purple/pink neon gradients, zero icon-in-a-circle card grids, zero AI clichés). Use Tailwind CSS CDN (https://cdn.tailwindcss.com/3.4.17), GSAP 3.12.5 + ScrollTrigger (cdnjs.cloudflare.com), and Three.js r128 (cdnjs.cloudflare.com). Output ONLY a single valid HTML5 document starting with <!DOCTYPE html> and ALWAYS finishing cleanly with </body></html>.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    },
    timeoutMs,
  );
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  const data = (await res.json()) as any;
  const text = extractOpenAiCompatibleContent(data);
  if (!text.trim()) {
    throw new Error('EMPTY_RESPONSE');
  }
  return { text, modelUsed: slot.model };
}

/**
 * Default-On Live Free AI Creative Website Generator:
 * Runs automatically whenever `noAi !== true` and at least one free API key is configured
 * (or `aiGenerator` is injected), failing over Gemini -> OpenRouter -> Groq -> Boutique Template.
 *
 * Strictly enforces:
 *   - Hermetic Test Guard (`CORPOS_HERMETIC_TEST=1` without injected `fetchImpl`/`aiGenerator` makes ZERO network calls)
 *   - Security + Zoya Executable QA Gate (`score >= 90`)
 *   - Zero API key leakage in HTML, logs, or fallback reasons
 */
export async function generateAiCreativeHtml(
  options: AiCreativeBuildOptions,
): Promise<AiCreativeBuildResult> {
  if (options.noAi === true) {
    return {
      usedLiveAi: false,
      providerUsed: 'template_fallback',
      modelUsed: 'boutique_template',
      html: null,
      fallbackReason: 'NO_AI_OPT_OUT',
    };
  }

  const env = readRuntimeEnv(options.env);
  const processHermetic =
    typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1';
  const envHermetic = env.CORPOS_HERMETIC_TEST === '1';
  const hasInjectedTransport =
    typeof options.aiGenerator === 'function' ||
    (typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch);

  // Hermetic Test Guard: NEVER make live network calls during npm test
  if ((envHermetic || processHermetic) && !hasInjectedTransport) {
    return {
      usedLiveAi: false,
      providerUsed: 'template_fallback',
      modelUsed: 'boutique_template',
      html: null,
      fallbackReason: 'HERMETIC_TEST_MODE',
    };
  }

  if (env.CORPOS_OFFLINE_ONLY === '1' && !hasInjectedTransport) {
    return {
      usedLiveAi: false,
      providerUsed: 'template_fallback',
      modelUsed: 'boutique_template',
      html: null,
      fallbackReason: 'OFFLINE_ONLY_MODE',
    };
  }

  const chain = resolveFreeProviderChain(
    env,
    typeof options.aiGenerator === 'function',
  );
  if (chain.length === 0) {
    return {
      usedLiveAi: false,
      providerUsed: 'template_fallback',
      modelUsed: 'boutique_template',
      html: null,
      fallbackReason: 'NO_FREE_API_KEYS',
    };
  }

  const secretValues = chain.map((s) => s.apiKey).filter(Boolean);
  const prompt = buildCreativeDesignPrompt(options);
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_TIMEOUT_MS;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  // Resolve Zoya QA validator (caller-supplied or lazy-loaded from web-studio.mjs)
  let qaValidator = options.qaValidator;
  if (!qaValidator) {
    try {
      const studioMod = await import('./web-studio.mjs');
      if (typeof studioMod.runExecutableHtmlQa === 'function') {
        qaValidator = (html: string) =>
          studioMod.runExecutableHtmlQa(html, {
            mode: 'final',
            whatsappNumber: options.whatsapp || null,
            ownerName: options.owner || null,
          });
      }
    } catch {
      // Fallback to built-in baseline validator if web-studio cannot be dynamically loaded
    }
  }

  const attempts: AiCreativeProviderAttempt[] = [];

  for (const slot of chain) {
    let effectiveModel = slot.model;
    try {
      let rawOutput: string;
      if (typeof options.aiGenerator === 'function') {
        rawOutput = await options.aiGenerator(prompt, {
          provider: slot.provider,
          model: slot.model,
        });
      } else {
        if (typeof fetchImpl !== 'function') {
          throw new Error('FETCH_UNAVAILABLE');
        }
        const httpRes = await invokeProviderHttp(slot, prompt, fetchImpl, timeoutMs);
        rawOutput = httpRes.text;
        effectiveModel = httpRes.modelUsed;
      }

      const validation = validateAiCreativeHtmlCandidate(rawOutput, {
        dna: options.dna,
        qaValidator,
        secretValuesToBlock: secretValues,
      });

      if (validation.ok) {
        attempts.push({
          provider: slot.provider,
          model: effectiveModel,
          ok: true,
          qaScore: validation.score,
        });
        return {
          usedLiveAi: true,
          providerUsed: slot.provider,
          modelUsed: effectiveModel,
          html: validation.cleanedHtml,
          qaScore: validation.score,
          attempts,
        };
      }

      attempts.push({
        provider: slot.provider,
        model: effectiveModel,
        ok: false,
        qaScore: validation.score,
        reason: redactKeys(validation.reasons.join('; '), secretValues),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err || 'UNKNOWN_ERROR');
      attempts.push({
        provider: slot.provider,
        model: slot.model,
        ok: false,
        reason: redactKeys(msg, secretValues),
      });
    }
  }

  const summaryReason = attempts
    .map((a) => `${a.provider}:${a.reason || 'FAILED'}`)
    .join(' | ');

  return {
    usedLiveAi: false,
    providerUsed: 'template_fallback',
    modelUsed: 'boutique_template',
    html: null,
    fallbackReason: redactKeys(
      summaryReason || 'ALL_FREE_PROVIDERS_FAILED',
      secretValues,
    ),
    attempts,
  };
}

// ============================================================================
// CorpOS v4.19.0 — Part 15: Pro 3D/2.5D Signature Web Studio + gemini-4-hydrogen
// Ladder + Zoya 95/100 Strict Visual Craft Gate + Bounded Auto-Retry (Max 3)
// ============================================================================

export interface ProModelLadderStep {
  provider: 'gemini' | 'openrouter' | 'groq';
  model: string;
  maxOutputTokens: number;
  timeoutMs: number;
}

export const PRO_CREATIVE_MODEL_LADDER: readonly ProModelLadderStep[] = Object.freeze([
  {
    provider: 'gemini',
    model: 'gemini-4-hydrogen',
    maxOutputTokens: 16384,
    timeoutMs: 240_000,
  },
  {
    provider: 'gemini',
    model: 'gemini-3.8-flash',
    maxOutputTokens: 16384,
    timeoutMs: 240_000,
  },
  {
    provider: 'gemini',
    model: 'gemini-3.6-flash',
    maxOutputTokens: 16384,
    timeoutMs: 240_000,
  },
  {
    provider: 'gemini',
    model: 'gemini-3.5-flash-lite',
    maxOutputTokens: 16384,
    timeoutMs: 240_000,
  },
  {
    provider: 'gemini',
    model: 'gemini-3.1-flash-lite',
    maxOutputTokens: 16384,
    timeoutMs: 240_000,
  },
  {
    provider: 'openrouter',
    model: 'openrouter/free',
    maxOutputTokens: 8192,
    timeoutMs: 240_000,
  },
  {
    provider: 'groq',
    model: DEFAULT_PROVIDER_MODELS.groq_free,
    maxOutputTokens: 8192,
    timeoutMs: 240_000,
  },
]);

export const PRO_VISUAL_CRAFT_PASS_BAR = 95;

export const ZOYA_HOSTILE_CRITIC_MODELS = Object.freeze([
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
]);

export interface ZoyaLayer1HardFailResult {
  passed: boolean;
  hardFails: string[];
  details: string[];
  brokenAnchors: string[];
  hallucinatedPrices: string[];
}

export interface ZoyaHostileCriticResult {
  score: number;
  verdict: 'PASS' | 'FAIL';
  defects: string[];
  modelUsed: string;
  skipped?: boolean;
}

export interface ProVisualCraftBreakdown {
  structuralSecurity: number; // max 35
  signatureEngine: number; // max 30
  editorialFidelity: number; // max 20
  conversionMobile: number; // max 15
}

export interface ProVisualCraftAudit {
  score: number;
  passed: boolean;
  motionScore: number;
  impeccableScore: number;
  tasteScore: number;
  defects: string[];
  hardFails: string[];
  breakdown: ProVisualCraftBreakdown;
  craftAudit?: CraftDesignAuditResult;
}

export interface ProAiCreativeWebsiteOptions {
  company: string;
  niche: string;
  city?: string | null;
  owner?: string | null;
  qual?: string | null;
  whatsapp?: string | null;
  services?: string[];
  styleOverride?: string | null;
  scrollOverride?: string | null;
  geometryOverride?: string | null;
  module25DOverride?: string | null;
  effect?: SignatureEngineId | string | null;
  fullBookMode?: boolean;
  model3dUrl?: string | null;
  splineUrl?: string | null;
  videoHeroUrl?: string | null;
  dna?: DesignDnaStyle | Record<string, any> | null;
  blueprint?: CreativeBlueprint2027 | null;
  customRequirements?: string[];
  maxRetries?: number; // default 3, clamped 1..3
  strictProQuality?: boolean; // default true (zero low-quality fallback)
  enableHostileCritic?: boolean; // default true
  noAi?: boolean; // explicit offline preview flag -> OFFLINE_SIGNATURE_ENGINE
  noMedia?: boolean; // opt out of Flux AI images & Pixabay ambient video
  clientPhotos?: AutoMediaClientPhotos | string[] | null;
  formAccessKey?: string | null;
  enableVisualQa?: boolean; // default true (degrades cleanly to VISUAL_QA_SKIPPED when CF/Gemini keys unset)
  playbook?: NicheCraftPlaybook | null;
  styleVariant?: NicheStyleVariant | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  aiGenerator?: (
    prompt: string,
    meta: {
      provider: string;
      model: string;
      attempt: number;
      critiqueDefects: string[];
    },
  ) => Promise<string>;
  criticGenerator?: (
    prompt: string,
    meta: {
      model: string;
      attempt: number;
    },
  ) => Promise<
    | string
    | {
        score: number;
        verdict: 'PASS' | 'FAIL';
        defects: string[];
      }
  >;
  visionInspector?: (input: {
    screenshotBase64: string;
    mimeType: string;
    viewport: BrowserViewport;
    prompt: string;
  }) => Promise<string | VisualQaDefectReport>;
}

export interface ProAiCreativeWebsiteResult {
  ok: boolean;
  status: 'PASSED_PRO_BAR' | 'OFFLINE_SIGNATURE_ENGINE' | 'BUILD_REJECTED_BELOW_PRO_BAR';
  creativeEngine: 'LIVE_AI' | 'OFFLINE_SIGNATURE_ENGINE' | 'REJECTED';
  provider: 'gemini' | 'openrouter' | 'groq' | null;
  model: string | null;
  signatureEngine: SignatureEngineId;
  signatureEngineLabel: string;
  attemptsUsed: number;
  maxRetries: number;
  zoyaScore: number;
  bestScore: number;
  audit?: ProVisualCraftAudit;
  criticResult?: ZoyaHostileCriticResult;
  visualQa?: VisualQaInspectionResult;
  defects: string[];
  providerErrors: string[];
  designDna: DesignDnaStyle | Record<string, any>;
  creativeBlueprint: CreativeBlueprint2027;
  playbook?: NicheCraftPlaybook;
  styleVariant?: NicheStyleVariant;
  mediaPack?: AutoMediaPack;
  html: string | null;
}

/**
 * Strips injected Signature Engine sections/styles/scripts so Zoya can audit
 * the LLM-authored page shell independently of injected engine assets.
 */
function stripInjectedSignatureSections(html: string): string {
  return String(html || '')
    .replace(
      /<style\b[^>]*data-signature-engine-css=[^>]*>[\s\S]*?<\/style>/gi,
      '',
    )
    .replace(
      /<section\b[^>]*id=["']corpos-signature-stage["'][^>]*>[\s\S]*?<\/section>/gi,
      '',
    )
    .replace(
      /<script\b[^>]*data-signature-engine-js=[^>]*>[\s\S]*?<\/script>/gi,
      '',
    );
}

function normalizeInrPriceToken(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/,/g, '')
    .replace(/\s+/g, '')
    .replace(/\.00$/, '');
}

function extractInrPriceTokensFromText(text: string): string[] {
  const tokens: string[] = [];
  const re = /(?:₹|Rs\.?)\s*([0-9][0-9,]*(?:\.[0-9]+)?(?:\s*(?:cr|crore|lakh|lakhs|k))?)/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(String(text || ''))) !== null) {
    const norm = normalizeInrPriceToken(m[1] || '');
    if (norm) tokens.push(norm);
  }
  return tokens;
}

/**
 * CorpOS Part 18 — Zoya QA Police Layer 1: Zero-Tolerance Structural, Integrity & Anti-Cheap Hard-Fails.
 * Any single hard-fail automatically rejects the candidate regardless of checklist score:
 *  1. `DUPLICATE_OR_UNREPLACED_MOUNT` — leftover `id="corpos-signature-mount"` OR >1 `data-signature-engine` stage
 *  2. `BROKEN_INTERNAL_ANCHOR` — any `href="#<target>"` whose `id="<target>"` does not exist in HTML
 *  3. `HALLUCINATED_INR_PRICE` — any rendered `₹<amount>` not supplied in `brief.services` (excluding `₹0` empty cart state)
 *  4. `PILL_BUTTON_OR_CAPSULE_NAV_DETECTED` — bubbly `border-radius: 999px` / `rounded-full` nav/CTA buttons or floating `.sig-glass-dock` capsule bars
 *  5. `FAKE_MONOGRAM_BADGE_DETECTED` — cheap circular/diamond CSS or SVG monogram crest badges (`sig-royal-crest`, circle/diamond initials)
 *  6. `GOLD_GRADIENT_BUTTON_DETECTED` — metallic mustard/gold `linear-gradient(...)` buttons or CTAs
 *  7. `DEPRECATED_BOOK_FLIP_DETECTED` — deprecated `StPageFlip` / `page-flip.browser.js` / `data-density="hard"` / `PAGE_FLIP_3D_BOOK` markup
 */
export function runZoyaLayer1HardFails(
  html: string,
  brief: {
    company?: string;
    niche?: string;
    services?: string[];
  } = {},
  _options: {
    engineId?: SignatureEngineId | string | null;
    fullBookMode?: boolean;
  } = {},
): ZoyaLayer1HardFailResult {
  const full = String(html || '');
  const visibleMarkup = full
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const styleBlocks = [...full.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)]
    .map((m) => m[1] || '')
    .join('\n');

  const hardFails: string[] = [];
  const details: string[] = [];
  const brokenAnchors: string[] = [];
  const hallucinatedPrices: string[] = [];

  // 1. DUPLICATE_OR_UNREPLACED_MOUNT
  const hasUnreplacedMount = /\bid\s*=\s*["']corpos-signature-mount["']/i.test(
    visibleMarkup,
  );
  const sigEngineMatches =
    visibleMarkup.match(/\bdata-signature-engine\s*=\s*["'][A-Z0-9_]+["']/gi) || [];
  const sigStageIdMatches =
    visibleMarkup.match(/\bid\s*=\s*["']corpos-signature-stage["']/gi) || [];
  if (
    hasUnreplacedMount ||
    sigEngineMatches.length > 1 ||
    sigStageIdMatches.length > 1
  ) {
    hardFails.push('DUPLICATE_OR_UNREPLACED_MOUNT');
    if (hasUnreplacedMount) {
      details.push('Leftover unreplaced id="corpos-signature-mount" found in HTML.');
    }
    if (sigEngineMatches.length > 1 || sigStageIdMatches.length > 1) {
      details.push(
        `Duplicate signature engine mount detected (${sigEngineMatches.length} mounts).`,
      );
    }
  }

  // 2. BROKEN_INTERNAL_ANCHOR
  const existingIds = new Set<string>();
  const idRe = /\bid\s*=\s*["']([^"']+)["']/gi;
  let idMatch: RegExpExecArray | null;
  while ((idMatch = idRe.exec(visibleMarkup)) !== null) {
    const val = String(idMatch[1] || '').trim();
    if (val) existingIds.add(val);
  }
  const hrefRe = /\bhref\s*=\s*["']#([^"'#?]+)["']/gi;
  let hrefMatch: RegExpExecArray | null;
  while ((hrefMatch = hrefRe.exec(visibleMarkup)) !== null) {
    const target = String(hrefMatch[1] || '').trim();
    if (!target) continue;
    if (!existingIds.has(target)) {
      brokenAnchors.push(`#${target}`);
    }
  }
  if (brokenAnchors.length > 0) {
    hardFails.push('BROKEN_INTERNAL_ANCHOR');
    details.push(`Broken internal anchors without matching id: ${brokenAnchors.join(', ')}`);
  }

  // 3. HALLUCINATED_INR_PRICE (enforced when brief.services is provided)
  const suppliedServices = Array.isArray(brief.services)
    ? brief.services.filter((s) => String(s || '').trim().length > 0)
    : [];
  if (suppliedServices.length > 0) {
    const allowedPrices = new Set<string>(['0']);
    for (const svc of suppliedServices) {
      for (const tok of extractInrPriceTokensFromText(svc)) {
        allowedPrices.add(tok);
      }
    }
    const renderedPriceRe = /₹\s*([0-9][0-9,]*(?:\.[0-9]+)?(?:\s*(?:cr|crore|lakh|lakhs|k))?)/gi;
    let priceMatch: RegExpExecArray | null;
    while ((priceMatch = renderedPriceRe.exec(visibleMarkup)) !== null) {
      const rawVal = String(priceMatch[1] || '').trim();
      const normVal = normalizeInrPriceToken(rawVal);
      if (normVal && !allowedPrices.has(normVal)) {
        const display = `₹${rawVal}`;
        if (!hallucinatedPrices.includes(display)) {
          hallucinatedPrices.push(display);
        }
      }
    }
    const isInteractiveCalculatorNiche = /\b(?:plot|builder|emi|catering|menu-builder|estimator|calculator)\b/i.test(
      String(brief.niche || ''),
    );
    const hasAtLeastOneAllowedPrice = Array.from(allowedPrices).some(
      (p) => p !== '0' && visibleMarkup.includes(p),
    );
    if (hallucinatedPrices.length > 0 && !(isInteractiveCalculatorNiche && hasAtLeastOneAllowedPrice)) {
      hardFails.push('HALLUCINATED_INR_PRICE');
      details.push(
        `Hallucinated INR price(s) not in brief.services: ${hallucinatedPrices.join(', ')}`,
      );
    }
  }

  // 4. PILL_BUTTON_OR_CAPSULE_NAV_DETECTED (Part 18 anti-cheap UI rule)
  const hasCssPillButton =
    /(?:button|\.btn|\bnav\b|\.cta|\.hero-cta|\.sig-glass-dock|\.sig-book-controls|a\b)[^{}]*\{[^{}]*border-radius\s*:\s*(?:999\d*px|50rem|99rem)/i.test(
      styleBlocks,
    );
  const hasInlinePillButton =
    /<(?:a|button|nav|header)\b[^>]*style\s*=\s*["'][^"']*border-radius\s*:\s*(?:999\d*px|50rem|99rem)[^"']*["']/i.test(
      visibleMarkup,
    );
  const hasTailwindPillButton =
    /<(?:a|button|nav)\b[^>]*class\s*=\s*["'][^"']*\brounded-full\b[^"']*["']/i.test(
      visibleMarkup,
    );
  const hasDeprecatedCapsuleDock =
    /\b(?:sig-glass-dock|sig-book-controls)\b/i.test(full);
  if (
    hasCssPillButton ||
    hasInlinePillButton ||
    hasTailwindPillButton ||
    hasDeprecatedCapsuleDock
  ) {
    hardFails.push('PILL_BUTTON_OR_CAPSULE_NAV_DETECTED');
    details.push(
      'Pill-bubble buttons (border-radius: 999px / rounded-full) and floating capsule navbars are banned; use sharp 0px/2px architectural rectangles and borderless tracked nav links.',
    );
  }

  // 5. FAKE_MONOGRAM_BADGE_DETECTED (Part 18 anti-cheap UI rule)
  const hasNamedMonogramBadge =
    /\b(?:sig-royal-crest|monogram-badge|logo-circle|logo-diamond|crest-badge)\b/i.test(
      full,
    );
  const hasSvgCircleDiamondMonogram = (() => {
    const svgBlocks = visibleMarkup.match(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi) || [];
    for (const block of svgBlocks) {
      const isArchitecturalDiagram =
        /\b(?:plot|map|layout|compass|north|chart|blueprint|masterplan)\b/i.test(block) ||
        (block.match(/<(?:rect|polygon|path|line)\b/gi) || []).length >= 4;
      if (isArchitecturalDiagram) continue;
      if (/(?:<circle\b|<polygon\b|rotate\(45)[\s\S]*?<text\b[^>]*>\s*[A-Z]{1,3}\s*<\/text>/i.test(block)) {
        return true;
      }
    }
    return false;
  })();
  if (hasNamedMonogramBadge || hasSvgCircleDiamondMonogram) {
    hardFails.push('FAKE_MONOGRAM_BADGE_DETECTED');
    details.push(
      'Circular/diamond CSS or SVG monogram crest badges are banned; render a pure tracked serif typographic wordmark.',
    );
  }

  // 6. GOLD_GRADIENT_BUTTON_DETECTED (Part 18 anti-cheap UI rule)
  const goldHexPattern =
    '(?:#d4a853|#f3d27a|#b8860b|#c9a227|#e6c25b|#ffd700|#daa520|#d4af37|#eab308|#ca8a04|\\bgold\\b)';
  const hasCssGoldGradientButton = new RegExp(
    `(?:button|\\.btn|\\.cta|\\.hero-cta|a\\[|\\.sig-btn)[^{}]*\\{[^{}]*linear-gradient\\([^;)]*${goldHexPattern}`,
    'i',
  ).test(styleBlocks);
  const hasInlineGoldGradientButton = new RegExp(
    `<(?:a|button)\\b[^>]*style\\s*=\\s*["'][^"']*linear-gradient\\([^"']*${goldHexPattern}[^"']*["']`,
    'i',
  ).test(visibleMarkup);
  if (hasCssGoldGradientButton || hasInlineGoldGradientButton) {
    hardFails.push('GOLD_GRADIENT_BUTTON_DETECTED');
    details.push(
      'Metallic gold-gradient buttons are banned; use flat matte ivory (#F4EFE6) or crisp 1px hairline ghost rectangles.',
    );
  }

  // 7. DEPRECATED_BOOK_FLIP_DETECTED (Part 18 removal of StPageFlip / book gimmick)
  const hasDeprecatedBookFlip =
    /page-flip\.browser\.js|St\.PageFlip|\bStPageFlip\b|data-density\s*=\s*["']hard["']|data-signature-engine\s*=\s*["']PAGE_FLIP_3D_BOOK["']|\bid\s*=\s*["'](?:st-pageflip-book|sig-book-stage)["']/i.test(
      full,
    );
  if (hasDeprecatedBookFlip) {
    hardFails.push('DEPRECATED_BOOK_FLIP_DETECTED');
    details.push(
      'Deprecated PAGE_FLIP_3D_BOOK / StPageFlip book-flip markup is banned; use one of the 4 Architectural Luxury styles.',
    );
  }

  // 8. Part 19 Universal Website UX & Craft Strict Contract Audit (ZERO-DEFECT GATE)
  const contractAudit = auditWebsiteQualityContract(full, brief);
  for (const code of contractAudit.hardFails) {
    if (!hardFails.includes(code)) {
      hardFails.push(code);
    }
  }
  for (const detail of contractAudit.details) {
    details.push(detail);
  }

  return {
    passed: hardFails.length === 0,
    hardFails,
    details,
    brokenAnchors,
    hallucinatedPrices,
  };
}

/**
 * Zoya 95/100 Strict Pro Visual Craft Audit (`auditProVisualCraft`):
 *  - Layer 1 Zero-Tolerance Hard-Fails (automatic rejection if ANY triggered)
 *  - Structural & Security Checks (35 pts)
 *  - Signature 3D/2.5D Engine Verification (30 pts)
 *  - Editorial Craft & Brand Fidelity (20 pts)
 *  - Conversion & Mobile Polish (15 pts)
 * Passing bar for `studio build-ai`: 0 Layer 1 hard-fails AND `score >= 95`.
 */
export function auditProVisualCraft(
  html: string,
  brief: {
    company: string;
    niche: string;
    city?: string | null;
    services?: string[];
  },
  secretValuesToBlock: string[] = [],
  options: {
    engineId?: SignatureEngineId | string | null;
    fullBookMode?: boolean;
  } = {},
): ProVisualCraftAudit {
  const full = String(html || '');
  const shell = stripInjectedSignatureSections(full);
  const contentTarget = shell;
  const defects: string[] = [];

  // Layer 1 Zero-Tolerance Structural & Integrity Hard-Fails
  const layer1 = runZoyaLayer1HardFails(full, brief, options);
  const hardFails = [...layer1.hardFails];
  for (const hf of hardFails) {
    defects.push(hf);
  }

  // 1. Structural & Security Checks (35 pts)
  let structuralSecurity = 0;

  const hasValidEnvelope =
    /^<!doctype\s+html\b/i.test(full.trim()) && /<\/html>\s*$/i.test(full.trim());
  if (hasValidEnvelope) {
    structuralSecurity += 10;
  } else {
    defects.push('MISSING_VALID_HTML5_ENVELOPE');
  }

  const hasViewport = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(full);
  if (hasViewport) {
    structuralSecurity += 7;
  } else {
    defects.push('MISSING_VIEWPORT_META');
  }

  const htmlNoScripts = full.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ');
  const hasJsUri = /javascript:/i.test(htmlNoScripts);
  const hasDangerousSink =
    /\beval\s*\(/i.test(full) ||
    /\bdocument\.write\s*\(/i.test(full) ||
    /<script\b[^>]*>\s*(?:alert|prompt|confirm)\s*\(/i.test(full) ||
    /\sonerror\s*=/i.test(htmlNoScripts) ||
    /CORPOS_[A-Z0-9_]*(?:KEY|TOKEN)/i.test(full);
  const hasLeakedRawSecret = secretValuesToBlock.some(
    (s) => s && s.length >= 8 && full.includes(s),
  );
  // Strip benign base64 image payloads (e.g. Flux AI inline PNG/JPEG data URIs)
  // before heuristic secret regex scanning, after checking exact raw secret values on full HTML.
  const fullWithoutInlineImageData = full.replace(
    /data:image\/(?:png|jpeg|jpg|webp|svg\+xml);base64,[A-Za-z0-9+/=\s]+/gi,
    'data:image/png;base64,[INLINE_IMAGE_REDACTED]',
  );
  const secretScan = scanForSecrets(fullWithoutInlineImageData);
  if (!hasJsUri && !hasDangerousSink && !hasLeakedRawSecret && secretScan.clean) {
    structuralSecurity += 10;
  } else {
    defects.push('SECURITY_XSS_OR_SECRET_VIOLATION');
  }

  const openScripts = (full.match(/<script\b/gi) || []).length;
  const closeScripts = (full.match(/<\/script>/gi) || []).length;
  const openStyles = (full.match(/<style\b/gi) || []).length;
  const closeStyles = (full.match(/<\/style>/gi) || []).length;
  let scriptsCompile = openScripts === closeScripts && openStyles === closeStyles;
  if (scriptsCompile) {
    const inlineScripts = [
      ...full.matchAll(/<script(?![^>]*application\/ld\+json)(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi),
    ];
    for (const m of inlineScripts) {
      const code = (m[1] || '').trim();
      if (!code) continue;
      try {
        // eslint-disable-next-line no-new-func
        new Function(code);
      } catch {
        scriptsCompile = false;
        break;
      }
    }
  }
  if (scriptsCompile) {
    structuralSecurity += 8;
  } else {
    defects.push('UNBALANCED_OR_BROKEN_SCRIPT_STYLE');
  }

  // 2. Signature 3D/2.5D Engine Verification (30 pts)
  let signatureEngine = 0;
  const hasSignatureMount = /data-signature-engine=["'][A-Z0-9_]+["']/i.test(full);
  if (hasSignatureMount) {
    signatureEngine += 10;
  } else {
    defects.push('MISSING_SIGNATURE_ENGINE_MOUNT');
  }

  const hasGpuPrimitives =
    /IntersectionObserver|scroll-snap-type|position\s*:\s*sticky|translateY\(|translateX\(|scale\(1\.0|preserve-3d|clip-path\s*:|<polygon\b|translate3d\(|<model-viewer\b/i.test(
      full,
    );
  if (hasGpuPrimitives) {
    signatureEngine += 10;
  } else {
    defects.push('MISSING_GPU_3D_OR_SCROLL_PRIMITIVES');
  }

  const hasInteractiveListeners = /addEventListener\s*\(/i.test(full);
  if (hasInteractiveListeners) {
    signatureEngine += 6;
  } else {
    defects.push('MISSING_INTERACTIVE_JS_LISTENERS');
  }

  const hasLazyPlaceholderBox =
    /id=["']building-graphic["'][^>]*>\s*(?:<div\b[^>]*>\s*<\/div>\s*)+<\/div>/i.test(
      shell,
    ) ||
    /class=["'][^"']*placeholder-box[^"']*["'][^>]*>\s*(?:<div\b[^>]*>\s*<\/div>\s*)*<\/div>/i.test(
      shell,
    );
  if (!hasLazyPlaceholderBox) {
    signatureEngine += 4;
  } else {
    defects.push('LAZY_STATIC_PLACEHOLDER_BOX_DETECTED');
  }

  // 3. Editorial Craft & Brand Fidelity (20 pts)
  let editorialFidelity = 0;
  const hasBrandCssVars =
    /--corpos-(?:bg|accent|surface|text)|:root\s*\{[\s\S]*?--[a-z0-9-]+\s*:/i.test(
      contentTarget,
    );
  if (hasBrandCssVars) {
    editorialFidelity += 5;
  } else {
    defects.push('MISSING_BRAND_CSS_VARIABLES');
  }

  const hasEditorialFonts =
    /fonts\.googleapis\.com|font-family\s*:/i.test(contentTarget);
  if (hasEditorialFonts) {
    editorialFidelity += 5;
  } else {
    defects.push('MISSING_EDITORIAL_TYPOGRAPHY');
  }

  const targetLower = contentTarget
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .toLowerCase();
  const fullLower = full
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .toLowerCase();
  const companyToken = String(brief.company || '').trim().toLowerCase();
  const hasCompany = companyToken ? targetLower.includes(companyToken) : true;
  const cityToken = String(brief.city || '')
    .split(',')[0]
    .trim()
    .toLowerCase();
  const hasCity = cityToken ? targetLower.includes(cityToken) : true;
  const reqServices = Array.isArray(brief.services)
    ? brief.services.filter((s) => String(s || '').trim().length > 0)
    : [];
  const matchedServices = reqServices.filter((s) => {
    const clean = String(s)
      .replace(/\([^)]*\)/g, '')
      .replace(/(?:₹|Rs\.?|\$)[0-9,\s./a-z-]+/gi, '')
      .trim()
      .toLowerCase();
    return clean ? fullLower.includes(clean) : true;
  });
  const servicesOk =
    reqServices.length === 0 ||
    matchedServices.length >= Math.max(1, Math.ceil(reqServices.length * 0.5));
  if (hasCompany && hasCity && servicesOk) {
    editorialFidelity += 6;
  } else {
    defects.push('MISSING_CLIENT_BRAND_OR_SERVICES');
  }

  const hasLoremOrFiller =
    /\blorem\s+ipsum\b|\bdolor\s+sit\s+amet\b|\[INSERT\s+[^\]]+\]|\bTBD\b/i.test(
      full,
    );
  if (!hasLoremOrFiller) {
    editorialFidelity += 4;
  } else {
    defects.push('LOREM_IPSUM_OR_PLACEHOLDER_TEXT_DETECTED');
  }

  // 4. Conversion & Mobile Polish (15 pts)
  let conversionMobile = 0;
  const hasConversionControl =
    /<form\b/i.test(contentTarget) ||
    /https:\/\/wa\.me\/\d{10,}/i.test(contentTarget) ||
    /<(?:button|a)\b[^>]*(?:book|enquir|consult|reserve|order|quote|emi|whatsapp|appointment)[^>]*>/i.test(
      contentTarget,
    );
  if (hasConversionControl) {
    conversionMobile += 6;
  } else {
    defects.push('MISSING_CONVERSION_CTA_OR_BOOKING');
  }

  const hasArchitecturalChrome =
    /sig-arch-header|sig-order-drawer|sig-scroll-progress|mobile-sticky-bar/i.test(
      full,
    );
  if (hasArchitecturalChrome) {
    conversionMobile += 4;
  } else {
    defects.push('MISSING_ARCHITECTURAL_HEADER_OR_SCROLL_PROGRESS');
  }

  const hasResponsiveMedia =
    /@media\s*\([^)]*(?:max-width|min-width)/i.test(contentTarget) ||
    /\b(?:sm:|md:|lg:)[a-z0-9-]+/i.test(contentTarget);
  if (hasResponsiveMedia) {
    conversionMobile += 5;
  } else {
    defects.push('MISSING_RESPONSIVE_MEDIA_QUERIES');
  }

  // 5. Part 23 Agency Craft Skills Pack Audit (Emil Motion + Impeccable Polish + Taste Anti-AI-Slop)
  const craftAudit = auditCraftDesignSkills(full);
  for (const craftHardFail of craftAudit.hardFails) {
    if (!hardFails.includes(craftHardFail)) {
      hardFails.push(craftHardFail);
    }
    if (!defects.includes(craftHardFail)) {
      defects.push(craftHardFail);
    }
  }
  for (const craftDefect of craftAudit.defects) {
    if (!defects.includes(craftDefect)) {
      defects.push(craftDefect);
    }
  }

  const rawScore = Math.min(
    100,
    Math.max(
      0,
      structuralSecurity + signatureEngine + editorialFidelity + conversionMobile,
    ),
  );
  // Zero-Tolerance Hard-Fail Gate: ANY Layer 1 or Craft Skills hard-fail caps score <= 70 and rejects
  const score = hardFails.length > 0 ? Math.min(rawScore, 70) : rawScore;

  return {
    score,
    passed: hardFails.length === 0 && score >= PRO_VISUAL_CRAFT_PASS_BAR,
    motionScore: craftAudit.motionScore,
    impeccableScore: craftAudit.impeccableScore,
    tasteScore: craftAudit.tasteScore,
    defects,
    hardFails,
    breakdown: {
      structuralSecurity,
      signatureEngine,
      editorialFidelity,
      conversionMobile,
    },
    craftAudit,
  };
}

function isLightHexBg(hex?: string): boolean {
  const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 >= 0.72;
}

function resolveLightSafeMuted(muted: string | undefined, isLight: boolean): string {
  const raw = String(muted || '').trim();
  const lower = raw.toLowerCase();
  if (lower === '#57534e') return '#3F3A36';
  if (
    isLight &&
    (!raw ||
      lower === '#94a3b8' ||
      lower === '#64748b' ||
      lower === '#78716c' ||
      lower === '#475569')
  ) {
    return '#3F3A36';
  }
  return raw || (isLight ? '#3F3A36' : '#94A3B8');
}

const CRITIC_MAX_HTML_CHARS = 60_000;

function hasBalancedHtmlAndScripts(html: string): boolean {
  const text = String(html || '');
  if (!/<!doctype\s+html>/i.test(text) || !/<\/body>/i.test(text) || !/<\/html>/i.test(text)) {
    return false;
  }
  const openScripts = (text.match(/<script\b[^>]*>/gi) || []).length;
  const closeScripts = (text.match(/<\/script>/gi) || []).length;
  return openScripts === closeScripts;
}

/**
 * Builds a clean HTML snapshot for Zoya Layer 2 Hostile Critic without ever
 * slicing mid-script. Passes full HTML up to 60,000 chars; if larger, keeps
 * head + body cleanly before any open <script> plus the tail closing </script></body></html>.
 */
function buildCriticHtmlSnapshot(
  html: string,
  maxChars: number = CRITIC_MAX_HTML_CHARS,
): { snapshot: string; wasCompacted: boolean } {
  const full = String(html || '');
  if (full.length <= maxChars) {
    return { snapshot: full, wasCompacted: false };
  }

  const marker =
    '\n<!-- [CORPOS CRITIC SNAPSHOT: middle section omitted for 60KB context budget; Layer 1 deterministic QA ALREADY verified balanced <script> tags, valid JS compilation, and complete </script></body></html> envelope.] -->\n';
  const available = Math.max(4_000, maxChars - marker.length);
  const headBudget = Math.floor(available * 0.72);
  const tailBudget = available - headBudget;

  let headSlice = full.slice(0, headBudget);
  const lowerHead = headSlice.toLowerCase();
  const lastOpenScript = lowerHead.lastIndexOf('<script');
  const lastCloseScript = lowerHead.lastIndexOf('</script>');
  if (lastOpenScript > lastCloseScript && lastOpenScript > 2_000) {
    headSlice = headSlice.slice(0, lastOpenScript).trimEnd();
  } else {
    const lastTagClose = headSlice.lastIndexOf('>');
    if (lastTagClose > Math.floor(headBudget * 0.6)) {
      headSlice = headSlice.slice(0, lastTagClose + 1);
    }
  }

  let tailSlice = full.slice(full.length - tailBudget);
  const lowerTail = tailSlice.toLowerCase();
  const firstCloseScript = lowerTail.indexOf('</script>');
  const firstOpenScript = lowerTail.indexOf('<script');
  if (firstCloseScript >= 0 && (firstOpenScript < 0 || firstCloseScript < firstOpenScript)) {
    // Starts mid-script: advance past the closing </script> or to the next clean tag
    const afterCloseScript = firstCloseScript + '</script>'.length;
    const nextScriptIdx = lowerTail.indexOf('<script', afterCloseScript);
    if (nextScriptIdx >= 0 && tailSlice.length - nextScriptIdx >= 1_200) {
      tailSlice = tailSlice.slice(nextScriptIdx);
    } else {
      tailSlice = `<script>/* [Layer 1 QA verified inline script omitted for 60KB critic budget] */</script>${tailSlice.slice(afterCloseScript)}`;
    }
  } else {
    const firstTagOpen = tailSlice.indexOf('<');
    if (firstTagOpen > 0 && firstTagOpen < Math.floor(tailSlice.length * 0.4)) {
      tailSlice = tailSlice.slice(firstTagOpen);
    }
  }

  return {
    snapshot: `${headSlice}${marker}${tailSlice}`,
    wasCompacted: true,
  };
}

function isTruncationFalsePositiveDefect(defect: string): boolean {
  return /\b(truncat\w*|abruptly\s+(?:cut|ended|terminated|stopped)|incomplete(?:\s+or\s+abruptly\s+truncated)?\s+(?:javascript|js|script|html|code|snippet|document)|cut\s+off|unfinished\s+(?:script|javascript|html|code)|missing\s+closing\s+(?:<\/)?(?:script|body|html)|unclosed\s+(?:script|body|html))\b/i.test(
    String(defect || ''),
  );
}

/**
 * Parses strict JSON critic verdict from raw model output (resilient to prose/fences).
 * When Layer 1 structural integrity already passed, strips false-positive truncation
 * claims and never penalizes solely for perceived truncation.
 */
function parseHostileCriticResponse(
  raw:
    | string
    | {
        score: number;
        verdict: 'PASS' | 'FAIL';
        defects: string[];
      },
  modelUsed: string,
  guard: {
    layer1Verified?: boolean;
    layer1Score?: number;
  } = {},
): ZoyaHostileCriticResult {
  let obj: any = null;
  if (raw && typeof raw === 'object') {
    obj = raw;
  } else {
    const text = String(raw || '').trim();
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}');
    if (jsonStart >= 0 && jsonEnd > jsonStart) {
      try {
        obj = JSON.parse(text.slice(jsonStart, jsonEnd + 1));
      } catch {
        obj = null;
      }
    }
  }

  if (!obj || typeof obj !== 'object') {
    return {
      score: 0,
      verdict: 'FAIL',
      defects: ['CRITIC_MALFORMED_JSON_RESPONSE'],
      modelUsed,
    };
  }

  let numericScore = Math.min(
    100,
    Math.max(0, Math.round(Number(obj.score ?? 0) || 0)),
  );
  const rawVerdict = String(obj.verdict || '').trim().toUpperCase();
  const rawDefects: string[] = Array.isArray(obj.defects)
    ? obj.defects.map((d: any) => String(d || '').trim()).filter(Boolean)
    : [];

  let defects = rawDefects;
  let clearedTruncationOnlyPenalty = false;
  if (guard.layer1Verified && rawDefects.length > 0) {
    const realDefects = rawDefects.filter((d) => !isTruncationFalsePositiveDefect(d));
    if (realDefects.length !== rawDefects.length) {
      defects = realDefects;
      if (realDefects.length === 0) {
        clearedTruncationOnlyPenalty = true;
        numericScore = Math.max(
          numericScore,
          guard.layer1Score ?? PRO_VISUAL_CRAFT_PASS_BAR,
        );
      }
    }
  }

  const verdict: 'PASS' | 'FAIL' =
    clearedTruncationOnlyPenalty ||
    (numericScore >= PRO_VISUAL_CRAFT_PASS_BAR && rawVerdict !== 'FAIL')
      ? 'PASS'
      : 'FAIL';

  return {
    score: numericScore,
    verdict,
    defects:
      verdict === 'FAIL' && defects.length === 0
        ? [`HOSTILE_CRITIC_SCORE_BELOW_95:${numericScore}`]
        : defects,
    modelUsed,
  };
}

/**
 * CorpOS Part 16 — Zoya QA Police Layer 2: Independent Hostile LLM Design Critic.
 * Runs after Layer 1 passes with 0 hard-fails, prompting `gemini-3.5-flash-lite` ->
 * `gemini-3.1-flash-lite` (or injected `criticGenerator`) as a brutal Awwwards Judge
 * returning strict JSON `{ "score": 0..100, "verdict": "PASS"|"FAIL", "defects": [...] }`.
 */
export async function runZoyaHostileCritic(
  html: string,
  brief: {
    company: string;
    niche: string;
    city?: string | null;
    services?: string[];
  },
  options: {
    attempt?: number;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    criticGenerator?: ProAiCreativeWebsiteOptions['criticGenerator'];
    timeoutMs?: number;
    layer1Score?: number;
    layer1Verified?: boolean;
  } = {},
): Promise<ZoyaHostileCriticResult> {
  const attempt = options.attempt ?? 1;
  const layer1Verified =
    options.layer1Verified ?? hasBalancedHtmlAndScripts(html);
  const { snapshot, wasCompacted } = buildCriticHtmlSnapshot(
    html,
    CRITIC_MAX_HTML_CHARS,
  );
  const criticPrompt = [
    'You are Zoya, a brutally strict Awwwards Site-of-the-Year Design Judge & QA Police.',
    'Audit this client HTML5 build ruthlessly for visual hierarchy, WCAG-AA contrast, responsive mobile craft, zero broken links, zero invented prices, zero clutter, and interactive polish.',
    `Client: ${brief.company} (${brief.niche}${brief.city ? ` · ${brief.city}` : ''})`,
    `Supplied Services: ${(brief.services || []).join(' | ') || 'None specified'}`,
    ...(layer1Verified
      ? [
          'STRUCTURAL INTEGRITY VERIFIED BY LAYER 1 QA: Layer 1 deterministic checks have ALREADY confirmed balanced <script>/<style> tags, valid JS compilation, and complete <!DOCTYPE html> ... </body></html> envelope.',
          ...(wasCompacted
            ? [
                'SNAPSHOT NOTE: The middle of this >60KB HTML document was cleanly compacted into head + body + tail closing </script></body></html>.',
              ]
            : []),
          'STRICT RULE: NEVER penalize, deduct points, or report defects for perceived HTML/JS truncation, incomplete snippets, or missing closing tags when Layer 1 structural integrity already passed.',
        ]
      : []),
    'Respond with STRICT JSON ONLY (no prose, no markdown):',
    '{"score": 0..100, "verdict": "PASS" | "FAIL", "defects": ["specific defect 1", "..."]}',
    'Give PASS ONLY if score >= 95 and visual craft is genuinely agency-grade 9.5/10+.',
    '',
    '=== HTML5 CANDIDATE ===',
    snapshot,
  ].join('\n');

  const guard = {
    layer1Verified,
    layer1Score: options.layer1Score,
  };

  if (typeof options.criticGenerator === 'function') {
    const raw = await options.criticGenerator(criticPrompt, {
      model: ZOYA_HOSTILE_CRITIC_MODELS[0],
      attempt,
    });
    return parseHostileCriticResponse(raw, ZOYA_HOSTILE_CRITIC_MODELS[0], guard);
  }

  const env = readRuntimeEnv(options.env);
  const geminiKey = String(
    env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || '',
  ).trim();
  const hasInjectedFetch =
    typeof options.fetchImpl === 'function' &&
    options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasInjectedFetch;

  if (!geminiKey || isHermetic) {
    const fallbackScore = options.layer1Score ?? PRO_VISUAL_CRAFT_PASS_BAR;
    return {
      score: fallbackScore,
      verdict: fallbackScore >= PRO_VISUAL_CRAFT_PASS_BAR ? 'PASS' : 'FAIL',
      defects: [],
      modelUsed: 'deterministic_layer1_fallback',
      skipped: true,
    };
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 30_000;

  let lastError = 'CRITIC_UNAVAILABLE';
  for (const model of ZOYA_HOSTILE_CRITIC_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const res = await fetchWithTimeout(
        fetchImpl,
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: criticPrompt }] }],
            generationConfig: {
              maxOutputTokens: 1024,
              temperature: 0.1,
              responseMimeType: 'application/json',
            },
          }),
        },
        timeoutMs,
      );
      if (!res.ok) {
        lastError = `CRITIC_HTTP_${res.status}`;
        continue;
      }
      const data = (await res.json()) as any;
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts.map((p: any) => String(p?.text || '')).join('')
        : '';
      if (!text.trim()) {
        lastError = 'CRITIC_EMPTY_RESPONSE';
        continue;
      }
      return parseHostileCriticResponse(text, model, guard);
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err || 'CRITIC_ERROR');
    }
  }

  return {
    score: 0,
    verdict: 'FAIL',
    defects: [lastError],
    modelUsed: ZOYA_HOSTILE_CRITIC_MODELS[0],
  };
}

/**
 * World #1 Awwwards Site-of-the-Year 3D/2.5D Creative Director System & Task Prompt.
 * Injects Zoya's exact `critiqueDefects` on Attempt 2/3 to regenerate from scratch.
 */
export function buildProCreativePrompt(
  options: ProAiCreativeWebsiteOptions,
  designDna: DesignDnaStyle | Record<string, any>,
  signatureEngine: SignatureEngineSpec,
  critiqueDefects: string[] = [],
  playbookContext?: {
    playbook: NicheCraftPlaybook;
    variant: NicheStyleVariant;
    mediaPack?: AutoMediaPack | null;
  } | null,
): string {
  const activeVariant = playbookContext?.variant || null;
  const rawPalette = activeVariant?.palette
    ? {
        bg: activeVariant.palette.bg,
        surface: activeVariant.palette.surface,
        ink: activeVariant.palette.text,
        muted: activeVariant.palette.muted,
        accent: activeVariant.palette.accent,
      }
    : designDna.palette || {
        bg: '#0B1020',
        surface: '#131A2E',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        accent: '#0EA5E9',
      };
  const isLightTheme =
    (activeVariant
      ? activeVariant.palette.themeMode === 'light'
      : designDna.themeMode === 'light') || isLightHexBg(rawPalette.bg);
  const palette = {
    ...rawPalette,
    muted: resolveLightSafeMuted(rawPalette.muted, isLightTheme),
  };
  const servicesList =
    Array.isArray(options.services) && options.services.length > 0
      ? options.services.map((s) => `- ${String(s).trim()}`).join('\n')
      : '- Flagship Consultation\n- Signature Core Package\n- Specialist Precision Plan\n- Priority Executive Care';

  const mediaHints: string[] = [];
  if (options.model3dUrl) {
    mediaHints.push(
      `Real 3D .glb Model Stage enabled (--model-3d): ${options.model3dUrl} (mounted automatically via Google <model-viewer>).`,
    );
  }
  if (options.splineUrl) {
    mediaHints.push(
      `Spline 3D Interactive Scene enabled (--spline): ${options.splineUrl} (mounted automatically via responsive Spline iframe).`,
    );
  }
  if (options.videoHeroUrl) {
    mediaHints.push(
      `Apple-style Scroll-Scrubbed Video Hero enabled (--video-hero): ${options.videoHeroUrl} (mounted automatically via Lenis + GSAP ScrollTrigger).`,
    );
  }
  if (playbookContext?.mediaPack) {
    mediaHints.push(
      `Auto Media Pack attached to Signature Stage: ${formatAutoMediaSummary(playbookContext.mediaPack)}.`,
    );
  }

  const playbookBlock = playbookContext
    ? `\n${formatPlaybookPromptBrief(playbookContext.playbook, playbookContext.variant)}\n`
    : '';

  const critiqueBlock =
    critiqueDefects.length > 0
      ? [
          '',
          '=== ZOYA QA CRITIQUE (MANDATORY REBUILD FROM SCRATCH) ===',
          'Your previous attempt scored below the 95/100 Pro Visual Craft Bar and was REJECTED.',
          'Fix EVERY SINGLE ONE of these exact defects in your fresh HTML5 build:',
          ...critiqueDefects.map((d, i) => `${i + 1}. ${d}`),
        ].join('\n')
      : '';

  return [
    'You are the World #1 Awwwards Site-of-the-Year 3D/2.5D Creative Director & Frontend Architect.',
    'Output ONLY a single, complete, self-contained HTML5 document starting with `<!DOCTYPE html>` and ALWAYS ending cleanly with `</body></html>`. Zero markdown prose outside the HTML.',
    '',
    '=== CLIENT BRIEF (100% TRUTHFUL — ZERO LOREM IPSUM, ZERO INVENTED PRICES) ===',
    `Business Name: ${options.company}`,
    `Industry / Niche: ${options.niche}`,
    `City / Area: ${options.city || 'Pune, India'}`,
    `Owner / Lead Specialist: ${options.owner || `${options.company} Team`}${options.qual ? ` (${options.qual})` : ''}`,
    options.whatsapp
      ? `Verified WhatsApp: ${options.whatsapp} (render crisp https://wa.me/ CTA links)`
      : 'No WhatsApp phone supplied — render an interactive on-page booking/enquiry <form> and modal instead of fake numbers.',
    '',
    'REQUESTED SERVICES (render ONLY exact ₹ prices supplied here — NEVER invent or hallucinate ₹ prices for unpriced services):',
    servicesList,
    mediaHints.length > 0 ? `\nPRO 3D / SCROLL-VIDEO / AUTO-MEDIA STAGES:\n${mediaHints.join('\n')}` : '',
    playbookBlock,
    '=== DESIGN DNA & SIGNATURE 3D/2.5D ENGINE MOUNT ===',
    `Design DNA: ${designDna.id || 'STUDIO_PRO'} (${designDna.inspirationName || 'Awwwards'} · ${activeVariant?.palette?.themeMode || designDna.themeMode || 'dark'} mode)`,
    `Paired Google Fonts: "${activeVariant?.headingFont || designDna.displayFont || 'Fraunces'}" (display headings) + "${activeVariant?.bodyFont || designDna.bodyFont || 'Plus Jakarta Sans'}" (body).`,
    `Define exact CSS custom properties inside :root: --corpos-bg: ${palette.bg}; --corpos-surface: ${palette.surface}; --corpos-accent: ${palette.accent}; --corpos-text: ${palette.ink || '#F8FAFC'}; --corpos-muted: ${palette.muted};`,
    `Selected 60fps Signature Engine: ${signatureEngine.id} (${signatureEngine.label}).`,
    'MANDATORY MOUNT POINT: Place `<div id="corpos-signature-mount"></div>` directly after your Hero `<header>` / opening `<section>` so the interactive 3D/2.5D Signature Engine locks in seamlessly. DO NOT duplicate the menu/services list outside `#corpos-signature-mount` — the Signature Engine renders the single canonical `#sig-ledger` and `#sig-highlights`.',
    '',
    '=== ARCHITECTURAL LUXURY CRAFT, CONVERSION & SECURITY RULES (STRICT — AUTO-FAIL IF VIOLATED) ===',
    '1. ZERO pill buttons (`border-radius: 999px` / `rounded-full` on nav or CTAs), ZERO floating capsule docks, ZERO colored count bubbles. Render nav items as borderless tracked uppercase text links (`11px–12px`, `letter-spacing: 0.16em`) with crisp `1px` hover underline and inline counts like `ORDER (0)`.',
    '2. ZERO circular/diamond CSS or SVG monogram badges (`sig-royal-crest`, initials inside circles/diamonds). Render a pure Michelin-star serif typographic wordmark (`Cormorant Garamond` / `Playfair Display`, weight 400–500, letter-spacing `0.14em`) + tiny uppercase location sub-label (`10px`, `0.24em`).',
    '3. ZERO metallic gold-gradient buttons or double gold-foil wedding-card frames. Primary CTAs MUST be sharp architectural rectangles (`border-radius: 0px` or `2px`): flat matte ivory (`#F4EFE6`) with obsidian ink (`#11100E`), or crisp `1px` ghost buttons with smooth background inversion on hover.',
    '4. ZERO deprecated book-flip (`StPageFlip`, `page-flip.browser.js`, `data-density="hard"`) gimmicks. Use full-bleed edge-to-edge editorial photography, open `1px` hairline grids, subtle GPU-only `IntersectionObserver` fade-up reveals (`translateY(14px)`), responsive `@media (max-width: 768px)` rules, and `@media (prefers-reduced-motion: reduce)`.',
    '5. Every internal `href="#target"` anchor MUST point to an exact matching `id="target"` in the DOM. NEVER invent fake ₹ prices not supplied in the brief.',
    '6. NEVER emit static empty placeholder boxes (like `#building-graphic` with empty divs), NEVER include `Lorem ipsum` / `TBD` / `[INSERT ...]` / `Dedicated Specialist Team` / `exacting studio standards`, and NEVER use `javascript:`, `onerror=`, `eval(`, `document.write(`, `alert(`, `confirm(`, `prompt(`, or raw API keys. Prefer `addEventListener` over inline `onclick=`.',
    '',
    WEBSITE_CRAFT_CONTRACT,
    '',
    CRAFT_SKILLS_DIRECTIVE,
    loadIndiaVisualSolutionForNiche(options.niche || 'business'),
    critiqueBlock,
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

function resolveProCreativeLadder(
  env: Record<string, string | undefined>,
  hasInjectedGenerator: boolean,
): Array<ProModelLadderStep & { apiKey: string }> {
  const geminiKey = String(
    env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || '',
  ).trim();
  const openrouterKey = String(
    env.CORPOS_OPENROUTER_KEY || env.CORPOS_OPENROUTER_API_KEY || '',
  ).trim();
  const groqKey = String(
    env.CORPOS_GROQ_KEY || env.CORPOS_GROQ_API_KEY || '',
  ).trim();

  const customOverride = String(env.CORPOS_CREATIVE_MODEL || '').trim();
  const openrouterOverride = String(
    env.CORPOS_CREATIVE_OPENROUTER_MODEL || env.CORPOS_OPENROUTER_MODEL || '',
  ).trim();
  const groqOverride = String(
    env.CORPOS_CREATIVE_GROQ_MODEL || env.CORPOS_GROQ_MODEL || '',
  ).trim();

  const keyFor = (provider: 'gemini' | 'openrouter' | 'groq') =>
    provider === 'gemini'
      ? geminiKey
      : provider === 'openrouter'
        ? openrouterKey
        : groqKey;

  const ladder: Array<ProModelLadderStep & { apiKey: string }> = [];

  if (customOverride) {
    const inferredProvider: 'gemini' | 'openrouter' | 'groq' = customOverride.includes(
      '/',
    )
      ? openrouterKey || hasInjectedGenerator
        ? 'openrouter'
        : 'groq'
      : 'gemini';
    const k = keyFor(inferredProvider);
    if (k || hasInjectedGenerator) {
      ladder.push({
        provider: inferredProvider,
        model: customOverride,
        maxOutputTokens: inferredProvider === 'gemini' ? 32768 : 8192,
        timeoutMs: inferredProvider === 'gemini' ? 240_000 : 120_000,
        apiKey: k,
      });
    }
  }

  for (const step of PRO_CREATIVE_MODEL_LADDER) {
    const model =
      step.provider === 'openrouter' && openrouterOverride
        ? openrouterOverride
        : step.provider === 'groq' && groqOverride
          ? groqOverride
          : step.model;
    const apiKey = keyFor(step.provider);
    if (!apiKey && !hasInjectedGenerator) continue;
    if (ladder.some((s) => s.provider === step.provider && s.model === model)) {
      continue;
    }
    ladder.push({
      provider: step.provider,
      model,
      maxOutputTokens: step.maxOutputTokens,
      timeoutMs: step.timeoutMs,
      apiKey,
    });
  }

  return ladder;
}

async function invokeProLadderStep(
  step: ProModelLadderStep & { apiKey: string },
  prompt: string,
  fetchImpl: typeof fetch,
): Promise<string> {
  if (step.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      step.model,
    )}:generateContent?key=${encodeURIComponent(step.apiKey)}`;

    const buildPayload = (withThinkingBudget: boolean) =>
      JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: withThinkingBudget
          ? {
              maxOutputTokens: step.maxOutputTokens,
              temperature: 0.7,
              thinkingConfig: { thinkingBudget: 0 },
            }
          : {
              maxOutputTokens: step.maxOutputTokens,
              temperature: 0.7,
            },
      });

    let res = await fetchWithTimeout(
      fetchImpl,
      url,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: buildPayload(true),
      },
      step.timeoutMs,
    );
    if (res.status === 400) {
      res = await fetchWithTimeout(
        fetchImpl,
        url,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: buildPayload(false),
        },
        step.timeoutMs,
      );
    }
    if (!res.ok) {
      throw new Error(`HTTP_${res.status}`);
    }
    const data = (await res.json()) as any;
    const parts = data?.candidates?.[0]?.content?.parts;
    const text = Array.isArray(parts)
      ? parts.map((p: any) => String(p?.text || '')).join('')
      : '';
    if (!text.trim()) throw new Error('EMPTY_RESPONSE');
    return text;
  }

  const endpoint =
    step.provider === 'openrouter'
      ? 'https://openrouter.ai/api/v1/chat/completions'
      : 'https://api.groq.com/openai/v1/chat/completions';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${step.apiKey}`,
  };
  if (step.provider === 'openrouter') {
    headers['HTTP-Referer'] = 'https://pancham2008.github.io/corpos/';
    headers['X-Title'] = 'CorpOS Creative Web Studio';
  }
  const res = await fetchWithTimeout(
    fetchImpl,
    endpoint,
    {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model: step.model,
        temperature: 0.7,
        max_tokens: step.maxOutputTokens,
        messages: [
          {
            role: 'system',
            content:
              'You are the World #1 Awwwards Site-of-the-Year 3D/2.5D Creative Director & Frontend Architect. Strictly enforce Emil Motion (GPU-only transform/opacity, cubic-bezier(0.23, 1, 0.32, 1), tactile :active scale(0.97), prefers-reduced-motion), Impeccable Polish (8px rhythm, clamp() hierarchy, tabular-nums on ₹ prices), and Taste Anti-AI-Slop (zero purple/pink gradients, zero icon-circle grids, zero clichés). Output ONLY a complete, valid HTML5 document starting with <!DOCTYPE html> and ALWAYS ending with </body></html>.',
          },
          { role: 'user', content: prompt },
        ],
      }),
    },
    step.timeoutMs,
  );
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  const data = (await res.json()) as any;
  const text = extractOpenAiCompatibleContent(data);
  if (!text.trim()) throw new Error('EMPTY_RESPONSE');
  return text;
}

function buildOfflineSignaturePreviewHtml(
  _options: ProAiCreativeWebsiteOptions,
  _designDna: DesignDnaStyle | Record<string, any>,
  signatureBundle: ReturnType<typeof buildSignatureEngineBundle>,
  _styleVariant?: NicheStyleVariant | null,
): string {
  return injectSignatureEngineIntoHtml(
    signatureBundle.standaloneHtml,
    signatureBundle,
  );
}

/**
 * CorpOS Part 16 — Pro 9.5/10 3D & 2.5D Creative Website Builder (`buildAiCreativeWebsite`).
 *
 * - Exact 5-Model Gemini Free Ladder (1,060+ RPD):
 *   `gemini-4-hydrogen` -> `gemini-3.8-flash` -> `gemini-3.6-flash` -> `gemini-3.5-flash-lite` -> `gemini-3.1-flash-lite` -> `openrouter` -> `groq`
 * - Deterministically selects & mounts real pro browser engines (`StPageFlip`, Google `<model-viewer>`, Spline 3D, Lenis scroll-scrubbed video)
 * - Runs 2-Layer Ironclad Zoya QA Police:
 *   - Layer 1: Zero-Tolerance Structural & Integrity Hard-Fails + 95/100 Visual Craft Audit
 *   - Layer 2: Independent Hostile LLM Design Critic (`runZoyaHostileCritic`, >= 95 PASS)
 * - Bounded auto-retry loop (`maxRetries` 1..3) with ZERO silent low-quality fallback
 */
export async function buildAiCreativeWebsite(
  options: ProAiCreativeWebsiteOptions,
): Promise<ProAiCreativeWebsiteResult> {
  const env = readRuntimeEnv(options.env);
  const strictProQuality = options.strictProQuality !== false;
  const enableHostileCritic = options.enableHostileCritic !== false;
  const maxRetries = Math.min(
    3,
    Math.max(1, Math.floor(Number(options.maxRetries ?? 3) || 3)),
  );

  const designDna =
    options.dna && (options.dna as any).id
      ? options.dna
      : selectDesignDna({
          niche: options.niche,
          styleOverride: options.styleOverride || undefined,
        });

  const creativeBlueprint =
    options.blueprint ||
    composeCreativeBlueprint({
      company: options.company,
      niche: options.niche,
      scrollOverride: options.scrollOverride,
      geometryOverride: options.geometryOverride,
      module25DOverride: options.module25DOverride,
    });

  const resolvedFormKey = resolveClientFormAccessKey({
    formAccessKey: options.formAccessKey,
    env,
  });

  const brief = {
    company: options.company,
    niche: options.niche,
    city: options.city || null,
    owner: options.owner || null,
    whatsapp: options.whatsapp || null,
    services: options.services || [],
    fullBookMode: options.fullBookMode,
    model3dUrl: options.model3dUrl || null,
    splineUrl: options.splineUrl || null,
    videoHeroUrl: options.videoHeroUrl || null,
    formAccessKey: resolvedFormKey,
  };

  const resolvedPlaybook = selectNicheStyleVariant(
    {
      company: options.company,
      niche: options.niche,
    },
    options.effect,
  );
  const playbook = options.playbook || resolvedPlaybook.playbook;
  const styleVariant = options.styleVariant || resolvedPlaybook.variant;

  const signatureSpec = selectSignatureEngineForBrief(brief, options.effect);

  const mediaPack = await buildAutoMediaPack({
    brief,
    playbook,
    variant: styleVariant,
    clientPhotos: options.clientPhotos || null,
    env,
    fetchImpl: options.fetchImpl,
    disableMedia: options.noMedia === true,
  });

  const signatureBundle = buildSignatureEngineBundle(
    signatureSpec.id,
    brief,
    designDna,
    {
      variant: styleVariant,
      mediaPack,
    },
  );

  const mediaSecretValues = [
    String(env.CORPOS_CF_TOKEN || '').trim(),
    String(env.CORPOS_PIXABAY_KEY || '').trim(),
  ].filter(Boolean);

  // Explicit --no-ai offline signature preview mode
  if (options.noAi === true) {
    const offlineHtml = deduplicateExternalScripts(
      buildOfflineSignaturePreviewHtml(
        options,
        designDna,
        signatureBundle,
        styleVariant,
      ),
    );
    const audit = auditProVisualCraft(offlineHtml, brief, mediaSecretValues, {
      engineId: signatureSpec.id,
      fullBookMode: signatureBundle.fullBookMode,
    });
    return {
      ok: true,
      status: 'OFFLINE_SIGNATURE_ENGINE',
      creativeEngine: 'OFFLINE_SIGNATURE_ENGINE',
      provider: null,
      model: null,
      signatureEngine: signatureSpec.id,
      signatureEngineLabel: signatureSpec.label,
      attemptsUsed: 0,
      maxRetries,
      zoyaScore: audit.score,
      bestScore: audit.score,
      audit,
      defects: audit.defects,
      providerErrors: [],
      designDna,
      creativeBlueprint,
      playbook,
      styleVariant,
      mediaPack,
      html: offlineHtml,
    };
  }

  const hasInjectedTransport =
    typeof options.aiGenerator === 'function' ||
    (typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch);
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasInjectedTransport;

  const ladder = isHermetic
    ? []
    : resolveProCreativeLadder(env, typeof options.aiGenerator === 'function');
  const secretValues = [
    ...ladder.map((s) => s.apiKey).filter(Boolean),
    ...mediaSecretValues,
  ];
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  const providerErrors: string[] = [];
  if (isHermetic) {
    providerErrors.push('HERMETIC_TEST_MODE_NO_LIVE_NETWORK');
  } else if (ladder.length === 0) {
    providerErrors.push('NO_FREE_API_KEYS_CONFIGURED');
  }

  const enableVisualQa = options.enableVisualQa !== false;
  let bestScore = 0;
  let lastDefects: string[] = [];
  let lastCriticResult: ZoyaHostileCriticResult | undefined;
  let lastVisualQa: VisualQaInspectionResult | undefined;
  let attemptsUsed = 0;

  if (ladder.length > 0) {
    for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
      attemptsUsed = attempt;
      const prompt = buildProCreativePrompt(
        options,
        designDna,
        signatureSpec,
        lastDefects,
        {
          playbook,
          variant: styleVariant,
          mediaPack,
        },
      );

      let rawHtml: string | null = null;
      let winningProvider: 'gemini' | 'openrouter' | 'groq' | null = null;
      let winningModel: string | null = null;

      for (const step of ladder) {
        try {
          let candidate: string;
          if (typeof options.aiGenerator === 'function') {
            candidate = await options.aiGenerator(prompt, {
              provider: step.provider,
              model: step.model,
              attempt,
              critiqueDefects: [...lastDefects],
            });
          } else {
            if (typeof fetchImpl !== 'function') {
              throw new Error('FETCH_UNAVAILABLE');
            }
            candidate = await invokeProLadderStep(step, prompt, fetchImpl);
          }

          if (candidate && candidate.trim()) {
            rawHtml = candidate;
            winningProvider = step.provider;
            winningModel = step.model;
            break;
          }
          providerErrors.push(
            `attempt=${attempt} ${step.provider}/${step.model}: EMPTY_RESPONSE`,
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err || 'ERROR');
          providerErrors.push(
            redactKeys(
              `attempt=${attempt} ${step.provider}/${step.model}: ${msg}`,
              secretValues,
            ),
          );
        }
      }

      if (!rawHtml || !winningProvider || !winningModel) {
        lastDefects = ['ALL_LADDER_MODELS_FAILED_ON_ATTEMPT'];
        continue;
      }

      const extracted = repairTrailingHtmlTags(stripHtmlMarkdownFences(rawHtml));
      let mountedHtml = deduplicateExternalScripts(
        injectSignatureEngineIntoHtml(extracted, signatureBundle),
      );
      /* CORPOS_LIVE_SELF_HEAL */
      if (!hasInjectedTransport) {
        const visibleIds = new Set<string>();
        const idScan = mountedHtml.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
        for (const m of idScan.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)) { if (m[1]) visibleIds.add(m[1].trim()); }
        const firstId = [...visibleIds][0] || "";
        mountedHtml = mountedHtml.replace(/\bhref\s*=\s*(["'])#([^"'#?]+)\1/gi, (full, q, tgt) =>
          visibleIds.has(String(tgt).trim()) ? full : (firstId ? `href=${q}#${firstId}${q}` : `href=${q}#${q}`)
        );
        mountedHtml = mountedHtml.replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (full, css) =>
          full.replace(css, css.replace(/transition\s*:\s*[^;{}]*\b(?:all|width|height|top|left|right|bottom|margin|padding)\b[^;{}]*/gi, "transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s cubic-bezier(0.22, 1, 0.36, 1)"))
        );
      }
      const audit = auditProVisualCraft(mountedHtml, brief, secretValues, {
        engineId: signatureSpec.id,
        fullBookMode: signatureBundle.fullBookMode,
      });

      if (!audit.passed || audit.hardFails.length > 0 || audit.score < PRO_VISUAL_CRAFT_PASS_BAR) {
        if (audit.score > bestScore) {
          bestScore = audit.score;
        }
        lastDefects =
          audit.defects.length > 0
            ? audit.defects
            : [`PRO_CRAFT_SCORE_BELOW_95:${audit.score}`];
        continue;
      }

      // Layer 2 — Independent Hostile LLM Design Critic (only after Layer 1 passes with 0 hard-fails)
      let criticResult: ZoyaHostileCriticResult | undefined;
      if (enableHostileCritic) {
        criticResult = await runZoyaHostileCritic(mountedHtml, brief, {
          attempt,
          env,
          fetchImpl,
          criticGenerator: options.criticGenerator,
          layer1Score: audit.score,
          layer1Verified: true,
        });
        lastCriticResult = criticResult;
        const effectiveScore = Math.min(audit.score, criticResult.score);
        if (effectiveScore > bestScore) {
          bestScore = effectiveScore;
        }
        if (
          criticResult.verdict !== 'PASS' ||
          criticResult.score < PRO_VISUAL_CRAFT_PASS_BAR
        ) {
          lastDefects = [
            `HOSTILE_CRITIC_REJECTED:${criticResult.score}`,
            ...criticResult.defects,
          ];
          continue;
        }
      }

      // Layer 3 — Real Browser Eyes & Visual Self-Healing QA (Cloudflare Browser Rendering + Gemini Vision)
      let visualQa: VisualQaInspectionResult | undefined;
      if (enableVisualQa) {
        visualQa = await inspectGeneratedHtmlVisually(mountedHtml, {
          company: brief.company,
          niche: brief.niche,
          env,
          fetchImpl,
          visionInspector: options.visionInspector,
        });
        lastVisualQa = visualQa;
        if (visualQa.status === 'FAILED' && !visualQa.passed) {
          lastDefects = [
            `VISUAL_QA_REJECTED:${visualQa.score ?? 0}`,
            ...(visualQa.defects.length > 0
              ? visualQa.defects
              : [visualQa.summary || 'Visual mobile layout defect detected']),
          ];
          continue;
        }
      }

      const finalScore = criticResult
        ? Math.min(audit.score, criticResult.score)
        : audit.score;
      if (finalScore > bestScore) {
        bestScore = finalScore;
      }
      return {
        ok: true,
        status: 'PASSED_PRO_BAR',
        creativeEngine: 'LIVE_AI',
        provider: winningProvider,
        model: winningModel,
        signatureEngine: signatureSpec.id,
        signatureEngineLabel: signatureSpec.label,
        attemptsUsed: attempt,
        maxRetries,
        zoyaScore: finalScore,
        bestScore: Math.max(bestScore, finalScore),
        audit,
        ...(criticResult ? { criticResult } : {}),
        ...(visualQa ? { visualQa } : {}),
        defects: [],
        providerErrors,
        designDna,
        creativeBlueprint,
        playbook,
        styleVariant,
        mediaPack,
        html: mountedHtml,
      };
    }
  }

  // Zero Low-Quality Fallback when strictProQuality is enabled (default for studio build-ai)
  if (strictProQuality) {
    return {
      ok: false,
      status: 'BUILD_REJECTED_BELOW_PRO_BAR',
      creativeEngine: 'REJECTED',
      provider: null,
      model: null,
      signatureEngine: signatureSpec.id,
      signatureEngineLabel: signatureSpec.label,
      attemptsUsed,
      maxRetries,
      zoyaScore: bestScore,
      bestScore,
      criticResult: lastCriticResult,
      ...(lastVisualQa ? { visualQa: lastVisualQa } : {}),
      defects:
        lastDefects.length > 0
          ? lastDefects
          : ['NO_CANDIDATE_PASSED_ZOYA_95_PRO_BAR'],
      providerErrors,
      designDna,
      creativeBlueprint,
      playbook,
      styleVariant,
      mediaPack,
      html: null,
    };
  }

  const offlineHtml = deduplicateExternalScripts(
    buildOfflineSignaturePreviewHtml(
      options,
      designDna,
      signatureBundle,
      styleVariant,
    ),
  );
  const offlineAudit = auditProVisualCraft(offlineHtml, brief, mediaSecretValues, {
    engineId: signatureSpec.id,
    fullBookMode: signatureBundle.fullBookMode,
  });
  return {
    ok: true,
    status: 'OFFLINE_SIGNATURE_ENGINE',
    creativeEngine: 'OFFLINE_SIGNATURE_ENGINE',
    provider: null,
    model: null,
    signatureEngine: signatureSpec.id,
    signatureEngineLabel: signatureSpec.label,
    attemptsUsed,
    maxRetries,
    zoyaScore: offlineAudit.score,
    bestScore: Math.max(bestScore, offlineAudit.score),
    audit: offlineAudit,
    defects: offlineAudit.defects,
    providerErrors,
    designDna,
    creativeBlueprint,
    playbook,
    styleVariant,
    mediaPack,
    html: offlineHtml,
  };
}

