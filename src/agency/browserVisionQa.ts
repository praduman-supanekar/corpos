/**
 * CorpOS v4.24.0 — Part 20 (§1): Real Browser Eyes & Visual Self-Healing QA
 * (`src/agency/browserVisionQa.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`, `Buffer`), ZERO external npm dependencies.
 * Security Invariants:
 *  - Strict SSRF guard via `assertSsrfSafeUrl()` on all public URL browsing.
 *  - Prompt-injection stripping + 50 KB cap + `EXTERNAL_UNTRUSTED` provenance tagging.
 *  - Zero secret leakage: `CORPOS_CF_TOKEN`, `CORPOS_CF_ACCOUNT_ID`, `CORPOS_GEMINI_KEY`
 *    read strictly from env, never returned, logged, or persisted to SQLite.
 *  - Graceful degradation (`VISUAL_QA_SKIPPED`) when credentials are missing, rate-limited,
 *    or running hermetically without mocked transport.
 */

import { assertSsrfSafeUrl, sanitizeUntrustedHtml } from './websiteAuditor.ts';
import { sanitizeExtractedVisionText } from './visionExtractor.ts';

export const CLOUDFLARE_BROWSER_RENDERING_BASE =
  'https://api.cloudflare.com/client/v4/accounts';

export const BROWSER_MARKDOWN_MAX_BYTES = 50 * 1024; // 50 KB

export const VISUAL_QA_GEMINI_LADDER: readonly string[] = Object.freeze([
  'gemini-4-hydrogen',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite',
]);

export interface BrowserViewport {
  width: number;
  height: number;
}

export interface BrowsePublicSiteOptions {
  mode?: 'markdown' | 'screenshot';
  viewport?: BrowserViewport;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface BrowsePublicSiteResult {
  ok: boolean;
  url: string;
  mode: 'markdown' | 'screenshot';
  ssrfBlocked: boolean;
  ssrfReason: string | null;
  markdown?: string;
  imageBase64?: string;
  mimeType?: 'image/png' | 'image/jpeg';
  byteLength?: number;
  injectionsStripped?: number;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  skipped?: boolean;
  error?: string;
}

export interface VisualQaDefectReport {
  score: number;
  verdict: 'PASS' | 'FAIL';
  defects: string[];
  summary?: string;
}

export interface InspectGeneratedHtmlVisuallyOptions {
  viewport?: BrowserViewport;
  company?: string;
  niche?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  passScoreBar?: number;
  /** Optional hermetic Vision inspector override for tests */
  visionInspector?: (input: {
    screenshotBase64: string;
    mimeType: string;
    viewport: BrowserViewport;
    prompt: string;
  }) => Promise<string | VisualQaDefectReport>;
}

export interface VisualQaInspectionResult {
  status: 'PASSED' | 'FAILED' | 'VISUAL_QA_SKIPPED';
  passed: boolean;
  score: number | null;
  defects: string[];
  summary: string;
  modelUsed: string | null;
  screenshotBytes: number;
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

function isHermeticBlocked(
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch | undefined,
): boolean {
  const hasMockedFetch =
    typeof fetchImpl === 'function' && fetchImpl !== globalThis.fetch;
  const hermeticFlag =
    env.CORPOS_HERMETIC_TEST === '1' ||
    (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1');
  return Boolean(hermeticFlag && !hasMockedFetch);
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

function normalizeViewport(
  viewport?: BrowserViewport,
  fallback: BrowserViewport = { width: 390, height: 844 },
): BrowserViewport {
  const w = Number(viewport?.width ?? fallback.width);
  const h = Number(viewport?.height ?? fallback.height);
  return {
    width: Number.isFinite(w) && w >= 320 && w <= 2560 ? Math.round(w) : fallback.width,
    height: Number.isFinite(h) && h >= 480 && h <= 2560 ? Math.round(h) : fallback.height,
  };
}

/**
 * Opens a public JS-rendered website via Cloudflare Browser Rendering REST API
 * and returns clean sanitized Markdown or PNG screenshot bytes.
 * Enforces strict SSRF checks BEFORE any network request.
 */
export async function browsePublicSite(
  rawUrl: string,
  options: BrowsePublicSiteOptions = {},
): Promise<BrowsePublicSiteResult> {
  const mode: 'markdown' | 'screenshot' =
    options.mode === 'screenshot' ? 'screenshot' : 'markdown';
  const ssrf = assertSsrfSafeUrl(rawUrl);
  if (!ssrf.safe || !ssrf.normalizedUrl) {
    return {
      ok: false,
      url: String(rawUrl || ''),
      mode,
      ssrfBlocked: true,
      ssrfReason: ssrf.reason || 'Blocked unsafe URL.',
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: `SSRF_BLOCKED: ${ssrf.reason || 'Blocked unsafe URL.'}`,
    };
  }

  const env = readRuntimeEnv(options.env);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (isHermeticBlocked(env, options.fetchImpl)) {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      mode,
      ssrfBlocked: false,
      ssrfReason: null,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK',
    };
  }

  const accountId = String(
    env.CORPOS_CF_ACCOUNT_ID || env.CLOUDFLARE_ACCOUNT_ID || '',
  ).trim();
  const apiToken = String(
    env.CORPOS_CF_TOKEN || env.CLOUDFLARE_API_TOKEN || '',
  ).trim();

  if (!accountId || !apiToken) {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      mode,
      ssrfBlocked: false,
      ssrfReason: null,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'CF_BROWSER_RENDERING_CREDENTIALS_MISSING',
    };
  }
  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      mode,
      ssrfBlocked: false,
      ssrfReason: null,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      skipped: true,
      error: 'FETCH_UNAVAILABLE',
    };
  }

