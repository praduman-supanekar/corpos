/**
 * CorpOS Part 32 — Strict AI Photo Guardrail & ₹0 Cloudflare FLUX.1 Backdrop Engine
 * (`src/agency/mediaGuardrail.ts`)
 *
 * Pure Node.js ESM built-ins, ZERO paid subscriptions, browser/edge safe.
 *
 * Core Authenticity Rule:
 *   - AI image generation is STRICTLY limited to atmospheric/editorial backdrops
 *     (`hero_backdrop`, `ambient_texture`, `section_mood`, `abstract_editorial`).
 *   - Real-world client proof (`menu_dish`, `team_portrait`, `client_interior`,
 *     `real_product`, `property_photo`) is HARD-BLOCKED from AI synthesis and must
 *     render either real client-supplied photography or clean Luxury Typographic
 *     Menu/Service Cards / Client-Photo-Ready slots.
 */

export const ALLOWED_AI_SLOTS = Object.freeze([
  'hero_backdrop',
  'ambient_texture',
  'section_mood',
  'abstract_editorial',
] as const);

export const BLOCKED_AI_SLOTS = Object.freeze([
  'menu_dish',
  'team_portrait',
  'client_interior',
  'real_product',
  'property_photo',
] as const);

export type AllowedAiSlot = (typeof ALLOWED_AI_SLOTS)[number];
export type BlockedAiSlot = (typeof BLOCKED_AI_SLOTS)[number];
export type KnownMediaSlot = AllowedAiSlot | BlockedAiSlot;

export interface MediaSlotPolicy {
  readonly version: string;
  readonly allowedAiSlots: readonly AllowedAiSlot[];
  readonly blockedAiSlots: readonly BlockedAiSlot[];
  readonly fallbackForBlocked: 'typographic_card_or_client_slot';
  readonly fallbackForOfflineBackdrop: 'procedural_css_webgl_fallback';
  readonly cloudflareModel: '@cf/black-forest-labs/flux-1-schnell';
}

export const MEDIA_SLOT_POLICY: MediaSlotPolicy = Object.freeze({
  version: '32.0.0',
  allowedAiSlots: ALLOWED_AI_SLOTS,
  blockedAiSlots: BLOCKED_AI_SLOTS,
  fallbackForBlocked: 'typographic_card_or_client_slot',
  fallbackForOfflineBackdrop: 'procedural_css_webgl_fallback',
  cloudflareModel: '@cf/black-forest-labs/flux-1-schnell',
});

export interface MediaSlotValidationResult {
  allowed: boolean;
  slot: string;
  policyCategory: 'allowed_ai_backdrop' | 'blocked_real_world' | 'unknown_slot';
  fallbackMode: 'ai_backdrop' | 'typographic_card_or_client_slot';
  reason: string;
}

export interface GenerateBackdropEnv {
  CORPOS_CF_ACCOUNT_ID?: string;
  CORPOS_CF_TOKEN?: string;
  CORPOS_OFFLINE_ONLY?: string;
  [key: string]: string | undefined;
}

export type BackdropWebglPreset =
  | 'aurora'
  | 'liquid_metal'
  | 'warm_grain_orbs'
  | 'caustics'
  | 'silk_mesh'
  | 'obsidian_grid';

export interface GenerateBackdropImageInput {
  prompt: string;
  slot: string;
  env?: GenerateBackdropEnv;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  moodPreset?: BackdropWebglPreset;
  steps?: number;
}

export interface ProceduralBackdropFallback {
  cssBackground: string;
  webglPreset: BackdropWebglPreset;
  overlayNoiseOpacity: number;
  reducedMotionSafe: true;
}

