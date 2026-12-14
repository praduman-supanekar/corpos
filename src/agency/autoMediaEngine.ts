/**
 * CorpOS v4.21.0 — Part 17: Auto AI Image & HD Background Video Studio Engine
 * (`src/agency/autoMediaEngine.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`, `Buffer`), ZERO external npm dependencies.
 * Zero secrets stored in SQLite or embedded in HTML.
 *
 * Capabilities:
 *  1. Cloudflare Workers AI (`@cf/black-forest-labs/flux-1-schnell`, 10,000 free Neurons/day)
 *     using env-only `CORPOS_CF_ACCOUNT_ID` + `CORPOS_CF_TOKEN` (max 3 images/build).
 *  2. Pixabay Free Commercial-Safe HD Video API using optional env-only `CORPOS_PIXABAY_KEY`.
 *  3. Client Photo Priority: always prioritizes client-supplied photos first and only
 *     auto-generates missing slots (`cover`, `feature`, `ambiance`).
 */

import type {
  NicheCraftPlaybook,
  NicheStyleVariant,
} from './nicheCraftPlaybooks.ts';
import { uploadMediaToCloudflareR2 } from './r2MediaHosting.ts';
import {
  ALLOWED_AI_SLOTS,
  BLOCKED_AI_SLOTS,
  MEDIA_SLOT_POLICY,
  validateMediaSlot,
  generateBackdropImage,
  renderClientPhotoReadyOrTypographicCard,
  type AllowedAiSlot,
  type BlockedAiSlot,
  type MediaSlotPolicy,
  type MediaSlotValidationResult,
  type GenerateBackdropImageInput,
} from './mediaGuardrail.ts';

export {
  ALLOWED_AI_SLOTS,
  BLOCKED_AI_SLOTS,
  MEDIA_SLOT_POLICY,
  validateMediaSlot,
  generateBackdropImage,
  renderClientPhotoReadyOrTypographicCard,
};
export type {
  AllowedAiSlot,
  BlockedAiSlot,
  MediaSlotPolicy,
  MediaSlotValidationResult,
  GenerateBackdropImageInput,
};

export const CLOUDFLARE_FLUX_MODEL = '@cf/black-forest-labs/flux-1-schnell';
export const PIXABAY_VIDEOS_ENDPOINT = 'https://pixabay.com/api/videos/';

export interface FluxImageGenerationOptions {
  prompt: string;
  accountId: string;
  apiToken: string;
  slot?: string;
  steps?: number;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export interface FluxImageGenerationResult {
  ok: boolean;
  dataUri?: string;
  mimeType?: string;
  blocked?: boolean;
  fallbackMode?: 'typographic_card_or_client_slot' | null;
  slot?: string;
  error?: string;
}

export interface PixabayVideoFetchOptions {
  query: string;
  apiKey: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

export interface PixabayVideoFetchResult {
  ok: boolean;
  videoUrl?: string;
  attribution?: string;
  error?: string;
}

export interface AutoMediaClientPhotos {
  cover?: string | null;
  feature?: string | null;
  ambiance?: string | null;
  list?: string[];
}

export interface AutoMediaPack {
  coverImageUri: string | null;
  featureImageUri: string | null;
  ambianceImageUri: string | null;
  backgroundVideoUrl: string | null;
  generatedImageCount: number;
  clientPhotoCount: number;
  r2UploadedCount?: number;
  videoSource: 'explicit' | 'pixabay' | 'none';
  videoAttribution: string | null;
  warnings: string[];
  notes: string[];
  summary: string;
  mediaSlotPolicy?: MediaSlotPolicy;
}

export interface BuildAutoMediaPackOptions {
  brief: {
    company: string;
    niche: string;
    city?: string | null;
    videoHeroUrl?: string | null;
  };
  playbook: NicheCraftPlaybook;
  variant: NicheStyleVariant;
  clientPhotos?: AutoMediaClientPhotos | string[] | null;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  disableMedia?: boolean;
}

function readRuntimeEnv(
  override?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (override) return override;
  if (typeof process !== 'undefined' && process.env) return process.env;
  return {};
}

function redactSecret(text: string, secrets: string[]): string {
  let out = String(text || '');
  for (const s of secrets) {
    if (s && s.length >= 6) {
      out = out.split(s).join('[REDACTED]');
    }
  }
  return out;
}

function sanitizeImageCandidate(raw: string | null | undefined): string | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  if (/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\//i.test(trimmed) && !/[\u0000-\u0020<>"'`\\]/.test(trimmed)) {
    try {
      const u = new URL(trimmed);
      if (u.protocol === 'https:' && !u.username && !u.password) {
        return u.toString();
      }
    } catch {
      return null;
    }
  }
  if (/^(?:\.\/)?[A-Za-z0-9][A-Za-z0-9._/-]{0,240}$/.test(trimmed) && !trimmed.includes('..')) {
    return trimmed;
  }
  return null;
}

function sanitizeVideoUrlCandidate(raw: string | null | undefined): string | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed || !/^https:\/\//i.test(trimmed) || /[\u0000-\u0020<>"'`\\]/.test(trimmed)) {
    return null;
  }
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    return u.toString();
  } catch {
    return null;
  }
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