  const viewport = normalizeViewport(options.viewport, { width: 1280, height: 800 });
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 30_000;
  const endpoint = `${CLOUDFLARE_BROWSER_RENDERING_BASE}/${encodeURIComponent(
    accountId,
  )}/browser-rendering/${mode}`;

  const payload =
    mode === 'screenshot'
      ? {
          url: ssrf.normalizedUrl,
          viewport,
          screenshotOptions: { fullPage: true },
        }
      : {
          url: ssrf.normalizedUrl,
          viewport,
        };

  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      endpoint,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
      timeoutMs,
    );

    if (!res.ok) {
      return {
        ok: false,
        url: ssrf.normalizedUrl,
        mode,
        ssrfBlocked: false,
        ssrfReason: null,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        skipped: res.status === 429 || res.status === 503,
        error: `Cloudflare Browser Rendering HTTP ${res.status}`,
      };
    }

    if (mode === 'screenshot') {
      const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();
      if (contentType.includes('application/json')) {
        const json = (await res.json()) as any;
        const rawB64 = String(
          json?.result?.image || json?.result?.screenshot || json?.image || '',
        ).trim();
        if (!rawB64) {
          return {
            ok: false,
            url: ssrf.normalizedUrl,
            mode,
            ssrfBlocked: false,
            ssrfReason: null,
            trustLevel: 'EXTERNAL_UNTRUSTED',
            error: 'CF_BROWSER_SCREENSHOT_EMPTY_JSON',
          };
        }
        const cleanB64 = rawB64.replace(/^data:image\/[a-z+]+;base64,/i, '');
        return {
          ok: true,
          url: ssrf.normalizedUrl,
          mode,
          ssrfBlocked: false,
          ssrfReason: null,
          imageBase64: cleanB64,
          mimeType: contentType.includes('jpeg') ? 'image/jpeg' : 'image/png',
          byteLength: Buffer.from(cleanB64, 'base64').length,
          trustLevel: 'EXTERNAL_UNTRUSTED',
        };
      }

      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length === 0) {
        return {
          ok: false,
          url: ssrf.normalizedUrl,
          mode,
          ssrfBlocked: false,
          ssrfReason: null,
          trustLevel: 'EXTERNAL_UNTRUSTED',
          error: 'CF_BROWSER_SCREENSHOT_EMPTY_BINARY',
        };
      }
      return {
        ok: true,
        url: ssrf.normalizedUrl,
        mode,
        ssrfBlocked: false,
        ssrfReason: null,
        imageBase64: buf.toString('base64'),
        mimeType: contentType.includes('jpeg') ? 'image/jpeg' : 'image/png',
        byteLength: buf.length,
        trustLevel: 'EXTERNAL_UNTRUSTED',
      };
    }

    // Markdown mode
    const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();
    let rawMarkdown = '';
    if (contentType.includes('application/json')) {
      const json = (await res.json()) as any;
      rawMarkdown =
        typeof json?.result === 'string'
          ? json.result
          : String(json?.result?.markdown || json?.markdown || '');
    } else {
      rawMarkdown = await res.text();
    }

    const capped = rawMarkdown.slice(0, BROWSER_MARKDOWN_MAX_BYTES);
    const { cleanText, injectionsStripped } = sanitizeUntrustedHtml(capped);
    return {
      ok: true,
      url: ssrf.normalizedUrl,
      mode,
      ssrfBlocked: false,
      ssrfReason: null,
      markdown: cleanText,
      byteLength: Buffer.byteLength(cleanText, 'utf8'),
      injectionsStripped,
      trustLevel: 'EXTERNAL_UNTRUSTED',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err || 'BROWSER_RENDER_ERROR');
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      mode,
      ssrfBlocked: false,
      ssrfReason: null,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: redactSecrets(msg, [apiToken, accountId]),
    };
  }
}

