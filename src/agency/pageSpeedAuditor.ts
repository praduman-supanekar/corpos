/**
 * CorpOS v4.24.0 — Part 20 (§2): Real Google PageSpeed / Lighthouse Proof Engine
 * (`src/agency/pageSpeedAuditor.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`), ZERO external npm dependencies.
 * Calls Google PageSpeed Insights API v5 (`runPagespeed`) with strict SSRF protection
 * via `assertSsrfSafeUrl()`. Extracts verified mobile Performance, SEO, Accessibility,
 * LCP seconds, and top 3 actionable issues.
 *
 * Truthfulness Invariant:
 *  - NEVER fabricates scores when offline, rate-limited, or API errors occur.
 *  - NEVER leaks `CORPOS_PAGESPEED_KEY` in output, logs, or SQLite.
 */

import { assertSsrfSafeUrl, sanitizeUntrustedHtml } from './websiteAuditor.ts';

export const PAGESPEED_API_ENDPOINT =
  'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';

export interface PageSpeedIssue {
  id: string;
  title: string;
  displayValue?: string;
  score: number | null;
}

export interface PageSpeedAuditResult {
  available: boolean;
  url: string;
  strategy: 'mobile' | 'desktop';
  ssrfBlocked: boolean;
  ssrfReason: string | null;
  performanceScore: number | null;
  seoScore: number | null;
  accessibilityScore: number | null;
  lcpSeconds: number | null;
  topIssues: PageSpeedIssue[];
  auditedAt: string;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  error?: string;
}

export interface AuditPageSpeedOptions {
  strategy?: 'mobile' | 'desktop';
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: Date;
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

function toScore100(raw: unknown): number | null {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 0) return null;
  const scaled = n <= 1 ? Math.round(n * 100) : Math.round(n);
  return Math.max(0, Math.min(100, scaled));
}