export interface GenerateBackdropImageResult {
  ok: boolean;
  allowed: boolean;
  blocked: boolean;
  slot: string;
  source: 'cloudflare_flux_1_schnell' | 'procedural_css_webgl_fallback' | 'blocked_by_guardrail';
  fallbackMode: 'ai_backdrop' | 'procedural_backdrop' | 'typographic_card_or_client_slot';
  reason: string;
  imageDataUrl: string | null;
  mimeType: string | null;
  proceduralFallback: ProceduralBackdropFallback | null;
  endpointUrl: string | null;
  httpStatus?: number;
}

export interface TypographicCardOrClientSlotOptions {
  slot: BlockedAiSlot | string;
  title: string;
  subtitle?: string;
  priceInr?: number | string | null;
  badgeText?: string;
  clientPhotoUrl?: string | null;
  clientPhotoAlt?: string;
}

const ALLOWED_SET = new Set<string>(ALLOWED_AI_SLOTS);
const BLOCKED_SET = new Set<string>(BLOCKED_AI_SLOTS);

const PROCEDURAL_PRESET_MAP: Record<BackdropWebglPreset, ProceduralBackdropFallback> = {
  aurora: {
    cssBackground:
      'radial-gradient(ellipse 80% 55% at 18% 12%, rgba(212, 180, 124, 0.16), transparent 62%), radial-gradient(ellipse 70% 50% at 84% 78%, rgba(56, 102, 114, 0.18), transparent 60%), #08080A',
    webglPreset: 'aurora',
    overlayNoiseOpacity: 0.04,
    reducedMotionSafe: true,
  },
  liquid_metal: {
    cssBackground:
      'radial-gradient(circle at 24% 28%, rgba(245, 241, 232, 0.10), transparent 52%), linear-gradient(142deg, #08080A 0%, #14151B 48%, #0B0B0E 100%)',
    webglPreset: 'liquid_metal',
    overlayNoiseOpacity: 0.03,
    reducedMotionSafe: true,
  },
  warm_grain_orbs: {
    cssBackground:
      'radial-gradient(circle at 78% 22%, rgba(212, 180, 124, 0.18), transparent 48%), radial-gradient(circle at 20% 80%, rgba(168, 126, 74, 0.12), transparent 52%), #08080A',
    webglPreset: 'warm_grain_orbs',
    overlayNoiseOpacity: 0.05,
    reducedMotionSafe: true,
  },
  caustics: {
    cssBackground:
      'radial-gradient(ellipse 65% 45% at 62% 24%, rgba(186, 206, 212, 0.12), transparent 58%), radial-gradient(ellipse 55% 40% at 28% 72%, rgba(212, 180, 124, 0.10), transparent 55%), #08080A',
    webglPreset: 'caustics',
    overlayNoiseOpacity: 0.03,
    reducedMotionSafe: true,
  },
  silk_mesh: {
    cssBackground:
      'linear-gradient(125deg, #08080A 0%, #121218 45%, #171512 72%, #08080A 100%)',
    webglPreset: 'silk_mesh',
    overlayNoiseOpacity: 0.04,
    reducedMotionSafe: true,
  },
  obsidian_grid: {
    cssBackground:
      'linear-gradient(rgba(245, 241, 232, 0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 241, 232, 0.035) 1px, transparent 1px), #08080A',
    webglPreset: 'obsidian_grid',
    overlayNoiseOpacity: 0.02,
    reducedMotionSafe: true,
  },
};