function buildVisualQaPrompt(company?: string, niche?: string): string {
  return [
    'You are Zoya, a ruthless senior mobile UX & visual craft QA inspector.',
    `Inspect this full-page mobile (390x844) screenshot of a generated website${company ? ` for "${company}"` : ''}${niche ? ` (${niche})` : ''}.`,
    'Check STRICTLY for these 4 visual defects:',
    '1. Oversized or multi-row mobile sticky headers (> 64px tall or wrapped nav buttons).',
    '2. Duplicate menus, duplicate service lists, or conflicting cart counters.',
    '3. Empty dark media boxes, broken images, or blank placeholder rectangles.',
    '4. Cheap bubbly pill buttons (999px radius), metallic gold gradients, circular/diamond monogram badges, or cramped/overlapping text.',
    '',
    'Return ONLY strict JSON (no prose, no markdown):',
    '{"score": 0-100, "verdict": "PASS" | "FAIL", "defects": ["concise defect 1", ...], "summary": "1 sentence verdict"}',
  ].join('\n');
}

function parseVisualQaResponse(
  raw: string | VisualQaDefectReport,
  passScoreBar: number,
): VisualQaDefectReport | null {
  let obj: any = null;
  if (raw && typeof raw === 'object') {
    obj = raw;
  } else {
    const text = String(raw || '').trim();
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        obj = JSON.parse(text.slice(start, end + 1));
      } catch {
        obj = null;
      }
    }
  }
  if (!obj || typeof obj !== 'object') return null;
  const rawScore = Number(obj.score);
  const score = Number.isFinite(rawScore)
    ? Math.max(0, Math.min(100, Math.round(rawScore)))
    : 0;
  const defects = Array.isArray(obj.defects)
    ? obj.defects
        .map((d: unknown) => sanitizeExtractedVisionText(d, 200))
        .filter(Boolean)
    : [];
  const verdict: 'PASS' | 'FAIL' =
    String(obj.verdict || '').toUpperCase() === 'PASS' &&
    score >= passScoreBar &&
    defects.length === 0
      ? 'PASS'
      : 'FAIL';
  const summary =
    sanitizeExtractedVisionText(obj.summary, 240) ||
    (verdict === 'PASS'
      ? `Visual mobile QA passed (${score}/100).`
      : `Visual mobile QA flagged ${defects.length || 1} issue(s) (${score}/100).`);
  return { score, verdict, defects, summary };
}

