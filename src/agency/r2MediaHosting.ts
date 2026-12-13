/**
 * CorpOS v4.24.0 — Part 20 (§5): Fast CDN Media Hosting (Cloudflare R2) & Live Static Forms
 * (`src/agency/r2MediaHosting.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`, `Buffer`), ZERO external npm dependencies.
 * Capabilities:
 *  1. Cloudflare R2 Media Upload (`CORPOS_R2_UPLOAD_URL`, `CORPOS_R2_PUBLIC_URL`, `CORPOS_CF_TOKEN`)
 *     converts heavy base64 Flux AI images or client photos into fast public CDN image URLs.
 *     Automatically falls back to inline base64 when R2 env vars are unset or unavailable.
 *  2. Live Static Forms (Web3Forms `https://api.web3forms.com/submit`) helper with
 *     hidden honeypot spam protection and clean inline confirmation (falling back to
 *     local inline confirmation + WhatsApp handoff when `formAccessKey` is unset).
 *
 * Security Invariants:
 *  - SSRF-checks R2 upload & public base URLs (must be valid `https://` public hosts).
 *  - Sanitizes R2 object keys (blocks `..` path traversal).
 *  - NEVER leaks `CORPOS_CF_TOKEN` or `CORPOS_R2_*` credentials into HTML, errors, or SQLite.
 */

import { assertSsrfSafeUrl } from './websiteAuditor.ts';

export const WEB3FORMS_SUBMIT_ENDPOINT = 'https://api.web3forms.com/submit';