function normalizeSlotName(slot: string): string {
  return String(slot || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

function escapeHtmlBasic(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pickProceduralPreset(slot: string, requested?: BackdropWebglPreset): ProceduralBackdropFallback {
  if (requested && PROCEDURAL_PRESET_MAP[requested]) {
    return PROCEDURAL_PRESET_MAP[requested];
  }
  const normalized = normalizeSlotName(slot);
  if (normalized === 'ambient_texture') return PROCEDURAL_PRESET_MAP.obsidian_grid;
  if (normalized === 'section_mood') return PROCEDURAL_PRESET_MAP.silk_mesh;
  if (normalized === 'abstract_editorial') return PROCEDURAL_PRESET_MAP.liquid_metal;
  return PROCEDURAL_PRESET_MAP.warm_grain_orbs;
}

/**
 * Strictly validates whether a target media slot may use AI-generated imagery.
 * Real-world proof slots (`menu_dish`, `team_portrait`, `client_interior`,
 * `real_product`, `property_photo`) are ALWAYS rejected (`allowed: false`) and
 * directed to `typographic_card_or_client_slot`.
 * Unknown slots fail closed to guarantee zero accidental fake photography.
 */
export function validateMediaSlot(slot: string): MediaSlotValidationResult {
  const normalized = normalizeSlotName(slot);

  if (ALLOWED_SET.has(normalized)) {
    return {
      allowed: true,
      slot: normalized,
      policyCategory: 'allowed_ai_backdrop',
      fallbackMode: 'ai_backdrop',
      reason: `Slot "${normalized}" is an approved atmospheric/editorial AI backdrop slot.`,
    };
  }

  if (BLOCKED_SET.has(normalized)) {
    return {
      allowed: false,
      slot: normalized,
      policyCategory: 'blocked_real_world',
      fallbackMode: 'typographic_card_or_client_slot',
      reason: `Blocked AI image generation for real-world slot "${normalized}". Real client dishes, portraits, interiors, products, and properties must never be AI-fabricated — render a Luxury Typographic Card or a Client-Photo-Ready slot until real client media is supplied.`,
    };
  }

  return {
    allowed: false,
    slot: normalized || 'unspecified',
    policyCategory: 'unknown_slot',
    fallbackMode: 'typographic_card_or_client_slot',
    reason: `Unknown media slot "${normalized || 'unspecified'}" is blocked by default under CorpOS strict media policy. Use an approved backdrop slot (${ALLOWED_AI_SLOTS.join(', ')}) or render a typographic/client-photo-ready slot.`,
  };
}

/**
 * ₹0 Cloudflare Workers AI FLUX.1-schnell Backdrop Generator.
 *
 * Hard-enforces `validateMediaSlot(slot)` BEFORE any network call.
 * Calls Cloudflare Workers AI `@cf/black-forest-labs/flux-1-schnell` (10k free
 * Neurons/day) when `CORPOS_CF_ACCOUNT_ID` and `CORPOS_CF_TOKEN` are available.
 * Gracefully falls back to a procedural CSS/WebGL mood backdrop whenever keys
 * are absent, `CORPOS_OFFLINE_ONLY=1`, network times out, or API fails.
 */
export async function generateBackdropImage(
  input: GenerateBackdropImageInput,
): Promise<GenerateBackdropImageResult> {
  const validation = validateMediaSlot(input.slot);

  if (!validation.allowed) {
    return {
      ok: false,
      allowed: false,
      blocked: true,
      slot: validation.slot,
      source: 'blocked_by_guardrail',
      fallbackMode: 'typographic_card_or_client_slot',
      reason: validation.reason,
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: null,
      endpointUrl: null,
    };
  }

  const procedural = pickProceduralPreset(validation.slot, input.moodPreset);
  const env = input.env ?? (typeof process !== 'undefined' ? (process.env as GenerateBackdropEnv) : {});
  const accountId = String(env.CORPOS_CF_ACCOUNT_ID || '').trim();
  const token = String(env.CORPOS_CF_TOKEN || '').trim();
  const offlineOnly = String(env.CORPOS_OFFLINE_ONLY || '').trim() === '1';

  if (offlineOnly) {
    return {
      ok: true,
      allowed: true,
      blocked: false,
      slot: validation.slot,
      source: 'procedural_css_webgl_fallback',
      fallbackMode: 'procedural_backdrop',
      reason: 'CORPOS_OFFLINE_ONLY=1 active; returning procedural CSS/WebGL mood backdrop.',
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: procedural,
      endpointUrl: null,
    };
  }

  if (!accountId || !token) {
    return {
      ok: true,
      allowed: true,
      blocked: false,
      slot: validation.slot,
      source: 'procedural_css_webgl_fallback',
      fallbackMode: 'procedural_backdrop',
      reason:
        'Cloudflare Workers AI credentials (CORPOS_CF_ACCOUNT_ID / CORPOS_CF_TOKEN) absent; returning zero-cost procedural CSS/WebGL mood backdrop.',
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: procedural,
      endpointUrl: null,
    };
  }

  const fetchFn = input.fetchImpl ?? (typeof fetch === 'function' ? fetch : null);
  if (!fetchFn) {
    return {
      ok: true,
      allowed: true,
      blocked: false,
      slot: validation.slot,
      source: 'procedural_css_webgl_fallback',
      fallbackMode: 'procedural_backdrop',
      reason: 'Global fetch unavailable; returning procedural CSS/WebGL mood backdrop.',
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: procedural,
      endpointUrl: null,
    };
  }

  const endpointUrl = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(accountId)}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
  const cleanPrompt = [
    String(input.prompt || '').trim() || 'Minimal architectural obsidian stone and warm champagne brass atmospheric backdrop',
    'abstract atmospheric backdrop only, zero people, zero faces, zero food dishes, zero text, zero logos, subtle editorial lighting',
  ].join(', ');

  const timeoutMs = Math.max(1000, Math.min(30000, Number(input.timeoutMs) || 12000));
  const numSteps = Math.max(1, Math.min(8, Number(input.steps) || 4));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchFn(endpointUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: cleanPrompt,
        num_steps: numSteps,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: true,
        allowed: true,
        blocked: false,
        slot: validation.slot,
        source: 'procedural_css_webgl_fallback',
        fallbackMode: 'procedural_backdrop',
        reason: `Cloudflare FLUX.1 returned HTTP ${response.status}; gracefully fell back to procedural CSS/WebGL mood backdrop.`,
        imageDataUrl: null,
        mimeType: null,
        proceduralFallback: procedural,
        endpointUrl,
        httpStatus: response.status,
      };
    }

    const contentType = String(response.headers?.get?.('content-type') || '').toLowerCase();

    if (contentType.includes('application/json')) {
      const payload = (await response.json()) as {
        success?: boolean;
        result?: { image?: string };
      };
      const base64Image = String(payload?.result?.image || '').trim();
      if (base64Image) {
        const mime = base64Image.startsWith('/9j/') ? 'image/jpeg' : 'image/png';
        return {
          ok: true,
          allowed: true,
          blocked: false,
          slot: validation.slot,
          source: 'cloudflare_flux_1_schnell',
          fallbackMode: 'ai_backdrop',
          reason: `Generated ${validation.slot} backdrop via Cloudflare Workers AI FLUX.1-schnell.`,
          imageDataUrl: `data:${mime};base64,${base64Image}`,
          mimeType: mime,
          proceduralFallback: procedural,
          endpointUrl,
          httpStatus: response.status,
        };
      }
    } else {
      const arrayBuf = await response.arrayBuffer();
      if (arrayBuf && arrayBuf.byteLength > 0) {
        const mime = contentType.startsWith('image/')
          ? contentType.split(';')[0].trim()
          : 'image/png';
        const base64 = Buffer.from(arrayBuf).toString('base64');
        return {
          ok: true,
          allowed: true,
          blocked: false,
          slot: validation.slot,
          source: 'cloudflare_flux_1_schnell',
          fallbackMode: 'ai_backdrop',
          reason: `Generated ${validation.slot} backdrop via Cloudflare Workers AI FLUX.1-schnell.`,
          imageDataUrl: `data:${mime};base64,${base64}`,
          mimeType: mime,
          proceduralFallback: procedural,
          endpointUrl,
          httpStatus: response.status,
        };
      }
    }

    return {
      ok: true,
      allowed: true,
      blocked: false,
      slot: validation.slot,
      source: 'procedural_css_webgl_fallback',
      fallbackMode: 'procedural_backdrop',
      reason: 'Cloudflare FLUX.1 returned empty image payload; fell back to procedural CSS/WebGL mood backdrop.',
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: procedural,
      endpointUrl,
      httpStatus: response.status,
    };
  } catch (err) {
    const errLabel = err instanceof Error && err.name === 'AbortError'
      ? `timed out after ${timeoutMs}ms`
      : 'network/fetch failure';
    return {
      ok: true,
      allowed: true,
      blocked: false,
      slot: validation.slot,
      source: 'procedural_css_webgl_fallback',
      fallbackMode: 'procedural_backdrop',
      reason: `Cloudflare FLUX.1 request ${errLabel}; gracefully fell back to procedural CSS/WebGL mood backdrop.`,
      imageDataUrl: null,
      mimeType: null,
      proceduralFallback: procedural,
      endpointUrl,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Renders either a real client-supplied photograph OR a Luxury Typographic Card /
 * Client-Photo-Ready slot — guaranteeing zero fake AI photos or duplicate stock imagery
 * for menus, services, team portraits, interiors, or properties.
 */
export function renderClientPhotoReadyOrTypographicCard(
  options: TypographicCardOrClientSlotOptions,
): {
  mode: 'real_client_photo' | 'typographic_card_or_client_slot';
  html: string;
} {
  const safeTitle = escapeHtmlBasic(options.title);
  const safeSubtitle = options.subtitle ? escapeHtmlBasic(options.subtitle) : '';
  const safeBadge = options.badgeText ? escapeHtmlBasic(options.badgeText) : 'Client-Photo Ready';
  const priceText =
    options.priceInr !== null && options.priceInr !== undefined && String(options.priceInr).trim() !== ''
      ? typeof options.priceInr === 'number'
        ? `₹${options.priceInr.toLocaleString('en-IN')}`
        : escapeHtmlBasic(String(options.priceInr))
      : '';
  const safePhoto =
    options.clientPhotoUrl && /^https?:\/\//i.test(options.clientPhotoUrl.trim())
      ? escapeHtmlBasic(options.clientPhotoUrl.trim())
      : null;

  if (safePhoto) {
    const safeAlt = escapeHtmlBasic(options.clientPhotoAlt || options.title);
    return {
      mode: 'real_client_photo',
      html: `<article class="corpos-authentic-card" data-media-slot="${escapeHtmlBasic(options.slot)}" data-media-source="client_real_photo">
  <figure class="corpos-authentic-card__media"><img src="${safePhoto}" alt="${safeAlt}" loading="lazy" /></figure>
  <div class="corpos-authentic-card__body">
    <div class="corpos-authentic-card__row"><h3>${safeTitle}</h3>${priceText ? `<span class="corpos-authentic-card__price" style="font-variant-numeric:tabular-nums">${priceText}</span>` : ''}</div>
    ${safeSubtitle ? `<p>${safeSubtitle}</p>` : ''}
  </div>
</article>`,
    };
  }

  return {
    mode: 'typographic_card_or_client_slot',
    html: `<article class="corpos-typographic-card" data-media-slot="${escapeHtmlBasic(options.slot)}" data-media-source="typographic_card_or_client_slot">
  <div class="corpos-typographic-card__head">
    <span class="corpos-typographic-card__tag">${safeBadge}</span>
    ${priceText ? `<span class="corpos-typographic-card__price" style="font-variant-numeric:tabular-nums">${priceText}</span>` : ''}
  </div>
  <h3 class="corpos-typographic-card__title">${safeTitle}</h3>
  ${safeSubtitle ? `<p class="corpos-typographic-card__sub">${safeSubtitle}</p>` : ''}
  <p class="corpos-typographic-card__note">Reserved for your verified real photography &mdash; zero fake AI stock photos.</p>
</article>`,
  };
}