/**
 * Generates a single photorealistic, text-free studio image using Cloudflare Workers AI
 * (`@cf/black-forest-labs/flux-1-schnell`). Handles both JSON `{ result: { image } }`
 * and raw binary `image/jpeg` / `image/png` responses gracefully.
 */
export async function generateCloudflareFluxImage(
  options: FluxImageGenerationOptions,
): Promise<FluxImageGenerationResult> {
  // Enforce Zero-Fake Media Guardrail whenever a slot is specified
  if (options.slot !== undefined) {
    const slotCheck = validateMediaSlot(options.slot);
    if (!slotCheck.allowed) {
      return {
        ok: false,
        blocked: true,
        fallbackMode: 'typographic_card_or_client_slot',
        slot: slotCheck.slot,
        error: slotCheck.reason,
      };
    }
  }

  const accountId = String(options.accountId || '').trim();
  const apiToken = String(options.apiToken || '').trim();
  const cleanPrompt = String(options.prompt || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 2000);
  const steps = Math.min(8, Math.max(1, Math.floor(Number(options.steps ?? 4) || 4)));
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 35_000;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  if (!accountId || !apiToken) {
    return { ok: false, error: 'CF_AI_CREDENTIALS_MISSING' };
  }
  if (!cleanPrompt) {
    return { ok: false, error: 'EMPTY_IMAGE_PROMPT' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'FETCH_UNAVAILABLE' };
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    accountId,
  )}/ai/run/${CLOUDFLARE_FLUX_MODEL}`;

  try {
    // Cloudflare Workers AI @cf/black-forest-labs/flux-1-schnell strictly accepts ONLY { prompt, steps }
    const res = await fetchWithTimeout(
      fetchImpl,
      endpoint,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: cleanPrompt,
          steps,
        }),
      },
      timeoutMs,
    );

    if (!res.ok) {
      return { ok: false, error: `Flux HTTP ${res.status}` };
    }

    const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();

    if (contentType.includes('image/')) {
      const mimeType = contentType.includes('image/png')
        ? 'image/png'
        : contentType.includes('image/webp')
          ? 'image/webp'
          : 'image/jpeg';
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) {
        return { ok: false, error: 'CF_FLUX_EMPTY_BINARY' };
      }
      return {
        ok: true,
        mimeType,
        dataUri: `data:${mimeType};base64,${buf.toString('base64')}`,
      };
    }

    const rawText = await res.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return { ok: false, error: 'CF_FLUX_INVALID_JSON' };
    }

    const base64Img = String(
      parsed?.result?.image || parsed?.image || '',
    ).trim();
    if (!base64Img) {
      return { ok: false, error: 'CF_FLUX_MISSING_IMAGE_FIELD' };
    }

    if (/^data:image\//i.test(base64Img)) {
      return {
        ok: true,
        mimeType: base64Img.includes('image/png') ? 'image/png' : 'image/jpeg',
        dataUri: base64Img,
      };
    }

    const isPng = base64Img.startsWith('iVBOR');
    const mimeType = isPng ? 'image/png' : 'image/jpeg';
    return {
      ok: true,
      mimeType,
      dataUri: `data:${mimeType};base64,${base64Img}`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'CF_FLUX_ERROR');
    return {
      ok: false,
      error: redactSecret(msg, [apiToken, accountId]),
    };
  }
}

/**
 * Fetches a commercial-safe HD background video URL from Pixabay Video API
 * matched to the business vertical's ambient mood query.
 */
export async function fetchPixabayNicheVideo(
  options: PixabayVideoFetchOptions,
): Promise<PixabayVideoFetchResult> {
  const apiKey = String(options.apiKey || '').trim();
  const query = String(options.query || '').trim();
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 15_000;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;

  if (!apiKey) {
    return { ok: false, error: 'PIXABAY_KEY_MISSING' };
  }
  if (!query) {
    return { ok: false, error: 'EMPTY_VIDEO_QUERY' };
  }
  if (typeof fetchImpl !== 'function') {
    return { ok: false, error: 'FETCH_UNAVAILABLE' };
  }

  const url = `${PIXABAY_VIDEOS_ENDPOINT}?key=${encodeURIComponent(
    apiKey,
  )}&q=${encodeURIComponent(query)}&per_page=5&safesearch=true`;

  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      url,
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
      },
      timeoutMs,
    );
    if (!res.ok) {
      return { ok: false, error: `Pixabay HTTP ${res.status}` };
    }

    const data = (await res.json()) as any;
    const hits = Array.isArray(data?.hits) ? data.hits : [];
    for (const hit of hits) {
      const candidate =
        hit?.videos?.medium?.url ||
        hit?.videos?.large?.url ||
        hit?.videos?.small?.url ||
        '';
      const safeUrl = sanitizeVideoUrlCandidate(candidate);
      if (safeUrl) {
        return {
          ok: true,
          videoUrl: safeUrl,
          attribution: 'Video via Pixabay',
        };
      }
    }
    return { ok: false, error: 'PIXABAY_NO_MATCHING_VIDEOS' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'PIXABAY_ERROR');
    return {
      ok: false,
      error: redactSecret(msg, [apiKey]),
    };
  }
}

function normalizeClientPhotos(
  clientPhotos?: AutoMediaClientPhotos | string[] | null,
): {
  cover: string | null;
  feature: string | null;
  ambiance: string | null;
  count: number;
} {
  if (!clientPhotos) {
    return { cover: null, feature: null, ambiance: null, count: 0 };
  }

  if (Array.isArray(clientPhotos)) {
    const valid = clientPhotos
      .map((u) => sanitizeImageCandidate(u))
      .filter((u): u is string => Boolean(u));
    return {
      cover: valid[0] || null,
      feature: valid[1] || null,
      ambiance: valid[2] || null,
      count: Math.min(3, valid.length),
    };
  }

  const list = Array.isArray(clientPhotos.list)
    ? clientPhotos.list
        .map((u) => sanitizeImageCandidate(u))
        .filter((u): u is string => Boolean(u))
    : [];

  let listCursor = 0;
  const pickSlot = (explicit?: string | null): string | null => {
    const safeExplicit = sanitizeImageCandidate(explicit);
    if (safeExplicit) return safeExplicit;
    if (listCursor < list.length) {
      const val = list[listCursor];
      listCursor += 1;
      return val;
    }
    return null;
  };

  const cover = pickSlot(clientPhotos.cover);
  const feature = pickSlot(clientPhotos.feature);
  const ambiance = pickSlot(clientPhotos.ambiance);
  const count = [cover, feature, ambiance].filter(Boolean).length;
  return { cover, feature, ambiance, count };
}

/**
 * Orchestrates up to 3 bespoke Cloudflare Flux AI studio images + 1 Pixabay HD
 * background video per build while prioritizing client-supplied real photos first
 * and strictly respecting `--no-media` and `CORPOS_HERMETIC_TEST=1` isolation.
 */
export async function buildAutoMediaPack(
  options: BuildAutoMediaPackOptions,
): Promise<AutoMediaPack> {
  const warnings: string[] = [];
  const notes: string[] = [];
  const pushUniqueNote = (note: string) => {
    const trimmed = String(note || '').trim();
    if (trimmed && !notes.includes(trimmed)) {
      notes.push(trimmed);
    }
  };
  const clientSlots = normalizeClientPhotos(options.clientPhotos);
  const explicitVideo = sanitizeVideoUrlCandidate(options.brief.videoHeroUrl);

  const pack: AutoMediaPack = {
    coverImageUri: clientSlots.cover,
    featureImageUri: clientSlots.feature,
    ambianceImageUri: clientSlots.ambiance,
    backgroundVideoUrl: explicitVideo,
    generatedImageCount: 0,
    clientPhotoCount: clientSlots.count,
    r2UploadedCount: 0,
    videoSource: explicitVideo ? 'explicit' : 'none',
    videoAttribution: null,
    warnings,
    notes,
    summary: '',
  };

  if (options.disableMedia === true) {
    pack.summary = formatAutoMediaSummary(pack);
    return pack;
  }

  const env = readRuntimeEnv(options.env);
  const hasInjectedFetch =
    typeof options.fetchImpl === 'function' &&
    options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' &&
        process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasInjectedFetch;

  if (isHermetic) {
    pack.summary = formatAutoMediaSummary(pack);
    return pack;
  }

  const cfAccountId = String(
    env.CORPOS_CF_ACCOUNT_ID || env.CLOUDFLARE_ACCOUNT_ID || '',
  ).trim();
  const cfToken = String(
    env.CORPOS_CF_TOKEN || env.CLOUDFLARE_API_TOKEN || '',
  ).trim();
  const pixabayKey = String(
    env.CORPOS_PIXABAY_KEY || env.PIXABAY_API_KEY || '',
  ).trim();

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const prompts = options.variant.mediaPrompts;

  // 1. Auto-generate ONLY missing atmospheric backdrop slots via Cloudflare Workers AI Flux (max 3/build)
  pack.mediaSlotPolicy = MEDIA_SLOT_POLICY;
  if (cfAccountId && cfToken) {
    const slotTasks: Array<{
      key: 'coverImageUri' | 'featureImageUri' | 'ambianceImageUri';
      mediaSlot: AllowedAiSlot;
      prompt: string;
    }> = [];

    if (!pack.coverImageUri) {
      slotTasks.push({ key: 'coverImageUri', mediaSlot: 'hero_backdrop', prompt: prompts.coverPrompt });
    }
    if (!pack.featureImageUri) {
      slotTasks.push({ key: 'featureImageUri', mediaSlot: 'section_mood', prompt: prompts.featurePrompt });
    }
    if (!pack.ambianceImageUri) {
      slotTasks.push({ key: 'ambianceImageUri', mediaSlot: 'ambient_texture', prompt: prompts.ambiancePrompt });
    }

    const cappedTasks = slotTasks.slice(0, 3);
    const results = await Promise.all(
      cappedTasks.map(async (task) => {
        const res = await generateCloudflareFluxImage({
          prompt: task.prompt,
          slot: task.mediaSlot,
          accountId: cfAccountId,
          apiToken: cfToken,
          steps: 4,
          fetchImpl,
        });
        return { key: task.key, res };
      }),
    );

    const companySlug = String(options.brief.company || 'site')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48) || 'site';

    for (const { key, res } of results) {
      if (res.ok && res.dataUri) {
        const ext = res.mimeType === 'image/png' ? 'png' : 'jpg';
        const r2Res = await uploadMediaToCloudflareR2({
          dataUri: res.dataUri,
          objectKey: `media/${companySlug}/${key}.${ext}`,
          env,
          fetchImpl,
        });
        pack[key] = r2Res.url || res.dataUri;
        pack.generatedImageCount += 1;
        if (r2Res.uploadedToR2) {
          pack.r2UploadedCount = (pack.r2UploadedCount || 0) + 1;
        }
      } else if (res.error) {
        const safeErr = redactSecret(res.error, [cfToken, cfAccountId]);
        warnings.push(`${key}: ${safeErr}`);
        const shortNote = /^Flux\b/i.test(safeErr) ? safeErr : `Flux ${safeErr}`;
        pushUniqueNote(shortNote);
      }
    }
  }

  // 2. Fetch optional Pixabay HD background video if not already provided via --video-hero
  if (!pack.backgroundVideoUrl && pixabayKey) {
    const videoRes = await fetchPixabayNicheVideo({
      query: prompts.videoQuery,
      apiKey: pixabayKey,
      fetchImpl,
    });
    if (videoRes.ok && videoRes.videoUrl) {
      pack.backgroundVideoUrl = videoRes.videoUrl;
      pack.videoSource = 'pixabay';
      pack.videoAttribution = videoRes.attribution || 'Video via Pixabay';
    } else if (videoRes.error) {
      const safeErr = redactSecret(videoRes.error, [pixabayKey]);
      warnings.push(`video: ${safeErr}`);
      const shortNote = /^Pixabay\b/i.test(safeErr) ? safeErr : `Pixabay ${safeErr}`;
      pushUniqueNote(shortNote);
    }
  }

  pack.summary = formatAutoMediaSummary(pack);
  return pack;
}

/**
 * Formats a concise human-readable summary of an AutoMediaPack for CLI output
 * and Creative Director prompt context (e.g. "3 Flux AI Images + 1 Pixabay HD Video",
 * or diagnostic failure note like "Procedural SVG & 3D Studio (Flux HTTP 400)").
 */
export function formatAutoMediaSummary(pack: AutoMediaPack | null | undefined): string {
  if (!pack) return 'Procedural SVG & 3D Studio (offline)';
  const parts: string[] = [];
  if (pack.clientPhotoCount > 0) {
    parts.push(
      `${pack.clientPhotoCount} Client Photo${pack.clientPhotoCount === 1 ? '' : 's'}`,
    );
  }
  if (pack.generatedImageCount > 0) {
    parts.push(
      `${pack.generatedImageCount} Flux AI Image${pack.generatedImageCount === 1 ? '' : 's'}`,
    );
  }
  if (pack.backgroundVideoUrl) {
    parts.push(
      pack.videoSource === 'pixabay'
        ? '1 Pixabay HD Video'
        : '1 Custom Hero Video',
    );
  }
  const diagNotes = Array.isArray(pack.notes)
    ? pack.notes.map((n) => String(n || '').trim()).filter(Boolean)
    : [];
  if (parts.length > 0) {
    return diagNotes.length > 0
      ? `${parts.join(' + ')} (${diagNotes.join('; ')})`
      : parts.join(' + ');
  }
  if (diagNotes.length > 0) {
    return `Procedural SVG & 3D Studio (${diagNotes.join('; ')})`;
  }
  return 'Procedural SVG & 3D Studio (offline / --no-media)';
}