export interface R2MediaUploadOptions {
  dataUri?: string | null;
  bytes?: Uint8Array | Buffer;
  mimeType?: string;
  objectKey: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface R2MediaUploadResult {
  ok: boolean;
  url: string | null;
  uploadedToR2: boolean;
  fallbackUsed: boolean;
  objectKey: string;
  bytesUploaded: number;
  reason?: string;
}

function readRuntimeEnv(
  override?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (override) return override;
  if (typeof process !== 'undefined' && process.env) {
    return process.env as Record<string, string | undefined>;
  }
  return {};
}

function redactSecrets(text: string, secrets: string[]): string {
  let out = String(text || '');
  for (const s of secrets) {
    if (s && s.length >= 6) {
      out = out.split(s).join('[REDACTED]');
    }
  }
  return out;
}

export function sanitizeR2ObjectKey(rawKey: string): string {
  return String(rawKey || 'asset.jpg')
    .replace(/\\/g, '/')
    .split('/')
    .map((seg) =>
      seg
        .replace(/\.\./g, '')
        .replace(/[^a-zA-Z0-9._-]/g, '-')
        .replace(/-{2,}/g, '-')
        .replace(/^-+|-+$/g, ''),
    )
    .filter(Boolean)
    .join('/')
    .slice(0, 180) || 'asset.jpg';
}

function decodeBase64DataUri(dataUri: string): {
  bytes: Buffer;
  mimeType: string;
} | null {
  const m = String(dataUri || '')
    .trim()
    .match(/^data:(image\/(?:jpeg|jpg|png|webp|avif));base64,([A-Za-z0-9+/=\s]+)$/i);
  if (!m) return null;
  const mimeType = m[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : m[1].toLowerCase();
  const bytes = Buffer.from(m[2].replace(/\s+/g, ''), 'base64');
  if (bytes.byteLength === 0) return null;
  return { bytes, mimeType };
}

/**
 * Uploads an image (Flux base64 data URI or raw bytes) to Cloudflare R2 if configured
 * (`CORPOS_R2_UPLOAD_URL` + `CORPOS_R2_PUBLIC_URL` + `CORPOS_CF_TOKEN`).
 * Falls back cleanly to the original base64 `dataUri` whenever R2 env vars are unset or upload fails.
 */
export async function uploadMediaToCloudflareR2(
  options: R2MediaUploadOptions,
): Promise<R2MediaUploadResult> {
  const cleanKey = sanitizeR2ObjectKey(options.objectKey);
  const fallbackUri = options.dataUri ? String(options.dataUri).trim() : null;

  const env = readRuntimeEnv(options.env);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const hasMockedFetch =
    typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasMockedFetch;

  const uploadBaseRaw = String(env.CORPOS_R2_UPLOAD_URL || '').trim().replace(/\/+$/, '');
  const publicBaseRaw = String(env.CORPOS_R2_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  const token = String(
    env.CORPOS_R2_TOKEN || env.CORPOS_CF_TOKEN || env.CLOUDFLARE_API_TOKEN || '',
  ).trim();

  if (isHermetic || !uploadBaseRaw || !publicBaseRaw || !token) {
    return {
      ok: Boolean(fallbackUri),
      url: fallbackUri,
      uploadedToR2: false,
      fallbackUsed: true,
      objectKey: cleanKey,
      bytesUploaded: 0,
      reason: isHermetic ? 'HERMETIC_TEST_MODE' : 'R2_ENV_UNSET_FALLBACK_BASE64',
    };
  }

  // Enforce strict HTTPS & SSRF safety on R2 endpoints
  const uploadCheck = assertSsrfSafeUrl(uploadBaseRaw);
  const publicCheck = assertSsrfSafeUrl(publicBaseRaw);
  if (
    !uploadCheck.safe ||
    !publicCheck.safe ||
    !uploadBaseRaw.startsWith('https://') ||
    !publicBaseRaw.startsWith('https://')
  ) {
    return {
      ok: Boolean(fallbackUri),
      url: fallbackUri,
      uploadedToR2: false,
      fallbackUsed: true,
      objectKey: cleanKey,
      bytesUploaded: 0,
      reason: 'R2_ENDPOINT_SSRF_OR_NON_HTTPS_BLOCKED',
    };
  }

  let bodyBytes: Uint8Array | null = null;
  let mimeType = options.mimeType || 'image/jpeg';

  if (options.bytes && options.bytes.byteLength > 0) {
    bodyBytes = options.bytes;
  } else if (fallbackUri) {
    const decoded = decodeBase64DataUri(fallbackUri);
    if (decoded) {
      bodyBytes = decoded.bytes;
      mimeType = decoded.mimeType;
    }
  }

  if (!bodyBytes || bodyBytes.byteLength === 0) {
    return {
      ok: Boolean(fallbackUri),
      url: fallbackUri,
      uploadedToR2: false,
      fallbackUsed: true,
      objectKey: cleanKey,
      bytesUploaded: 0,
      reason: 'NO_UPLOADABLE_IMAGE_BYTES',
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: Boolean(fallbackUri),
      url: fallbackUri,
      uploadedToR2: false,
      fallbackUsed: true,
      objectKey: cleanKey,
      bytesUploaded: 0,
      reason: 'FETCH_UNAVAILABLE',
    };
  }

  const targetUploadUrl = `${uploadBaseRaw}/${cleanKey}`;
  const publicCdnUrl = `${publicBaseRaw}/${cleanKey}`;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 20_000;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(targetUploadUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
      body: new Uint8Array(bodyBytes),
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: Boolean(fallbackUri),
        url: fallbackUri,
        uploadedToR2: false,
        fallbackUsed: true,
        objectKey: cleanKey,
        bytesUploaded: 0,
        reason: `R2_UPLOAD_HTTP_${res.status}`,
      };
    }

    return {
      ok: true,
      url: publicCdnUrl,
      uploadedToR2: true,
      fallbackUsed: false,
      objectKey: cleanKey,
      bytesUploaded: bodyBytes.byteLength,
    };
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'R2_UPLOAD_ERROR'),
      [token],
    );
    return {
      ok: Boolean(fallbackUri),
      url: fallbackUri,
      uploadedToR2: false,
      fallbackUsed: true,
      objectKey: cleanKey,
      bytesUploaded: 0,
      reason: msg,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Validates a public-safe Web3Forms access key (UUID or alphanumeric-dash token, 12..80 chars).
 * Rejects private API key prefixes (`AIza`, `gsk_`, `sk-`, `ghp_`) and HTML characters.
 */
export function sanitizeWeb3FormsAccessKey(raw: string | null | undefined): string | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.length < 12 || trimmed.length > 80) return null;
  if (/^(?:AIza|gsk_|sk-|ghp_|ya29\.)/i.test(trimmed)) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

/**
 * Resolves optional Web3Forms access key from ClientBrief (`formAccessKey` / `form_access_key`)
 * or environment (`CORPOS_WEB3FORMS_KEY`). Returns null when unset.
 */
export function resolveClientFormAccessKey(options: {
  formAccessKey?: string | null;
  env?: Record<string, string | undefined>;
} = {}): string | null {
  const fromBrief = sanitizeWeb3FormsAccessKey(options.formAccessKey);
  if (fromBrief) return fromBrief;
  const env = readRuntimeEnv(options.env);
  return sanitizeWeb3FormsAccessKey(env.CORPOS_WEB3FORMS_KEY);
}

/**
 * Builds hidden Web3Forms fields including mandatory honeypot `botcheck` anti-spam field.
 */
export function buildWeb3FormsHiddenFieldsHtml(
  accessKey: string,
  subject: string,
): string {
  const safeKey = sanitizeWeb3FormsAccessKey(accessKey);
  if (!safeKey) return '';
  const safeSubject = String(subject || 'New Website Enquiry')
    .replace(/[<>"'&]/g, '')
    .trim()
    .slice(0, 120);
  return [
    `<input type="hidden" name="access_key" value="${safeKey}" />`,
    `<input type="hidden" name="subject" value="${safeSubject}" />`,
    `<input type="checkbox" name="botcheck" style="display:none;" tabindex="-1" autocomplete="off" aria-hidden="true" />`,
  ].join('\n        ');
}