function sanitizeLabel(raw: unknown, maxLen = 140): string {
  const { cleanText } = sanitizeUntrustedHtml(String(raw || ''));
  return cleanText.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Runs a real Google PageSpeed Insights v5 audit on a public URL with SSRF protection.
 * Degrades cleanly (`available: false`, null scores) on network/rate-limit/hermetic fallback
 * without ever fabricating Lighthouse scores.
 */
export async function auditUrlPageSpeed(
  rawUrl: string,
  options: AuditPageSpeedOptions = {},
): Promise<PageSpeedAuditResult> {
  const strategy: 'mobile' | 'desktop' =
    options.strategy === 'desktop' ? 'desktop' : 'mobile';
  const auditedAt = (options.now ?? new Date()).toISOString();

  const ssrf = assertSsrfSafeUrl(rawUrl);
  if (!ssrf.safe || !ssrf.normalizedUrl) {
    return {
      available: false,
      url: String(rawUrl || ''),
      strategy,
      ssrfBlocked: true,
      ssrfReason: ssrf.reason || 'Blocked unsafe URL.',
      performanceScore: null,
      seoScore: null,
      accessibilityScore: null,
      lcpSeconds: null,
      topIssues: [],
      auditedAt,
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
      available: false,
      url: ssrf.normalizedUrl,
      strategy,
      ssrfBlocked: false,
      ssrfReason: null,
      performanceScore: null,
      seoScore: null,
      accessibilityScore: null,
      lcpSeconds: null,
      topIssues: [],
      auditedAt,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK',
    };
  }

  if (typeof fetchImpl !== 'function') {
    return {
      available: false,
      url: ssrf.normalizedUrl,
      strategy,
      ssrfBlocked: false,
      ssrfReason: null,
      performanceScore: null,
      seoScore: null,
      accessibilityScore: null,
      lcpSeconds: null,
      topIssues: [],
      auditedAt,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: 'FETCH_UNAVAILABLE',
    };
  }

  const apiKey = String(env.CORPOS_PAGESPEED_KEY || '').trim();
  const params = new URLSearchParams();
  params.append('url', ssrf.normalizedUrl);
  params.append('strategy', strategy);
  params.append('category', 'performance');
  params.append('category', 'seo');
  params.append('category', 'accessibility');
  if (apiKey) {
    params.append('key', apiKey);
  }

  const requestUrl = `${PAGESPEED_API_ENDPOINT}?${params.toString()}`;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 30_000;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(requestUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        available: false,
        url: ssrf.normalizedUrl,
        strategy,
        ssrfBlocked: false,
        ssrfReason: null,
        performanceScore: null,
        seoScore: null,
        accessibilityScore: null,
        lcpSeconds: null,
        topIssues: [],
        auditedAt,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        error: `PageSpeed API HTTP ${res.status}`,
      };
    }

    const payload = (await res.json()) as any;
    const lh = payload?.lighthouseResult;
    if (!lh || typeof lh !== 'object') {
      return {
        available: false,
        url: ssrf.normalizedUrl,
        strategy,
        ssrfBlocked: false,
        ssrfReason: null,
        performanceScore: null,
        seoScore: null,
        accessibilityScore: null,
        lcpSeconds: null,
        topIssues: [],
        auditedAt,
        trustLevel: 'EXTERNAL_UNTRUSTED',
        error: 'PAGESPEED_MISSING_LIGHTHOUSE_RESULT',
      };
    }

    const categories = lh.categories || {};
    const audits = lh.audits || {};

    const performanceScore = toScore100(categories.performance?.score);
    const seoScore = toScore100(categories.seo?.score);
    const accessibilityScore = toScore100(categories.accessibility?.score);

    const lcpMs = Number(audits['largest-contentful-paint']?.numericValue);
    const lcpSeconds =
      Number.isFinite(lcpMs) && lcpMs >= 0
        ? Math.round((lcpMs / 1000) * 100) / 100
        : null;

    // Collect actionable failing audits sorted by worst score first (max 3)
    const candidateIssues: Array<PageSpeedIssue & { rawScore: number }> = [];
    for (const [id, auditObj] of Object.entries(audits)) {
      if (!auditObj || typeof auditObj !== 'object') continue;
      const a = auditObj as Record<string, any>;
      if (a.score === null || a.score === undefined) continue;
      const rawScore = Number(a.score);
      if (!Number.isFinite(rawScore) || rawScore >= 0.9) continue;
      if (a.scoreDisplayMode === 'informative' || a.scoreDisplayMode === 'notApplicable') {
        continue;
      }
      const title = sanitizeLabel(a.title || id, 120);
      if (!title) continue;
      const displayValue = a.displayValue
        ? sanitizeLabel(a.displayValue, 60)
        : undefined;
      candidateIssues.push({
        id: sanitizeLabel(id, 60),
        title,
        ...(displayValue ? { displayValue } : {}),
        score: toScore100(rawScore),
        rawScore,
      });
    }

    candidateIssues.sort((a, b) => a.rawScore - b.rawScore);
    const topIssues: PageSpeedIssue[] = candidateIssues
      .slice(0, 3)
      .map(({ rawScore: _raw, ...issue }) => issue);

    return {
      available:
        performanceScore !== null ||
        seoScore !== null ||
        accessibilityScore !== null,
      url: ssrf.normalizedUrl,
      strategy,
      ssrfBlocked: false,
      ssrfReason: null,
      performanceScore,
      seoScore,
      accessibilityScore,
      lcpSeconds,
      topIssues,
      auditedAt,
      trustLevel: 'EXTERNAL_UNTRUSTED',
    };
  } catch (err) {
    const msg = redactSecrets(
      err instanceof Error ? err.message : String(err || 'PAGESPEED_ERROR'),
      [apiKey],
    );
    return {
      available: false,
      url: ssrf.normalizedUrl,
      strategy,
      ssrfBlocked: false,
      ssrfReason: null,
      performanceScore: null,
      seoScore: null,
      accessibilityScore: null,
      lcpSeconds: null,
      topIssues: [],
      auditedAt,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: msg,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Formats verified Google Mobile PageSpeed proof for Kavya & Meera outreach copy.
 * Returns empty string if `before` is unavailable (NEVER fabricates scores).
 */
export function formatPageSpeedProofSnippet(
  before: PageSpeedAuditResult | null | undefined,
  after?: PageSpeedAuditResult | null,
): string {
  if (!before || !before.available || before.performanceScore === null) {
    return '';
  }
  const lcpPart =
    before.lcpSeconds !== null ? ` (LCP ${before.lcpSeconds.toFixed(1)}s)` : '';
  const topIssueText =
    before.topIssues.length > 0
      ? ` — main drag: ${before.topIssues[0].title}`
      : '';

  if (after && after.available && after.performanceScore !== null) {
    const afterLcp =
      after.lcpSeconds !== null ? ` (${after.lcpSeconds.toFixed(1)}s LCP)` : '';
    return `Verified Google Mobile PageSpeed: ${before.performanceScore}/100${lcpPart} -> ${after.performanceScore}/100${afterLcp} (SEO ${before.seoScore ?? '—'} -> ${after.seoScore ?? '—'}).`;
  }

  return `Verified Google Mobile PageSpeed came in at ${before.performanceScore}/100${lcpPart}, SEO ${before.seoScore ?? '—'}/100, Accessibility ${before.accessibilityScore ?? '—'}/100${topIssueText}.`;
}
