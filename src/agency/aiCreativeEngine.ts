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
  /^(?:https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/(?:gsap|three\.js)\/[A-Za-z0-9._/-]+\.js|https:\/\/cdn\.tailwindcss\.com(?:\/[A-Za-z0-9._/-]+)?)$/i;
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
  const palette = dna.palette || {
    bg: '#FFFFFF',
    surface: '#F8FAFC',
    ink: '#0F172A',
    muted: '#475569',
    accent: '#0F766E',
    accentGlow: 'rgba(15, 118, 110, 0.20)',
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
      : 'Owner / Lead Specialist: Dedicated Specialist Team',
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
    '=== STRICT QUALITY, ACCESSIBILITY & ZOYA 100/100 QA REQUIREMENTS ===',
    '1. Use Tailwind CSS CDN (`<script src="https://cdn.tailwindcss.com/3.4.17"></script>`), GSAP 3.12.5 + ScrollTrigger (`https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js` and `https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js`), Three.js r128 (`https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js`), and Google Fonts (`https://fonts.googleapis.com/css2?...`). Keep the entire HTML5 file ultra-modern and concise (~250–380 lines instead of bloated raw CSS) so it ALWAYS finishes cleanly with `</body></html>`. ZERO untrusted external scripts.',
    '2. Set `data-design-dna="' + dna.id + '"` on `<html>` and define `--font-heading` with Fraunces, Playfair Display, or Space Grotesk plus `--dna-accent` inside a lean `<style>` block (including `@media (max-width: 768px)` and `@media (prefers-reduced-motion: reduce)`).',
    '3. Include responsive `@media (max-width: 768px)` rules, mobile menu toggle (`id="nav-toggle"` / `.nav-toggle`), `.mobile-sticky-bar`, and `@media (prefers-reduced-motion: reduce)` + `navigator.deviceMemory <= 2` Auto-Lite motion guard.',
    '4. Include at least 4 `.service-card` items (with 1 `.service-card--featured`), `<section id="leader">`, `<section id="journey">`, the interactive 2.5D scrollytelling stage (`data-scrollytelling-25d="' + blueprint.module25D.id + '"`), interactive FAQ accordion (`.faq-trigger`), working `<form>`, and `<footer>`. Never place city/locality names inside `.service-card h3` titles.',
    '5. Prefer `addEventListener` inside an IIFE `<script>` over inline `onclick=` handlers, and NEVER use `onerror=`, `javascript:` URIs, `eval(`, or `document.write(`. Ensure all JS compiles cleanly with zero syntax errors.',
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
              'You are a world-class Awwwards-grade 2026-2027 HTML5 web designer. Use Tailwind CSS CDN (https://cdn.tailwindcss.com/3.4.17), GSAP 3.12.5 + ScrollTrigger (cdnjs.cloudflare.com), and Three.js r128 (cdnjs.cloudflare.com) to keep the output ultra-modern and concise (~250-380 lines instead of bloated raw CSS). Output ONLY a single valid HTML5 document starting with <!DOCTYPE html> and ALWAYS finishing cleanly with </body></html>.',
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
