/**
 * CorpOS 5-Layer Multi-Model Web Studio Engine (`src/agency/multiLayerStudioEngine.ts`)
 *
 * Pure Node.js ESM built-ins (`node:fs`, `node:path`, `node:vm`), ZERO external npm dependencies.
 * Role-Matched Gemini Architecture with 6 Safety Pins:
 *   Layer 1 (`gemini-3.5-flash-lite`) — Fast Structured JSON Blueprint + Grounded Copy (JSON Auto-Repair)
 *   Layer 2 (`gemini-3.8-flash` / Post-Stitch) — Core UI + Interactive JS + Disk Checkpoint Save
 *   Layer 3 (0 LLM, `node:vm`) — Deterministic JS Syntax + HTML<->JS ID-Match + Zoya Layer 1 Gate
 *   Layer 4 (`gemini-4-hydrogen`, high thinking, 300s cap) — Master Inspector + Zoya Buyer Brain
 *            + Surgical Patch Upgrade + `3.8-flash` 503 Fallback + Auto-Rollback to Layer 2 Checkpoint
 *   Layer 5 (`stitchMotionEnhancer.ts`, 0 LLM) — Post-Code GPU-Only Motion Graphics (zero scroll clash)
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {
  auditProVisualCraft,
  repairTrailingHtmlTags,
  stripHtmlMarkdownFences,
  type ProVisualCraftAudit,
} from './aiCreativeEngine.ts';
import {
  loadLayerSkillBundle,
  type StudioServiceCategory,
  type UniqueDesignRecipe,
} from './layerSkillRouter.ts';
import { enhanceStitchHtmlWithMotion } from './stitchMotionEnhancer.ts';
import {
  createClientJobRecord,
  updateClientJobStatus,
  type ClientJobRecord,
} from './clientJobQueue.ts';

export type MultiLayerMode = 'pro' | 'fast';

export interface MultiLayerModelRequest {
  layer: 1 | 2 | 4;
  model: string;
  prompt: string;
  maxOutputTokens: number;
  timeoutMs: number;
  thinkingMode: 'minimal' | 'balanced' | 'high';
}

export type MultiLayerModelCaller = (req: MultiLayerModelRequest) => Promise<string>;

export interface MultiLayerBuildOptions {
  company: string;
  niche: string;
  city?: string;
  owner?: string;
  whatsapp?: string;
  clientEmail?: string;
  clientInstructions?: string;
  clientPhotoPaths?: string[];
  trackClientJob?: boolean;
  services?: string[];
  mode?: MultiLayerMode;
  stitchBaseHtml?: string;
  qualityTier?: 'standard' | 'flagship';
  outPath?: string;
  checkpointPath?: string;
  disableMotion?: boolean;
  previewMode?: boolean;
  workspaceRoot?: string;
  avoidRecipeIds?: string[];
  avoidDesignSystems?: string[];
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  modelCaller?: MultiLayerModelCaller;
}

export interface DeterministicGateResult {
  passed: boolean;
  score: number;
  hardFails: string[];
  jsSyntaxErrors: string[];
  missingDomIds: string[];
  defects: string[];
  audit: ProVisualCraftAudit;
}

export interface LayerExecutionTrace {
  layer: 1 | 2 | 3 | 4 | 5;
  name: string;
  model: string;
  status: 'ok' | 'fallback' | 'rolled_back' | 'skipped' | 'failed';
  durationMs: number;
  notes: string;
}

export interface MultiLayerBuildResult {
  ok: boolean;
  mode: MultiLayerMode;
  serviceCategory: StudioServiceCategory;
  recipe: UniqueDesignRecipe;
  html: string;
  checkpointPath: string | null;
  finalGate: DeterministicGateResult;
  rolledBackFromLayer4: boolean;
  clientJob?: ClientJobRecord | null;
  traces: LayerExecutionTrace[];
}

interface Layer1Blueprint {
  headline: string;
  subheadline: string;
  sections: string[];
  groundedOffers: string[];
  interactiveSpec: string;
  primaryCta: string;
}

function getGeminiApiKey(env: NodeJS.ProcessEnv): string {
  return String(
    env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || env.GEMINI_API_KEY || '',
  ).trim();
}

async function defaultGeminiModelCaller(
  req: MultiLayerModelRequest,
  env: NodeJS.ProcessEnv,
  fetchImpl: typeof fetch,
): Promise<string> {
  const apiKey = getGeminiApiKey(env);
  if (!apiKey) {
    throw new Error('MISSING_GEMINI_API_KEY');
  }
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(req.model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const makePayload = (includeThinking: boolean): string => {
    const generationConfig: Record<string, unknown> = {
      maxOutputTokens: req.maxOutputTokens,
      temperature: req.layer === 1 ? 0.3 : req.layer === 4 ? 0.25 : 0.65,
    };
    if (includeThinking) {
      if (req.thinkingMode === 'minimal') {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      } else if (req.thinkingMode === 'high') {
        generationConfig.thinkingConfig = { thinkingLevel: 'high' };
      }
    }
    return JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: req.prompt }] }],
      generationConfig,
    });
  };

  const runFetch = async (includeThinking: boolean) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), req.timeoutMs);
    try {
      return await fetchImpl(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: makePayload(includeThinking),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }
  };

  const retryDelaysMs = [8_000, 20_000];
  let res = await runFetch(true);
  if (res.status === 400) {
    res = await runFetch(false);
  }
  for (const delay of retryDelaysMs) {
    if (res.status !== 503 && res.status !== 429) break;
    await new Promise((r) => setTimeout(r, delay));
    res = await runFetch(true);
    if (res.status === 400) {
      res = await runFetch(false);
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
  if (!text.trim()) throw new Error('EMPTY_RESPONSE');
  return text;
}

export function repairAndParseJsonObject<T>(raw: string): T | null {
  const cleaned = String(raw || '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  const slice = cleaned.slice(start, end + 1);
  try {
    return JSON.parse(slice) as T;
  } catch {
    // Attempt trailing comma repair
    try {
      const repaired = slice.replace(/,\s*([}\]])/g, '$1');
      return JSON.parse(repaired) as T;
    } catch {
      return null;
    }
  }
}

/**
 * Layer 3 — Deterministic JS Syntax + HTML<->JS ID-Match + Zoya Layer 1 Gate (0 LLM calls).
 */