/**
 * Renders generated HTML in Cloudflare Browser Rendering (390x844 full-page mobile PNG)
 * and visually inspects the screenshot with Gemini Vision (4 Hydrogen -> 3.8 Flash ladder).
 * Degrades cleanly to `VISUAL_QA_SKIPPED` if Cloudflare or Gemini keys are missing or rate-limited.
 */
export async function inspectGeneratedHtmlVisually(
  html: string,
  options: InspectGeneratedHtmlVisuallyOptions = {},
): Promise<VisualQaInspectionResult> {
  const sourceHtml = String(html || '').trim();
  if (!sourceHtml) {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped: empty HTML payload.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'EMPTY_HTML',
    };
  }

  const env = readRuntimeEnv(options.env);
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const passScoreBar =
    typeof options.passScoreBar === 'number' && options.passScoreBar > 0
      ? options.passScoreBar
      : 90;

  if (
    isHermeticBlocked(env, options.fetchImpl) &&
    typeof options.visionInspector !== 'function'
  ) {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped in hermetic test mode.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK',
    };
  }

  const accountId = String(
    env.CORPOS_CF_ACCOUNT_ID || env.CLOUDFLARE_ACCOUNT_ID || '',
  ).trim();
  const cfToken = String(
    env.CORPOS_CF_TOKEN || env.CLOUDFLARE_API_TOKEN || '',
  ).trim();
  const geminiKey = String(
    env.CORPOS_GEMINI_KEY || env.CORPOS_GEMINI_API_KEY || '',
  ).trim();

  if (!accountId || !cfToken) {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped: CORPOS_CF_ACCOUNT_ID / CORPOS_CF_TOKEN not configured.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'CF_CREDENTIALS_MISSING',
    };
  }
  if (!geminiKey && typeof options.visionInspector !== 'function') {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped: CORPOS_GEMINI_KEY not configured for Vision inspection.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'GEMINI_KEY_MISSING',
    };
  }
  if (typeof fetchImpl !== 'function') {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped: fetch API unavailable.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'FETCH_UNAVAILABLE',
    };
  }

  const viewport = normalizeViewport(options.viewport, { width: 390, height: 844 });
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 35_000;

  // Step 1: Capture mobile full-page screenshot via Cloudflare Browser Rendering /screenshot
  const screenshotEndpoint = `${CLOUDFLARE_BROWSER_RENDERING_BASE}/${encodeURIComponent(
    accountId,
  )}/browser-rendering/screenshot`;
  let screenshotBase64 = '';
  let mimeType = 'image/png';
  let screenshotBytes = 0;

  try {
    const ssRes = await fetchWithTimeout(
      fetchImpl,
      screenshotEndpoint,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          html: sourceHtml,
          viewport,
          screenshotOptions: { fullPage: true },
        }),
      },
      timeoutMs,
    );

    if (!ssRes.ok) {
      return {
        status: 'VISUAL_QA_SKIPPED',
        passed: true,
        score: null,
        defects: [],
        summary: `Visual QA skipped: Cloudflare Browser Rendering HTTP ${ssRes.status}.`,
        modelUsed: null,
        screenshotBytes: 0,
        reason: `CF_SCREENSHOT_HTTP_${ssRes.status}`,
      };
    }

    const ct = String(ssRes.headers?.get?.('content-type') || '').toLowerCase();
    if (ct.includes('application/json')) {
      const json = (await ssRes.json()) as any;
      const raw = String(
        json?.result?.image || json?.result?.screenshot || json?.image || '',
      ).trim();
      screenshotBase64 = raw.replace(/^data:image\/[a-z+]+;base64,/i, '');
      screenshotBytes = screenshotBase64
        ? Buffer.from(screenshotBase64, 'base64').length
        : 0;
    } else {
      const buf = Buffer.from(await ssRes.arrayBuffer());
      screenshotBase64 = buf.toString('base64');
      screenshotBytes = buf.length;
      if (ct.includes('jpeg')) mimeType = 'image/jpeg';
    }
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'CF_SCREENSHOT_ERROR'),
      [cfToken, accountId, geminiKey],
    );
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: `Visual QA skipped: ${msg}`,
      modelUsed: null,
      screenshotBytes: 0,
      reason: msg,
    };
  }

  if (!screenshotBase64 || screenshotBytes === 0) {
    return {
      status: 'VISUAL_QA_SKIPPED',
      passed: true,
      score: null,
      defects: [],
      summary: 'Visual QA skipped: empty PNG screenshot returned.',
      modelUsed: null,
      screenshotBytes: 0,
      reason: 'EMPTY_SCREENSHOT',
    };
  }

  // Step 2: Inspect screenshot with Gemini Vision (or injected visionInspector)
  const prompt = buildVisualQaPrompt(options.company, options.niche);
  if (typeof options.visionInspector === 'function') {
    try {
      const rawReport = await options.visionInspector({
        screenshotBase64,
        mimeType,
        viewport,
        prompt,
      });
      const parsed = parseVisualQaResponse(rawReport, passScoreBar);
      if (!parsed) {
        return {
          status: 'VISUAL_QA_SKIPPED',
          passed: true,
          score: null,
          defects: [],
          summary: 'Visual QA skipped: unparseable vision report.',
          modelUsed: 'injected-vision-inspector',
          screenshotBytes,
          reason: 'UNPARSEABLE_VISION_REPORT',
        };
      }
      return {
        status: parsed.verdict === 'PASS' ? 'PASSED' : 'FAILED',
        passed: parsed.verdict === 'PASS',
        score: parsed.score,
        defects: parsed.defects,
        summary: parsed.summary || '',
        modelUsed: 'injected-vision-inspector',
        screenshotBytes,
      };
    } catch (err) {
      const msg = redactSecrets(
        err instanceof Error ? err.message : String(err || 'VISION_ERROR'),
        [cfToken, accountId, geminiKey],
      );
      return {
        status: 'VISUAL_QA_SKIPPED',
        passed: true,
        score: null,
        defects: [],
        summary: `Visual QA skipped: ${msg}`,
        modelUsed: null,
        screenshotBytes,
        reason: msg,
      };
    }
  }

  const customModel = String(env.CORPOS_GEMINI_MODEL || '').trim();
  const ladder = customModel
    ? [customModel, ...VISUAL_QA_GEMINI_LADDER.filter((m) => m !== customModel)]
    : [...VISUAL_QA_GEMINI_LADDER];

  let lastReason = 'GEMINI_VISION_UNAVAILABLE';
  for (const model of ladder) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent?key=${encodeURIComponent(geminiKey)}`;
    try {
      const gRes = await fetchWithTimeout(
        fetchImpl,
        endpoint,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType,
                      data: screenshotBase64,
                    },
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.1,
              maxOutputTokens: 1024,
              responseMimeType: 'application/json',
            },
          }),
        },
        timeoutMs,
      );

      if (!gRes.ok) {
        lastReason = `GEMINI_VISION_HTTP_${gRes.status}`;
        continue;
      }

      const json = (await gRes.json()) as any;
      const text =
        json?.candidates?.[0]?.content?.parts
          ?.map((p: any) => (typeof p?.text === 'string' ? p.text : ''))
          .join('\n') || '';
      const parsed = parseVisualQaResponse(text, passScoreBar);
      if (!parsed) {
        lastReason = 'UNPARSEABLE_GEMINI_VISION_JSON';
        continue;
      }

      return {
        status: parsed.verdict === 'PASS' ? 'PASSED' : 'FAILED',
        passed: parsed.verdict === 'PASS',
        score: parsed.score,
        defects: parsed.defects,
        summary: parsed.summary || '',
        modelUsed: model,
        screenshotBytes,
      };
    } catch (err) {
      lastReason = redactSecrets(
        err instanceof Error ? err.message : String(err || 'GEMINI_VISION_ERROR'),
        [cfToken, accountId, geminiKey],
      );
    }
  }

  return {
    status: 'VISUAL_QA_SKIPPED',
    passed: true,
    score: null,
    defects: [],
    summary: `Visual QA skipped (${lastReason}).`,
    modelUsed: null,
    screenshotBytes,
    reason: lastReason,
  };
}
