/**
 * CorpOS v4.24.0 — Part 20 (§4): Clean Web Reader (`src/agency/jinaReaderClient.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`), ZERO external npm dependencies.
 * Integrates Jina Reader API (`GET https://r.jina.ai/${url}`, keyless up to 20 RPM
 * or with optional `Authorization: Bearer ${CORPOS_JINA_KEY}`).
 *
 * Security Invariants:
 *  - Strict SSRF validation via `assertSsrfSafeUrl()` BEFORE calling Jina Reader.
 *  - Hard 50 KB (`51200` bytes) response body cap.
 *  - Prompt-injection stripping + `EXTERNAL_UNTRUSTED` provenance tagging.
 *  - Zero secret leakage (`CORPOS_JINA_KEY` never returned or persisted).
 */

import { assertSsrfSafeUrl, sanitizeUntrustedHtml } from './websiteAuditor.ts';

export const JINA_READER_BASE_URL = 'https://r.jina.ai/';
export const JINA_READER_MAX_BYTES = 50 * 1024; // 50 KB

export interface JinaReaderOptions {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  maxBytes?: number;
}

export interface JinaReaderResult {
  ok: boolean;
  url: string;
  ssrfBlocked: boolean;
  ssrfReason: string | null;
  title: string | null;
  markdown: string;
  bytesRead: number;
  truncated: boolean;
  injectionsStripped: number;
  usedApiKey: boolean;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  skipped?: boolean;
  error?: string;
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

async function readCappedText(
  res: Response,
  maxBytes: number,
): Promise<{ text: string; bytesRead: number; truncated: boolean }> {
  const reader = res.body?.getReader?.();
  if (!reader) {
    const full = await res.text();
    const buf = Buffer.from(full, 'utf8');
    if (buf.byteLength > maxBytes) {
      return {
        text: buf.subarray(0, maxBytes).toString('utf8'),
        bytesRead: maxBytes,
        truncated: true,
      };
    }
    return { text: full, bytesRead: buf.byteLength, truncated: false };
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
  let truncated = false;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    if (total + value.byteLength > maxBytes) {
      const remaining = Math.max(0, maxBytes - total);
      if (remaining > 0) {
        chunks.push(value.subarray(0, remaining));
        total += remaining;
      }
      truncated = true;
      try {
        await reader.cancel();
      } catch {
        // Ignore cancel errors
      }
      break;
    }
    chunks.push(value);
    total += value.byteLength;
  }

  const merged = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  return {
    text: merged.toString('utf8'),
    bytesRead: total,
    truncated,
  };
}

function extractMarkdownTitle(markdown: string): string | null {
  const titleLine = markdown.match(/^Title:\s*(.+)$/im);
  if (titleLine && titleLine[1]) {
    return titleLine[1].trim().slice(0, 140);
  }
  const h1Line = markdown.match(/^#\s+(.+)$/m);
  if (h1Line && h1Line[1]) {
    return h1Line[1].trim().slice(0, 140);
  }
  return null;
}

/**
 * Fetches clean LLM-ready Markdown for any SSRF-safe public URL via Jina Reader API.
 */
export async function readUrlWithJinaReader(
  rawUrl: string,
  options: JinaReaderOptions = {},
): Promise<JinaReaderResult> {
  const ssrf = assertSsrfSafeUrl(rawUrl);
  if (!ssrf.safe || !ssrf.normalizedUrl) {
    return {
      ok: false,
      url: String(rawUrl || ''),
      ssrfBlocked: true,
      ssrfReason: ssrf.reason || 'Blocked unsafe URL.',
      title: null,
      markdown: '',
      bytesRead: 0,
      truncated: false,
      injectionsStripped: 0,
      usedApiKey: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: `SSRF_BLOCKED: ${ssrf.reason || 'Blocked unsafe URL.'}`,
    };
  }

  const env = readRuntimeEnv(options.env);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const hasMockedFetch =
    typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasMockedFetch;

  if (isHermetic) {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      ssrfBlocked: false,
      ssrfReason: null,
      title: null,
      markdown: '',
      bytesRead: 0,
      truncated: false,
      injectionsStripped: 0,
      usedApiKey: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK',
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      ssrfBlocked: false,
      ssrfReason: null,
      title: null,
      markdown: '',
      bytesRead: 0,
      truncated: false,
      injectionsStripped: 0,
      usedApiKey: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'FETCH_UNAVAILABLE',
    };
  }

  const jinaKey = String(env.CORPOS_JINA_KEY || '').trim();
  const maxBytes =
    typeof options.maxBytes === 'number' && options.maxBytes > 0
      ? Math.min(options.maxBytes, JINA_READER_MAX_BYTES)
      : JINA_READER_MAX_BYTES;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 20_000;

  const headers: Record<string, string> = {
    Accept: 'text/markdown, text/plain;q=0.9',
    'X-Return-Format': 'markdown',
  };
  if (jinaKey) {
    headers.Authorization = `Bearer ${jinaKey}`;
  }

  const endpoint = `${JINA_READER_BASE_URL}${ssrf.normalizedUrl}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(endpoint, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        ok: false,
        url: ssrf.normalizedUrl,
        ssrfBlocked: false,
        ssrfReason: null,
        title: null,
        markdown: '',
        bytesRead: 0,
        truncated: false,
        injectionsStripped: 0,
        usedApiKey: Boolean(jinaKey),
        trustLevel: 'EXTERNAL_UNTRUSTED',
        skipped: res.status === 429 || res.status === 503,
        error: `Jina Reader HTTP ${res.status}`,
      };
    }

    const { text: rawBody, bytesRead, truncated: rawTruncated } = await readCappedText(res, maxBytes);
    const { cleanText: sanitizedText, injectionsStripped } = sanitizeUntrustedHtml(rawBody);
    const sanitizedBuf = Buffer.from(sanitizedText, 'utf8');
    const truncated = rawTruncated || sanitizedBuf.byteLength > maxBytes;
    const cleanText =
      sanitizedBuf.byteLength > maxBytes
        ? sanitizedBuf.subarray(0, maxBytes).toString('utf8')
        : sanitizedText;
    const title = extractMarkdownTitle(cleanText);

    return {
      ok: cleanText.length > 0,
      url: ssrf.normalizedUrl,
      ssrfBlocked: false,
      ssrfReason: null,
      title,
      markdown: cleanText,
      bytesRead,
      truncated,
      injectionsStripped,
      usedApiKey: Boolean(jinaKey),
      trustLevel: 'EXTERNAL_UNTRUSTED',
      ...(cleanText.length === 0 ? { error: 'JINA_EMPTY_CONTENT' } : {}),
    };
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'JINA_READER_ERROR'),
      [jinaKey],
    );
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      ssrfBlocked: false,
      ssrfReason: null,
      title: null,
      markdown: '',
      bytesRead: 0,
      truncated: false,
      injectionsStripped: 0,
      usedApiKey: Boolean(jinaKey),
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: msg,
    };
  } finally {
    clearTimeout(timer);
  }
}