export function runDeterministicCodeAndIdGate(
  html: string,
  brief: { company?: string; niche?: string; services?: string[] },
): DeterministicGateResult {
  const source = String(html || '');
  const audit = auditProVisualCraft(source, brief, []);

  // 1. Validate every inline <script> with Node's vm.Script (syntax check only, never executes)
  const jsSyntaxErrors: string[] = [];
  const inlineScripts: string[] = [];
  const scriptRe = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let sm: RegExpExecArray | null;
  let scriptIdx = 0;
  while ((sm = scriptRe.exec(source)) !== null) {
    const attrs = String(sm[1] || '');
    const body = String(sm[2] || '').trim();
    if (/\bsrc\s*=/i.test(attrs) || /application\/ld\+json/i.test(attrs) || !body) {
      continue;
    }
    scriptIdx += 1;
    inlineScripts.push(body);
    try {
      new vm.Script(body, { filename: `inline-script-${scriptIdx}.js` });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      jsSyntaxErrors.push(`Script #${scriptIdx}: ${msg}`);
    }
  }

  // 2. Verify static DOM IDs referenced by JS exist in HTML (catches silent dead buttons)
  const htmlIds = new Set<string>();
  const idAttrRe = /\bid\s*=\s*["']([^"']+)["']/gi;
  let im: RegExpExecArray | null;
  while ((im = idAttrRe.exec(source)) !== null) {
    htmlIds.add(im[1].trim());
  }

  const missingDomIds: string[] = [];
  const combinedJs = inlineScripts.join('\n');
  const dynamicIdCreated = (id: string) =>
    new RegExp(`(?:id\\s*=\\s*["']${id}["']|setAttribute\\(\\s*["']id["']\\s*,\\s*["']${id}["'])`).test(
      combinedJs,
    );

  const getByIdRe = /getElementById\(\s*["']([A-Za-z0-9_-]+)["']\s*\)/g;
  let gm: RegExpExecArray | null;
  while ((gm = getByIdRe.exec(combinedJs)) !== null) {
    const refId = gm[1];
    if (!htmlIds.has(refId) && !dynamicIdCreated(refId) && !missingDomIds.includes(refId)) {
      missingDomIds.push(refId);
    }
  }

  const hardFails = [...audit.hardFails];
  const defects = [...audit.defects];
  if (jsSyntaxErrors.length > 0) {
    hardFails.push('JS_SYNTAX_ERROR');
    defects.push(...jsSyntaxErrors);
  }
  if (missingDomIds.length > 0) {
    hardFails.push('DEAD_DOM_ID_REFERENCE');
    defects.push(`JS references missing HTML id(s): ${missingDomIds.join(', ')}`);
  }

  // Ironclad Visual & Copy Quality Gates (Blocks marquee, internal jargon, repeated SVG clipart, broken placeholders)
  if (/corpos-kinetic-ribbon|cm-scroll-marquee|ZERO-FAKE MEDIA GUARANTEE|ISO GRADE TOLERANCE|MOBILE-FIRST WEB DESIGN/i.test(source)) {
    hardFails.push('FORBIDDEN_MARQUEE_BANNER');
    defects.push('Remove forbidden horizontal marquee / ZERO-FAKE MEDIA banner completely.');
  }
  if (/Flagship tier Demo|Chef Praduman|16 Skill Genome|Zero-Fake Media/i.test(source)) {
    hardFails.push('INTERNAL_JARGON_LEAK');
    defects.push('Remove leaked internal jargon (Flagship tier Demo / Zero-Fake Media / Chef Praduman) from visible UI copy.');
  }
  const svgBlocks = (source.match(/<svg[\s\S]*?<\/svg>/gi) || []).map((s) => s.replace(/\s+/g, ' ').trim()).filter((s) => s.length > 80);
  const svgCounts = new Map();
  let maxSvgRepeat = 0;
  for (const s of svgBlocks) {
    const n = (svgCounts.get(s) || 0) + 1;
    svgCounts.set(s, n);
    if (n > maxSvgRepeat) maxSvgRepeat = n;
  }
  if (maxSvgRepeat >= 4) {
    hardFails.push('REPEATED_IDENTICAL_SVG_CLIPART');
    defects.push(`Identical decorative <svg> placeholder repeated ${maxSvgRepeat} times across cards; replace with unique editorial typography/badges or distinct per-item icons.`);
  }
  if (/<img\b[^>]*src=["'](?:https?:\/\/(?:via\.placeholder|placehold\.co|picsum\.photos|source\.unsplash)|\/assets\/missing)/i.test(source)) {
    hardFails.push('BROKEN_PLACEHOLDER_IMG');
    defects.push('Remove broken/placeholder external <img> tag and replace with crisp bespoke inline SVG/Canvas art.');
  }
  if (!/data-scene|scene-chapter/i.test(source) && !/<canvas/i.test(source)) {
    defects.push('Enrich visual depth with Multi-Scene scroll chapters (data-scene) and a GPU-smooth <canvas> motion backdrop.');
  }

  let score = audit.score;
  if (jsSyntaxErrors.length > 0) score = Math.min(score, 55);
  if (missingDomIds.length > 0) score = Math.min(score, 72);
  if (hardFails.includes('FORBIDDEN_MARQUEE_BANNER')) score = Math.min(score, 68);
  if (hardFails.includes('REPEATED_IDENTICAL_SVG_CLIPART')) score = Math.min(score, 70);
  if (hardFails.includes('INTERNAL_JARGON_LEAK')) score = Math.min(score, 74);
  if (hardFails.includes('BROKEN_PLACEHOLDER_IMG')) score = Math.min(score, 70);

  return {
    passed: hardFails.length === 0 && score >= 85,
    score,
    hardFails,
    jsSyntaxErrors,
    missingDomIds,
    defects,
    audit,
  };
}

function applySurgicalPatches(
  html: string,
  patches: Array<{ find: string; replace: string }>,
): { html: string; applied: number; failed: number } {
  let current = html;
  let applied = 0;
  let failed = 0;
  for (const p of patches) {
    const find = String(p?.find || '');
    const replace = String(p?.replace ?? '');
    if (!find || !current.includes(find)) {
      failed += 1;
      continue;
    }
    current = current.replace(find, replace);
    applied += 1;
  }
  return { html: current, applied, failed };
}

export async function buildMultiLayerWebsite(
  options: MultiLayerBuildOptions,
): Promise<MultiLayerBuildResult> {
  const mode: MultiLayerMode = options.mode || 'pro';
  const env = options.env || process.env;
  const fetchImpl = options.fetchImpl || globalThis.fetch;
  const callModel: MultiLayerModelCaller =
    options.modelCaller || ((req) => defaultGeminiModelCaller(req, env, fetchImpl));
  const services = Array.isArray(options.services) ? options.services : [];
  const brief = { company: options.company, niche: options.niche, services };
  const traces: LayerExecutionTrace[] = [];

  // Load Layer 1 Skill Bundle + Synthesize Unique Client Design Recipe
  const layer1Bundle = loadLayerSkillBundle({
    layer: 1,
    company: options.company,
    niche: options.niche,
    city: options.city,
    workspaceRoot: options.workspaceRoot,
    avoidRecipeIds: options.avoidRecipeIds,
    avoidDesignSystems: options.avoidDesignSystems,
  });

  // =========================================================================
  // LAYER 1 — Fast Blueprint & Grounded Client Copy (`gemini-3.5-flash-lite`)
  // =========================================================================
  const t1 = Date.now();
  const fallbackBlueprint: Layer1Blueprint = {
    headline: `${options.company} — ${options.city || 'Maharashtra, India'}`,
    subheadline: `Bespoke ${options.niche} experience crafted with transparent pricing and effortless digital interaction.`,
    sections: ['Hero', 'Signature Spotlight', 'Interactive Studio / Tool', 'Craft & Ambience', 'Contact & Footer'],
    groundedOffers: services.length > 0 ? services : [`Signature ${options.niche} Package`],
    interactiveSpec: `Build a real, working interactive widget tailored to ${layer1Bundle.serviceCategory} with realistic default values visible on load.`,
    primaryCta: options.whatsapp ? 'Book on WhatsApp' : 'Request Instant Quote',
  };

  let blueprint: Layer1Blueprint = fallbackBlueprint;
  const l1Prompt = [
    'Return ONLY a valid JSON object (no markdown prose) with keys: headline, subheadline, sections (string[]), groundedOffers (string[]), interactiveSpec (string), primaryCta (string).',
    `Business: ${options.company}`,
    `Niche: ${options.niche} (${layer1Bundle.serviceCategory})`,
    `City: ${options.city || 'Maharashtra, India'}`,
    ...(options.clientInstructions ? [`--- MANDATORY CLIENT CUSTOM INSTRUCTIONS (FOLLOW EVERY DETAIL: CROPPING, COLORS, DATES, NAMES, SECTIONS, LANGUAGE) ---\n${options.clientInstructions.slice(0, 3500)}`] : []),
    ...(options.clientPhotoPaths && options.clientPhotoPaths.length > 0 ? [`--- CLIENT UPLOADED REAL PHOTOS (${options.clientPhotoPaths.length} files saved locally; honor all client photo & framing instructions strictly) ---\n${options.clientPhotoPaths.join('\n')}`] : []),
    `Services/Prices (MUST preserve verbatim): ${services.join(' | ') || 'Custom consultation'}`,
    layer1Bundle.promptDirective,
  ].join('\n\n');

  let l1Model = 'gemini-3.5-flash-lite';
  let l1Status: LayerExecutionTrace['status'] = 'ok';
  let l1Notes = 'Structured JSON blueprint created';
  try {
    const rawL1 = await callModel({
      layer: 1,
      model: l1Model,
      prompt: l1Prompt,
      maxOutputTokens: 2048,
      timeoutMs: 60_000,
      thinkingMode: 'minimal',
    });
    const parsed = repairAndParseJsonObject<Partial<Layer1Blueprint>>(rawL1);
    if (parsed && parsed.headline && Array.isArray(parsed.sections)) {
      blueprint = {
        headline: String(parsed.headline),
        subheadline: String(parsed.subheadline || fallbackBlueprint.subheadline),
        sections: parsed.sections.map(String).slice(0, 8),
        groundedOffers:
          Array.isArray(parsed.groundedOffers) && parsed.groundedOffers.length > 0
            ? parsed.groundedOffers.map(String)
            : fallbackBlueprint.groundedOffers,
        interactiveSpec: String(parsed.interactiveSpec || fallbackBlueprint.interactiveSpec),
        primaryCta: String(parsed.primaryCta || fallbackBlueprint.primaryCta),
      };
    } else {
      l1Status = 'fallback';
      l1Notes = 'JSON parse fell back to deterministic grounded blueprint';
    }
  } catch (err) {
    l1Status = 'fallback';
    l1Notes = `Layer 1 error (${err instanceof Error ? err.message : String(err)}); used deterministic blueprint`;
  }
  traces.push({
    layer: 1,
    name: 'Blueprint & Grounded Copy',
    model: l1Model,
    status: l1Status,
    durationMs: Date.now() - t1,
    notes: l1Notes,
  });

  // =========================================================================
  // LAYER 2 — Core UI + Interactive JS Builder (`gemini-3.8-flash` + fallback)
  // =========================================================================
  const t2 = Date.now();
  const layer2Bundle = loadLayerSkillBundle({
    layer: 2,
    company: options.company,
    niche: options.niche,
    city: options.city,
    workspaceRoot: options.workspaceRoot,
    avoidRecipeIds: options.avoidRecipeIds,
    avoidDesignSystems: options.avoidDesignSystems,
  });

  const sanitizedL2Directive = (layer2Bundle.promptDirective || '')
    .replace(/VELOCITY_MARQUEE_BANDS|Velocity Marquee Bands|cm-scroll-marquee/gi, 'SCROLL_SCENE_MORPH');

  const isFlagship = options.qualityTier !== 'standard';
  const tierRules = isFlagship
    ? [
        'HIGH-QUALITY FLAGSHIP TIER (₹2,999–₹6,999 & SHOWCASE DEMOS) — TRUE MULTI-SCENE SCROLL CHOREOGRAPHY:',
        '1. MULTI-SCENE CHAPTER SHIFTS (MANDATORY): Build 4 to 5 distinct full-bleed <section class="scene-chapter" data-scene="..."> chapters where EACH scroll chapter genuinely shifts its background palette, surface contrast, accent glow, typography rhythm, and motion mood (NEVER put the whole page in one flat beige/white background!). Example for Hotel/Cafe QR Menu: Scene 1 Dark Charcoal/Ember Hero with live animated <canvas> embers/steam -> Scene 2 Deep Royal Burgundy/Gold Chef Signature Spotlight -> Scene 3 Crisp Warm Ivory/Slate Interactive Table QR Menu + Veg/Non-Veg filter + Spice Selector + Live Order Tray -> Scene 4 Deep Espresso/Copper Evening Craft & Kitchen Ambience -> Scene 5 Minimal Editorial Footer. Example for Wedding: Royal Marathi Lagna Patrika (Intro Crimson -> Haldi Marigold Yellow -> Sangeet Midnight Indigo -> Muhurat Sacred Red -> Reception Emerald).',
        '2. AWWWARDS-GRADE GSAP 3.12.5 MOTION & LUXURY UI CRAFT: Load GSAP 3.12.5 + ScrollTrigger CDN (https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js and ScrollTrigger.min.js). Build a full-viewport (100svh) cinematic hero with staggered kinetic typography entrance + live ambient <canvas> motion + smooth ScrollTrigger chapter palette morphing + staggered 3D card reveals (with setTimeout fallback so nothing stays opacity:0). NEVER add a top scroll-progress bar (zero double loading bars!). Craft luxury buttons (min-height 48px, crisp pill/rounded-xl border glow, hover lift), horizontally scrollable category pills (overflow-x:auto; white-space:nowrap; scrollbar-width:none so zero pills clip), and sleek floating glassmorphism bottom action pills (border-radius:20px; inset-inline:12px; bottom:12px) with 100% consistent language.',
        '3. ZERO REPETITIVE CLIPART / ZERO IDENTICAL SVG BADGES: NEVER repeat the same circular SVG logo/placeholder across multiple menu/service cards! Instead use rich editorial typography, bold dish numbers, dietary dots, spice meters, interactive add-to-tray controls, and unique minimal line accents.',
        '4. ZERO MARQUEE BARS: NEVER generate any horizontal scrolling marquee ticker strip, ribbon, or "ZERO-FAKE MEDIA" banner anywhere on the page.',
        '5. FULL BILINGUAL TRANSLATION: When the user clicks मराठी (Marathi), translate EVERY visible heading, button, dish/service title, AND description into natural Marathi (never leave half-English descriptions). Keep at least 112px bottom padding on <footer> so floating cart/KOT bars never overlap footer CTAs.',
        '5. ZERO INTERNAL JARGON: NEVER print internal words like "Flagship tier", "Zero-Fake Media", "16 Vaults", "Chef Praduman", or "Demo" in visible UI text. Follow clientInstructions strictly for the exact domain and contact mode (email-only when requested; NEVER invent WhatsApp buttons if email-only is requested).',
      ]
    : [
        'STANDARD TIER (₹999–₹1,499):',
        '1. 1 unified cohesive brand theme + rich smooth polish (hero entrance animation, smooth scroll reveals, crisp hover/tap micro-interactions, smooth tab/drawer transitions, 2-3 subtle CSS/SVG motion graphics accents).',
        '2. ZERO broken <img> tags, ZERO repetitive top marquee bars, ZERO repeated identical clipart SVGs, and ZERO internal jargon.',
      ];

  const l2Prompt = [
    'You are a World-Class Principal Creative Technologist & Frontend Craft Engineer. Output ONE complete, self-contained HTML5 document (`<!DOCTYPE html>...</html>`) with zero markdown fences.',
    ...tierRules,
    'TECHNICAL ENGINEERING RULES:',
    '- Build 100% working, bug-free vanilla JavaScript for every interactive feature (QR Menu Cart/Order Tray, Veg/Non-Veg filters, EMI calculator, Plot Map grid, RSVP, EN/मराठी toggle) with realistic default values visible immediately on load (never stuck at ₹0 or NaN).',
    '- Every `getElementById("...")` in `<script>` MUST match an exact `id="..."` in HTML. Every `href="#..."` MUST match an existing `id="..."`.',
    '- Mobile-first responsive down to 390px with zero horizontal overflow (`overflow-x: hidden`). Keep animations GPU-only (`transform`, `opacity`, `<canvas>`).',
    ...(options.clientInstructions ? [`--- MANDATORY CLIENT / DEMO INSTRUCTIONS (HIGHEST PRIORITY — OBEY EVERY DETAIL) ---\n${options.clientInstructions.slice(0, 4000)}`] : []),
    '', // Google Stitch permanently removed — 100% pure 17-Vault Skill Genome architecture
    `--- LAYER 1 GROUNDED BLUEPRINT ---\n${JSON.stringify(blueprint, null, 2)}`,
    sanitizedL2Directive,
  ]
    .filter(Boolean)
    .join('\n\n');

  const l2Ladder = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3.5-flash-lite'];
  let layer2Html = '';
  let l2Winner = l2Ladder[0];
  let l2ErrorSummary = '';

  for (const model of l2Ladder) {
    try {
      const raw = await callModel({
        layer: 2,
        model,
        prompt: l2Prompt,
        maxOutputTokens: 32768,
        timeoutMs: 240_000,
        thinkingMode: 'balanced',
      });
      const candidate = repairTrailingHtmlTags(stripHtmlMarkdownFences(raw));
      if (candidate.length > 500 && /<html|<body|<section/i.test(candidate)) {
        layer2Html = candidate;
        l2Winner = model;
        break;
      }
      l2ErrorSummary += `${model}:SHORT_HTML; `;
    } catch (err) {
      l2ErrorSummary += `${model}:${err instanceof Error ? err.message : String(err)}; `;
    }
  }

  if (!layer2Html) {
    traces.push({
      layer: 2,
      name: 'Core UI + Interactive JS Builder',
      model: l2Ladder.join('->'),
      status: 'failed',
      durationMs: Date.now() - t2,
      notes: l2ErrorSummary || 'All Layer 2 models failed',
    });
    const emptyGate = runDeterministicCodeAndIdGate('', brief);
    return {
      ok: false,
      mode,
      serviceCategory: layer1Bundle.serviceCategory,
      recipe: layer1Bundle.recipe,
      html: '',
      checkpointPath: null,
      finalGate: emptyGate,
      rolledBackFromLayer4: false,
      traces,
    };
  }

  // Client Job Isolation (separate folder per client in data/client-jobs/<jobId>/)
  let clientJob: ClientJobRecord | null = null;
  if (options.trackClientJob || options.clientEmail) {
    clientJob = createClientJobRecord({
      company: options.company,
      niche: options.niche,
      serviceCategory: layer1Bundle.serviceCategory,
      city: options.city,
      clientEmail: options.clientEmail || null,
      clientWhatsapp: options.whatsapp || null,
      services,
      recipeId: layer1Bundle.recipe.recipeId,
      baseDesignSystem: layer1Bundle.recipe.baseDesignSystem,
      publicOutPath: options.outPath || null,
      workspaceRoot: options.workspaceRoot,
    });
    fs.writeFileSync(clientJob.checkpointPath, layer2Html, 'utf8');
  }

  // SAFETY PIN #2: Save Layer 2 Checkpoint immediately so work is never lost
  let checkpointPath: string | null = null;
  const targetCheckpoint =
    options.checkpointPath ||
    (options.outPath ? `${options.outPath}.layer2.checkpoint.html` : null);
  if (targetCheckpoint) {
    fs.mkdirSync(path.dirname(targetCheckpoint), { recursive: true });
    fs.writeFileSync(targetCheckpoint, layer2Html, 'utf8');
    checkpointPath = targetCheckpoint;
  }

  traces.push({
    layer: 2,
    name: 'Core UI + Interactive JS Builder',
    model: l2Winner,
    status: l2Winner === l2Ladder[0] ? 'ok' : 'fallback',
    durationMs: Date.now() - t2,
    notes: `Generated ${layer2Html.length} chars${checkpointPath ? ' (checkpoint saved)' : ''}`,
  });

  // =========================================================================
  // LAYER 3 — Deterministic Code, JS Syntax & HTML<->JS ID-Match Gate (0 LLM)
  // =========================================================================
  const t3 = Date.now();
  const layer2Gate = runDeterministicCodeAndIdGate(layer2Html, brief);
  traces.push({
    layer: 3,
    name: 'Deterministic Code & ID Gate',
    model: 'deterministic-vm-gate',
    status: layer2Gate.passed ? 'ok' : 'fallback',
    durationMs: Date.now() - t3,
    notes: `score=${layer2Gate.score}/100 hardFails=${layer2Gate.hardFails.length} jsErr=${layer2Gate.jsSyntaxErrors.length} missingIds=${layer2Gate.missingDomIds.length}`,
  });

  let workingHtml = layer2Html;
  let workingGate = layer2Gate;
  let rolledBackFromLayer4 = false;

  // =========================================================================
  // LAYER 4 — Master Inspector & Surgical Polish (`gemini-4-hydrogen`, high)
  // =========================================================================
  const t4 = Date.now();
  if (mode === 'fast') {
    traces.push({
      layer: 4,
      name: 'Master Inspector & Surgical Polish',
      model: 'gemini-4-hydrogen',
      status: 'skipped',
      durationMs: 0,
      notes: 'Skipped in fast mode (2-Layer ₹999 build)',
    });
  } else {
    const layer4Bundle = loadLayerSkillBundle({
      layer: 4,
      company: options.company,
      niche: options.niche,
      city: options.city,
      workspaceRoot: options.workspaceRoot,
      avoidRecipeIds: options.avoidRecipeIds,
      avoidDesignSystems: options.avoidDesignSystems,
    });

    const l4Prompt = [
      'You are the Principal Design & Engineering Inspector (Master Sign-Off).',
      'Inspect the HTML below through BOTH the Viewer/Buyer Brain AND strict engineering craft.',
      'Return ONLY a JSON object with keys:',
      '  "verdict": "PASS" | "PATCH",',
      '  "summary": "short 1-line assessment",',
      '  "patches": [ { "find": "exact substring from HTML", "replace": "improved substring" } ]',
      'RULES:',
      '- Fix ANY Layer 3 defects listed below first (JS syntax, missing DOM IDs, broken anchors, visual polish).',
      '- Keep patches surgical, exact, and minimal (max 8 patches). NEVER break existing element IDs or working JS handlers.',
      '- If the site already passes every buyer & craft check cleanly, return {"verdict":"PASS","summary":"...","patches":[]}.',
      layer2Gate.defects.length > 0
        ? `--- LAYER 3 DEFECTS TO FIX ---\n${layer2Gate.defects.map((d) => `- ${d}`).join('\n')}`
        : '--- LAYER 3 GATE: 0 HARD FAILS ---',
      layer4Bundle.promptDirective,
      `--- CURRENT HTML COMPACT SNAPSHOT (${workingHtml.length} total chars) ---\n${workingHtml.replace(/<svg\b[^>]*>[\s\S]{1200,}?<\/svg>/gi, "<!-- [large inline SVG omitted for Layer 4 payload diet] -->").slice(0, 28_000)}`,
    ].join('\n\n');

    const l4Ladder = ['gemini-4-hydrogen', 'gemini-3.8-flash', 'gemini-3.6-flash'];
    let l4Winner = l4Ladder[0];
    let l4Raw = '';
    let l4Err = '';

    for (const model of l4Ladder) {
      try {
        l4Raw = await callModel({
          layer: 4,
          model,
          prompt: l4Prompt,
          maxOutputTokens: 16384,
          timeoutMs: model === 'gemini-4-hydrogen' ? 300_000 : 240_000,
          thinkingMode: model === 'gemini-4-hydrogen' ? 'high' : 'balanced',
        });
        l4Winner = model;
        break;
      } catch (err) {
        l4Err += `${model}:${err instanceof Error ? err.message : String(err)}; `;
      }
    }

    if (!l4Raw) {
      rolledBackFromLayer4 = true;
      traces.push({
        layer: 4,
        name: 'Master Inspector & Surgical Polish',
        model: l4Ladder.join('->'),
        status: 'rolled_back',
        durationMs: Date.now() - t4,
        notes: `Kept Layer 2 checkpoint after Layer 4 errors: ${l4Err}`,
      });
    } else {
      const parsed = repairAndParseJsonObject<{
        verdict?: string;
        summary?: string;
        patches?: Array<{ find: string; replace: string }>;
      }>(l4Raw);

      if (parsed && Array.isArray(parsed.patches) && parsed.patches.length > 0) {
        const patched = applySurgicalPatches(workingHtml, parsed.patches);
        const postGate = runDeterministicCodeAndIdGate(patched.html, brief);

        // SAFETY PIN #3: Auto-Rollback if Layer 4 introduced errors or lowered score
        const regressed =
          postGate.jsSyntaxErrors.length > layer2Gate.jsSyntaxErrors.length ||
          postGate.missingDomIds.length > layer2Gate.missingDomIds.length ||
          postGate.score < layer2Gate.score;

        if (patched.applied > 0 && !regressed) {
          workingHtml = patched.html;
          workingGate = postGate;
          traces.push({
            layer: 4,
            name: 'Master Inspector & Surgical Polish',
            model: l4Winner,
            status: l4Winner === l4Ladder[0] ? 'ok' : 'fallback',
            durationMs: Date.now() - t4,
            notes: `Applied ${patched.applied} surgical patch(es); score ${layer2Gate.score}->${postGate.score} (${parsed.summary || 'upgraded'})`,
          });
        } else {
          rolledBackFromLayer4 = true;
          traces.push({
            layer: 4,
            name: 'Master Inspector & Surgical Polish',
            model: l4Winner,
            status: 'rolled_back',
            durationMs: Date.now() - t4,
            notes: `Auto-rolled back to Layer 2 checkpoint (applied=${patched.applied}, postScore=${postGate.score} vs l2=${layer2Gate.score})`,
          });
        }
      } else {
        traces.push({
          layer: 4,
          name: 'Master Inspector & Surgical Polish',
          model: l4Winner,
          status: l4Winner === l4Ladder[0] ? 'ok' : 'fallback',
          durationMs: Date.now() - t4,
          notes: parsed?.summary
            ? `Inspector verified (${parsed.verdict || 'PASS'}): ${parsed.summary}`
            : 'Inspector returned no patches; kept Layer 2 verified HTML',
        });
      }
    }
  }

  // =========================================================================
  // LAYER 4.5 — VERIFIED_WIKIMEDIA_PHOTO_RESOLVER_V1 (Zero Hallucinated Unsplash Fish/Stairs!)
  // =========================================================================
  try {
    const unsplashRegex = /https:\/\/images\.unsplash\.com\/photo-[A-Za-z0-9_-]+(?:\?[^"'\s<>)]*)?/g;
    const foundUrls = Array.from(new Set(workingHtml.match(unsplashRegex) || []));
    const cache = new Map<string, string>();
    const cleanQuery = (raw: string, niche: string): string => {
      const cleaned = raw
        .replace(/\b(angaar|craft|signature|royal|special|artisan|artisanal|heritage|classic|house|chef'?s?|traditional|authentic|woodfired|slow|charcoal|tempura|truffle|peshawari|old\s+delhi|filter)\b/gi, ' ')
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length >= 3) return cleaned;
      return niche + ' india';
    };
    const fetchWikiPhoto = async (query: string): Promise<string | null> => {
      const key = query.toLowerCase();
      if (cache.has(key)) return cache.get(key) || null;
      try {
        const apiUrl = 'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
          encodeURIComponent('filetype:bitmap ' + query) +
          '&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=900&format=json';
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 5000);
        const resp = await fetch(apiUrl, {
          signal: ctrl.signal,
          headers: { 'User-Agent': 'CorpOSStudioMediaVerifier/1.0 (https://corpos-studio.pages.dev)' },
        });
        clearTimeout(timer);
        if (!resp.ok) return null;
        const data: any = await resp.json();
        const pages = Object.values(data?.query?.pages || {}) as any[];
        for (const p of pages) {
          const title = String(p?.title || '');
          const info = p?.imageinfo?.[0];
          const mime = String(info?.mime || '');
          const w = Number(info?.width || 0);
          const h = Number(info?.height || 0);
          const url = String(info?.thumburl || info?.url || '');
          if (!url || !/^image\/(jpeg|jpg|webp|png)$/i.test(mime)) continue;
          if (w < 450 || h < 300) continue;
          if (/logo|icon|map|flag|chart|diagram|sign|wiki|coat_of_arms|stair|aquarium|fish_tank/i.test(title)) continue;
          cache.set(key, url);
          return url;
        }
      } catch { /* ignore network hiccup */ }
      cache.set(key, '');
      return null;
    };

    for (const badUrl of foundUrls.slice(0, 18)) {
      const idx = workingHtml.indexOf(badUrl);
      if (idx === -1) continue;
      const ctxWindow = workingHtml.slice(Math.max(0, idx - 320), Math.min(workingHtml.length, idx + 320));
      const mName =
        ctxWindow.match(/(?:name|title|label|dish|heading)\s*[:=]\s*["']([^"']{3,60})["']/i) ||
        ctxWindow.match(/alt\s*=\s*["']([^"']{3,60})["']/i);
      const subject = mName ? mName[1] : options.niche;
      const q = cleanQuery(subject, options.niche);
      let verified = await fetchWikiPhoto(q);
      if (!verified && q !== options.niche) {
        verified = await fetchWikiPhoto(options.niche + ' ' + (options.niche === 'hotel' ? 'indian food restaurant' : 'india'));
      }
      if (verified) {
        workingHtml = workingHtml.split(badUrl).join(verified);
      }
    }
  } catch { /* non-blocking media sanitizer */ }

  // =========================================================================
  // LAYER 5 — Post-Hydrogen Motion Graphics & Smooth Polish (0 LLM calls)
  // =========================================================================
  const t5 = Date.now();
  if (options.disableMotion) {
    traces.push({
      layer: 5,
      name: 'Post-Code Motion Graphics Layer',
      model: 'stitchMotionEnhancer',
      status: 'skipped',
      durationMs: 0,
      notes: 'Disabled via options.disableMotion',
    });
  } else {
    try {
      // ZERO_BLANK_SCREEN_GUARD_V1: Ensure gsap.from never traps cards at opacity:0 & add graceful img fallback
      workingHtml = workingHtml
        .replace(/gsap\.from\(([^,]+),\s*\{(?![^}]*immediateRender)/g, 'gsap.from($1, { immediateRender: false, ')
        .replace(/<img\b(?![^>]*onerror=)/gi, '<img onerror="this.style.display=\'none\'" ');
      const enhanced = enhanceStitchHtmlWithMotion(workingHtml, options.niche);
      const motionGate = runDeterministicCodeAndIdGate(enhanced, brief);
      if (motionGate.jsSyntaxErrors.length === 0) {
        workingHtml = enhanced;
        workingGate = motionGate;
        traces.push({
          layer: 5,
          name: 'Post-Code Motion Graphics Layer',
          model: 'stitchMotionEnhancer',
          status: 'ok',
          durationMs: Date.now() - t5,
          notes: `Applied GSAP/Lenis GPU-only motion cleanly (final score=${motionGate.score}/100)`,
        });
      } else {
        traces.push({
          layer: 5,
          name: 'Post-Code Motion Graphics Layer',
          model: 'stitchMotionEnhancer',
          status: 'rolled_back',
          durationMs: Date.now() - t5,
          notes: 'Motion layer syntax check failed; kept clean pre-motion HTML',
        });
      }
    } catch (err) {
      traces.push({
        layer: 5,
        name: 'Post-Code Motion Graphics Layer',
        model: 'stitchMotionEnhancer',
        status: 'rolled_back',
        durationMs: Date.now() - t5,
        notes: `Motion error (${err instanceof Error ? err.message : String(err)}); kept clean pre-motion HTML`,
      });
    }
  }

  // CORPOS_PREVIEW_LOCK_BANNER_V1: Safe top preview bar when previewMode=true (removed on final live handoff)
  if (options.previewMode && workingHtml.includes('<body')) {
    const lockBar = '<div id="corpos-preview-lock" style="position:sticky;top:0;z-index:99999;background:#111827;color:#FDE68A;text-align:center;padding:8px 14px;font:600 12px/1.4 system-ui,sans-serif;border-bottom:1px solid rgba(253,230,138,0.28);">🔒 PREVIEW DRAFT — ही तुमची प्रिव्ह्यू वेबसाईट आहे. पसंत पडल्यावर लाईव्ह करताना ही पट्टी निघेल आणि तुमचा WhatsApp/Booking नंबर जोडला जाईल.</div>';
    workingHtml = workingHtml.replace(/<body([^>]*)>/i, '<body$1>' + lockBar);
  }

  if (options.outPath) {
    fs.mkdirSync(path.dirname(options.outPath), { recursive: true });
    fs.writeFileSync(options.outPath, workingHtml, 'utf8');
  }

  if (clientJob) {
    fs.writeFileSync(clientJob.finalHtmlPath, workingHtml, 'utf8');
    const l4Trace = traces.find((t) => t.layer === 4);
    const usedHydrogen = l4Trace?.status === 'ok' && l4Trace.model === 'gemini-4-hydrogen';
    clientJob = updateClientJobStatus(
      clientJob.jobId,
      {
        status: usedHydrogen ? 'HYDROGEN_POLISHED' : 'PENDING_HYDROGEN',
        layer4ModelUsed: l4Trace ? l4Trace.model : null,
        lastError: rolledBackFromLayer4 ? (l4Trace?.notes || 'Layer 4 deferred to queue') : null,
      },
      options.workspaceRoot,
    );
  }

  return {
    ok: workingGate.jsSyntaxErrors.length === 0 && workingHtml.length > 500,
    mode,
    serviceCategory: layer1Bundle.serviceCategory,
    recipe: layer1Bundle.recipe,
    html: workingHtml,
    checkpointPath,
    finalGate: workingGate,
    rolledBackFromLayer4,
    clientJob,
    traces,
  };
}
