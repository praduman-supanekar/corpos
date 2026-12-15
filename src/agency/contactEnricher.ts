/**
 * CorpOS v4.25.0 — Part 21 (§2): Smart Website Classifier & SSRF-Guarded Auto Email Enricher
 * (`src/agency/contactEnricher.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`), ZERO external npm dependencies.
 * Responsibilities:
 *   1. Deterministic `NO_WEBSITE` vs `HAS_WEBSITE` classification.
 *   2. `NO_WEBSITE` hot-lead score boost + Meera (`sales-copywriter`) `PHONE_WHATSAPP_DUAL`
 *      handoff (`wa.me` pitch + 30-second call script).
 *   3. `HAS_WEBSITE` SSRF-guarded contact scraper (max 2 pages: homepage + `/contact` or
 *      `/contact-us`, hard 50 KB per page cap, optional Jina Reader reuse):
 *        - Extracts verified business Email IDs (`mailto:` + visible text) while filtering
 *          false positives (`noreply@`, `no-reply@`, `example.com`, `wixpress.com`, `sentry.io`,
 *          image/asset extensions like `.png`/`.jpg`).
 *        - Extracts public Instagram / Facebook / WhatsApp links.
 *        - Strips prompt injections and tags all external content `EXTERNAL_UNTRUSTED`.
 *   4. Deduplicates by normalized phone, website domain, email, or `name + city` and
 *      unconditionally suppresses any business marked `HARD_OPT_OUT` (never overwrites or re-enables).
 */

import { generateId, nowIso } from '../core/crypto.ts';
import type { CorpOSOrchestrator } from '../core/orchestrator.ts';
import type { CrmLead, OmnichannelPrimaryChannel } from '../core/types.ts';
import {
  prepareOmnichannelOutreach,
  type OmnichannelOutreachPlan,
} from './omnichannelOutreach.ts';
import {
  extractWebsiteDomain,
  normalizeBusinessKey,
  normalizeBusinessName,
  scoreLeadQuality,
} from './prospectFinder.ts';
import {
  extractPhoneDigits10,
  normalizeIndianPhoneE164,
  type LocalDiscoveredLead,
  type LocalDiscoverySource,
  type WaterfallDiscoveryResult,
} from './prospectorProviders.ts';
import { readUrlWithJinaReader } from './jinaReaderClient.ts';
import { assertSsrfSafeUrl, sanitizeUntrustedHtml } from './websiteAuditor.ts';

export const ENRICHER_MAX_PAGE_BYTES = 50 * 1024; // 50 KB per page
export const ENRICHER_MAX_PAGES = 2; // homepage + /contact (or /contact-us)

export type WebsiteStatus = 'NO_WEBSITE' | 'HAS_WEBSITE';

const SOCIAL_OR_DIRECTORY_HOSTS = new Set([
  'facebook.com',
  'm.facebook.com',
  'fb.com',
  'instagram.com',
  'wa.me',
  'api.whatsapp.com',
  'whatsapp.com',
  'google.com',
  'maps.google.com',
  'goo.gl',
  'g.page',
  'justdial.com',
  'sulekha.com',
  'zomato.com',
  'swiggy.com',
  'practo.com',
  'indiamart.com',
  'linkedin.com',
  'youtube.com',
  'youtu.be',
  'twitter.com',
  'x.com',
]);

const JUNK_EMAIL_DOMAINS = new Set([
  'example.com',
  'example.org',
  'example.net',
  'test.com',
  'localhost',
  'wixpress.com',
  'wix.com',
  'sentry.io',
  'sentry.wixpress.com',
  'squarespace.com',
  'wordpress.org',
  'wordpress.com',
  'w3.org',
  'schema.org',
  'googleusercontent.com',
  'googleapis.com',
  'gstatic.com',
  'cloudflare.com',
  'gravatar.com',
  'domain.com',
  'yourdomain.com',
  'email.com',
]);

const JUNK_EMAIL_LOCAL_RE =
  /^(?:no[-_.]?reply|do[-_.]?not[-_.]?reply|mailer[-_.]?daemon|postmaster|bounce|unsubscribe|daemon|null|none|test|placeholder|user|name|yourname)$/i;

const ASSET_EXTENSION_RE =
  /\.(?:png|jpe?g|gif|svg|webp|avif|ico|bmp|tiff|css|js|mjs|map|woff2?|ttf|eot|pdf|mp4|mp3|zip)$/i;

const PRIORITY_LOCAL_RE =
  /^(?:info|contact|hello|care|support|appointments?|booking|desk|clinic|reception|sales|enquir(?:y|ies)|admin|frontdesk|help)$/i;

const GENERIC_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'yahoo.co.in',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'rediffmail.com',
  'live.com',
  'proton.me',
  'protonmail.com',
]);

export interface WebsiteClassification {
  websiteStatus: WebsiteStatus;
  normalizedWebsite: string | null;
  domain: string | null;
  socialRedirectUrl: string | null;
}

export interface WebsiteContactEnrichmentResult {
  ok: boolean;
  url: string;
  ssrfBlocked: boolean;
  ssrfReason: string | null;
  emails: string[];
  primaryEmail: string | null;
  socialLinks: {
    instagram: string | null;
    facebook: string | null;
    whatsapp: string | null;
  };
  pagesFetched: number;
  bytesRead: number;
  injectionsStripped: number;
  usedJinaReader: boolean;
  trustLevel: 'EXTERNAL_UNTRUSTED';
  error?: string;
}

export interface EnrichedLocalLead extends LocalDiscoveredLead {
  leadId: string;
  websiteStatus: WebsiteStatus;
  leadScore: number;
  primaryChannel: OmnichannelPrimaryChannel;
  outreachPlan: OmnichannelOutreachPlan | null;
  enrichment: WebsiteContactEnrichmentResult | null;
  persisted: boolean;
}

export interface EnrichAndPersistOptions {
  enrichEmails?: boolean;
  useJinaReader?: boolean;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: Date;
  skipWellMaintainedWebsites?: boolean;
}

export interface EnrichAndPersistSummary {
  niche: string;
  city: string;
  sourceUsed: LocalDiscoverySource | null;
  totalFound: number;
  persistedCount: number;
  noWebsiteHotLeads: number;
  noWebsitePhoneReady: number;
  hasWebsiteLeads: number;
  emailsExtractedCount: number;
  skippedDuplicates: number;
  skippedOptOut: number;
  leads: EnrichedLocalLead[];
  trustLevel: 'EXTERNAL_UNTRUSTED';
}

/**
 * Deterministically classifies a business website as `HAS_WEBSITE` or `NO_WEBSITE`.
 * Treats empty/invalid URLs or social-only/directory listings as `NO_WEBSITE`.
 */
export function classifyLeadWebsite(
  rawWebsite: string | null | undefined,
): WebsiteClassification {
  const trimmed = String(rawWebsite || '').trim();
  if (!trimmed) {
    return {
      websiteStatus: 'NO_WEBSITE',
      normalizedWebsite: null,
      domain: null,
      socialRedirectUrl: null,
    };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    return {
      websiteStatus: 'NO_WEBSITE',
      normalizedWebsite: null,
      domain: null,
      socialRedirectUrl: null,
    };
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return {
      websiteStatus: 'NO_WEBSITE',
      normalizedWebsite: null,
      domain: null,
      socialRedirectUrl: null,
    };
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  if (!host || !host.includes('.')) {
    return {
      websiteStatus: 'NO_WEBSITE',
      normalizedWebsite: null,
      domain: null,
      socialRedirectUrl: null,
    };
  }

  for (const dirHost of SOCIAL_OR_DIRECTORY_HOSTS) {
    if (host === dirHost || host.endsWith(`.${dirHost}`)) {
      return {
        websiteStatus: 'NO_WEBSITE',
        normalizedWebsite: null,
        domain: null,
        socialRedirectUrl: parsed.toString(),
      };
    }
  }

  return {
    websiteStatus: 'HAS_WEBSITE',
    normalizedWebsite: parsed.toString(),
    domain: host,
    socialRedirectUrl: null,
  };
}

/**
 * Extracts verified, clean business Email IDs from HTML/Markdown/plain text,
 * strictly filtering out `noreply@`, `wixpress.com`, `sentry.io`, `example.com`,
 * and image/asset filenames (e.g. `logo@2x.png`).
 */
export function extractCleanBusinessEmails(
  rawText: string,
  preferredDomain?: string | null,
): string[] {
  const input = String(rawText || '');
  if (!input) return [];

  const candidates = new Set<string>();

  // 1. Explicit mailto: links (highest confidence)
  const mailtoRe = /mailto:([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,15})/gi;
  let m: RegExpExecArray | null;
  while ((m = mailtoRe.exec(input)) !== null) {
    candidates.add(m[1].toLowerCase().trim());
  }

  // 2. Visible text emails (decode simple HTML entities first)
  const decoded = input
    .replace(/&#64;|&#x40;/gi, '@')
    .replace(/&#46;|&#x2e;/gi, '.')
    .replace(/&amp;/gi, '&');
  const emailRe = /\b([a-zA-Z0-9._%+-]{1,64}@[a-zA-Z0-9.-]{1,190}\.[a-zA-Z]{2,15})\b/g;
  while ((m = emailRe.exec(decoded)) !== null) {
    candidates.add(m[1].toLowerCase().trim());
  }

  const cleaned: string[] = [];
  for (const email of candidates) {
    if (email.length > 120) continue;
    if (ASSET_EXTENSION_RE.test(email)) continue;

    const atIdx = email.indexOf('@');
    if (atIdx <= 0) continue;
    const local = email.slice(0, atIdx).replace(/^\.+|\.+$/g, '');
    const domain = email.slice(atIdx + 1).replace(/^\.+|\.+$/g, '');
    if (!local || !domain || !domain.includes('.')) continue;
    if (local.includes('..') || domain.includes('..')) continue;
    if (JUNK_EMAIL_LOCAL_RE.test(local)) continue;

    let isJunkDomain = false;
    for (const junk of JUNK_EMAIL_DOMAINS) {
      if (domain === junk || domain.endsWith(`.${junk}`)) {
        isJunkDomain = true;
        break;
      }
    }
    if (isJunkDomain) continue;

    // Reject obvious placeholder TLD or numeric-only TLD
    const tld = domain.split('.').pop() || '';
    if (!/^[a-z]{2,15}$/.test(tld)) continue;

    cleaned.push(`${local}@${domain}`);
  }

  const prefDom = String(preferredDomain || '').replace(/^www\./i, '').toLowerCase();
  cleaned.sort((a, b) => {
    const scoreEmail = (addr: string): number => {
      const [loc, dom] = addr.split('@');
      let s = 0;
      if (prefDom && (dom === prefDom || dom.endsWith(`.${prefDom}`))) s += 40;
      if (PRIORITY_LOCAL_RE.test(loc)) s += 20;
      if (!GENERIC_WEBMAIL_DOMAINS.has(dom)) s += 10;
      return s;
    };
    return scoreEmail(b) - scoreEmail(a);
  });

  return Array.from(new Set(cleaned)).slice(0, 8);
}

/**
 * Extracts public Instagram, Facebook, and WhatsApp links from scraped text/HTML.
 */
export function extractPublicSocialLinks(rawText: string): {
  instagram: string | null;
  facebook: string | null;
  whatsapp: string | null;
} {
  const input = String(rawText || '');
  let instagram: string | null = null;
  let facebook: string | null = null;
  let whatsapp: string | null = null;

  const igMatch = input.match(
    /https?:\/\/(?:www\.)?instagram\.com\/([a-zA-Z0-9._]{2,40})\/?/i,
  );
  if (igMatch && !/^(?:p|reel|reels|explore|stories|accounts)$/i.test(igMatch[1])) {
    instagram = `https://instagram.com/${igMatch[1]}`;
  }

  const fbMatch = input.match(
    /https?:\/\/(?:www\.|m\.)?(?:facebook|fb)\.com\/([a-zA-Z0-9._-]{2,60})\/?/i,
  );
  if (fbMatch && !/^(?:sharer|share\.php|tr|plugins|dialog|pages)$/i.test(fbMatch[1])) {
    facebook = `https://facebook.com/${fbMatch[1]}`;
  }

  const waMatch =
    input.match(/https?:\/\/wa\.me\/(\d{10,15})/i) ||
    input.match(/https?:\/\/api\.whatsapp\.com\/send\?[^"'\s<>]*phone=(\d{10,15})/i);
  if (waMatch && waMatch[1]) {
    whatsapp = `https://wa.me/${waMatch[1]}`;
  }

  return { instagram, facebook, whatsapp };
}

async function readResponseCapped(
  res: Response,
  maxBytes: number,
): Promise<{ text: string; bytesRead: number }> {
  const reader = res.body?.getReader?.();
  if (!reader) {
    const full = await res.text();
    const buf = Buffer.from(full, 'utf8');
    if (buf.byteLength > maxBytes) {
      return {
        text: buf.subarray(0, maxBytes).toString('utf8'),
        bytesRead: maxBytes,
      };
    }
    return { text: full, bytesRead: buf.byteLength };
  }

  const chunks: Uint8Array[] = [];
  let total = 0;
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

  return {
    text: Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8'),
    bytesRead: total,
  };
}

async function fetchPageSafely(
  rawUrl: string,
  options: {
    fetchImpl: typeof fetch;
    timeoutMs: number;
    maxBytes: number;
    useJinaReader: boolean;
    env?: Record<string, string | undefined>;
  },
): Promise<{
  ok: boolean;
  ssrfBlocked: boolean;
  ssrfReason: string | null;
  rawText: string;
  sanitizedText: string;
  bytesRead: number;
  injectionsStripped: number;
  usedJina: boolean;
}> {
  const ssrf = assertSsrfSafeUrl(rawUrl);
  if (!ssrf.safe || !ssrf.normalizedUrl) {
    return {
      ok: false,
      ssrfBlocked: true,
      ssrfReason: ssrf.reason || 'Blocked unsafe URL.',
      rawText: '',
      sanitizedText: '',
      bytesRead: 0,
      injectionsStripped: 0,
      usedJina: false,
    };
  }

  // Optionally leverage Jina Reader when explicitly requested or CORPOS_JINA_KEY is configured
  if (options.useJinaReader) {
    const jinaRes = await readUrlWithJinaReader(ssrf.normalizedUrl, {
      env: options.env,
      fetchImpl: options.fetchImpl,
      timeoutMs: options.timeoutMs,
      maxBytes: options.maxBytes,
    });
    if (jinaRes.ok && jinaRes.markdown) {
      return {
        ok: true,
        ssrfBlocked: false,
        ssrfReason: null,
        rawText: jinaRes.markdown,
        sanitizedText: jinaRes.markdown,
        bytesRead: jinaRes.bytesRead,
        injectionsStripped: jinaRes.injectionsStripped,
        usedJina: true,
      };
    }
  }

  // Direct SSRF-guarded fetch with 50 KB cap and manual redirect verification
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs);
  try {
    let targetUrl = ssrf.normalizedUrl;
    let res = await options.fetchImpl(targetUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': 'CorpOS/2.0 (+contact-enricher)',
        Accept: 'text/html, text/plain, text/markdown;q=0.8',
      },
      signal: controller.signal,
    });

    // Follow at most 1 SSRF-verified redirect
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (loc) {
        const resolvedRedirect = new URL(loc, targetUrl).toString();
        const redirCheck = assertSsrfSafeUrl(resolvedRedirect);
        if (!redirCheck.safe || !redirCheck.normalizedUrl) {
          return {
            ok: false,
            ssrfBlocked: true,
            ssrfReason: redirCheck.reason || 'Redirect target blocked by SSRF guard.',
            rawText: '',
            sanitizedText: '',
            bytesRead: 0,
            injectionsStripped: 0,
            usedJina: false,
          };
        }
        targetUrl = redirCheck.normalizedUrl;
        res = await options.fetchImpl(targetUrl, {
          method: 'GET',
          redirect: 'manual',
          headers: {
            'User-Agent': 'CorpOS/2.0 (+contact-enricher)',
            Accept: 'text/html, text/plain, text/markdown;q=0.8',
          },
          signal: controller.signal,
        });
      }
    }

    if (!res.ok) {
      return {
        ok: false,
        ssrfBlocked: false,
        ssrfReason: null,
        rawText: '',
        sanitizedText: '',
        bytesRead: 0,
        injectionsStripped: 0,
        usedJina: false,
      };
    }

    const { text, bytesRead } = await readResponseCapped(res, options.maxBytes);
    const { cleanText, injectionsStripped } = sanitizeUntrustedHtml(text);
    return {
      ok: true,
      ssrfBlocked: false,
      ssrfReason: null,
      rawText: text,
      sanitizedText: cleanText,
      bytesRead,
      injectionsStripped,
      usedJina: false,
    };
  } catch {
    return {
      ok: false,
      ssrfBlocked: false,
      ssrfReason: null,
      rawText: '',
      sanitizedText: '',
      bytesRead: 0,
      injectionsStripped: 0,
      usedJina: false,
    };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Performs an SSRF-guarded website scrape (max 2 pages: homepage + `/contact` or `/contact-us`,
 * max 50 KB per page) to extract real business Email IDs and public social links.
 */
export async function enrichLeadContactsFromWebsite(
  rawWebsiteUrl: string,
  options: {
    useJinaReader?: boolean;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  } = {},
): Promise<WebsiteContactEnrichmentResult> {
  const ssrf = assertSsrfSafeUrl(rawWebsiteUrl);
  if (!ssrf.safe || !ssrf.normalizedUrl) {
    return {
      ok: false,
      url: String(rawWebsiteUrl || ''),
      ssrfBlocked: true,
      ssrfReason: ssrf.reason || 'Blocked unsafe URL.',
      emails: [],
      primaryEmail: null,
      socialLinks: { instagram: null, facebook: null, whatsapp: null },
      pagesFetched: 0,
      bytesRead: 0,
      injectionsStripped: 0,
      usedJinaReader: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: `SSRF_BLOCKED: ${ssrf.reason || 'Blocked unsafe URL.'}`,
    };
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const hasMockedFetch =
    typeof options.fetchImpl === 'function' && options.fetchImpl !== globalThis.fetch;
  const env = options.env ?? (typeof process !== 'undefined' ? (process.env as Record<string, string | undefined>) : {});
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasMockedFetch;

  if (isHermetic || typeof fetchImpl !== 'function') {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      ssrfBlocked: false,
      ssrfReason: null,
      emails: [],
      primaryEmail: null,
      socialLinks: { instagram: null, facebook: null, whatsapp: null },
      pagesFetched: 0,
      bytesRead: 0,
      injectionsStripped: 0,
      usedJinaReader: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: isHermetic ? 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK' : 'FETCH_UNAVAILABLE',
    };
  }

  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 10_000;
  const useJinaReader =
    options.useJinaReader === true || Boolean(String(env.CORPOS_JINA_KEY || '').trim());
  const domain = extractWebsiteDomain(ssrf.normalizedUrl);

  const parsedHome = new URL(ssrf.normalizedUrl);
  const origin = `${parsedHome.protocol}//${parsedHome.host}`;
  const candidateUrls: string[] = [ssrf.normalizedUrl];
  if (parsedHome.pathname === '/' || !/contact/i.test(parsedHome.pathname)) {
    candidateUrls.push(`${origin}/contact`);
  }

  let pagesFetched = 0;
  let totalBytes = 0;
  let totalInjections = 0;
  let usedJinaAny = false;
  const allEmails = new Set<string>();
  const socials: {
    instagram: string | null;
    facebook: string | null;
    whatsapp: string | null;
  } = { instagram: null, facebook: null, whatsapp: null };

  const ingestPage = (rawText: string, sanitizedText: string) => {
    // Extract from both raw HTML (for mailto:/href attributes) and sanitized visible text
    const extractedEmails = extractCleanBusinessEmails(
      `${rawText}\n${sanitizedText}`,
      domain,
    );
    for (const e of extractedEmails) allEmails.add(e);

    const extractedSocial = extractPublicSocialLinks(`${rawText}\n${sanitizedText}`);
    if (!socials.instagram && extractedSocial.instagram) {
      socials.instagram = extractedSocial.instagram;
    }
    if (!socials.facebook && extractedSocial.facebook) {
      socials.facebook = extractedSocial.facebook;
    }
    if (!socials.whatsapp && extractedSocial.whatsapp) {
      socials.whatsapp = extractedSocial.whatsapp;
    }
  };

  // Page 1: Homepage
  const homeRes = await fetchPageSafely(candidateUrls[0], {
    fetchImpl,
    timeoutMs,
    maxBytes: ENRICHER_MAX_PAGE_BYTES,
    useJinaReader,
    env,
  });
  if (homeRes.ssrfBlocked) {
    return {
      ok: false,
      url: ssrf.normalizedUrl,
      ssrfBlocked: true,
      ssrfReason: homeRes.ssrfReason,
      emails: [],
      primaryEmail: null,
      socialLinks: socials,
      pagesFetched: 0,
      bytesRead: 0,
      injectionsStripped: 0,
      usedJinaReader: false,
      trustLevel: 'EXTERNAL_UNTRUSTED',
      error: `SSRF_BLOCKED: ${homeRes.ssrfReason || 'Redirect blocked'}`,
    };
  }
  if (homeRes.ok) {
    pagesFetched += 1;
    totalBytes += homeRes.bytesRead;
    totalInjections += homeRes.injectionsStripped;
    if (homeRes.usedJina) usedJinaAny = true;
    ingestPage(homeRes.rawText, homeRes.sanitizedText);
  }

  // Page 2 (only if no email found yet, strictly capped at ENRICHER_MAX_PAGES = 2):
  // Try /contact, or fall back to /contact-us if /contact wasn't OK
  if (allEmails.size === 0 && pagesFetched < ENRICHER_MAX_PAGES && candidateUrls[1]) {
    const contactUrl = candidateUrls[1];
    let secondRes = await fetchPageSafely(contactUrl, {
      fetchImpl,
      timeoutMs,
      maxBytes: ENRICHER_MAX_PAGE_BYTES,
      useJinaReader,
      env,
    });
    if (!secondRes.ok && !secondRes.ssrfBlocked) {
      secondRes = await fetchPageSafely(`${origin}/contact-us`, {
        fetchImpl,
        timeoutMs,
        maxBytes: ENRICHER_MAX_PAGE_BYTES,
        useJinaReader,
        env,
      });
    }
    if (secondRes.ok) {
      pagesFetched += 1;
      totalBytes += secondRes.bytesRead;
      totalInjections += secondRes.injectionsStripped;
      if (secondRes.usedJina) usedJinaAny = true;
      ingestPage(secondRes.rawText, secondRes.sanitizedText);
    }
  }

  const orderedEmails = extractCleanBusinessEmails(Array.from(allEmails).join('\n'), domain);

  return {
    ok: pagesFetched > 0,
    url: ssrf.normalizedUrl,
    ssrfBlocked: false,
    ssrfReason: null,
    emails: orderedEmails,
    primaryEmail: orderedEmails[0] ?? null,
    socialLinks: socials,
    pagesFetched,
    bytesRead: totalBytes,
    injectionsStripped: totalInjections,
    usedJinaReader: usedJinaAny,
    trustLevel: 'EXTERNAL_UNTRUSTED',
  };
}

function collectDedupeAndOptOutSets(orchestrator: CorpOSOrchestrator | null): {
  existingPhones: Set<string>;
  existingDomains: Set<string>;
  existingEmails: Set<string>;
  existingNameCities: Set<string>;
  existingNames: Set<string>;
  optOutPhones: Set<string>;
  optOutDomains: Set<string>;
  optOutEmails: Set<string>;
  optOutNames: Set<string>;
} {
  const existingPhones = new Set<string>();
  const existingDomains = new Set<string>();
  const existingEmails = new Set<string>();
  const existingNameCities = new Set<string>();
  const existingNames = new Set<string>();
  const optOutPhones = new Set<string>();
  const optOutDomains = new Set<string>();
  const optOutEmails = new Set<string>();
  const optOutNames = new Set<string>();

  if (!orchestrator) {
    return {
      existingPhones,
      existingDomains,
      existingEmails,
      existingNameCities,
      existingNames,
      optOutPhones,
      optOutDomains,
      optOutEmails,
      optOutNames,
    };
  }

  const state = orchestrator.getState();

  for (const lead of state.crmLeads || []) {
    const normName = normalizeBusinessName(lead.companyName);
    if (normName) existingNames.add(normName);

    const cityMatch = String(lead.notes || '').match(/\bcity=([^|\n]+)/i);
    if (normName && cityMatch && cityMatch[1]) {
      existingNameCities.add(normalizeBusinessKey(lead.companyName, cityMatch[1].trim()));
    }

    const emailFromField = String(lead.email || '').trim().toLowerCase();
    const emailMatch = `${lead.notes || ''} ${lead.draftOutreach || ''}`.match(
      /\b([a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})\b/i,
    );
    const email = emailFromField || (emailMatch ? emailMatch[1].toLowerCase() : '');
    if (email) existingEmails.add(email);

    const websiteDomain = extractWebsiteDomain(lead.website);
    const emailDomain = extractWebsiteDomain(email);
    const nonGenericDomain =
      websiteDomain ||
      (emailDomain && !GENERIC_WEBMAIL_DOMAINS.has(emailDomain) ? emailDomain : '');
    if (nonGenericDomain) existingDomains.add(nonGenericDomain);

    const phoneCandidates = [
      lead.phone,
      lead.whatsappE164,
      ...(`${lead.notes || ''} ${lead.draftOutreach || ''}`.match(/(?:\+?\d[\d\s-]{8,16}\d)/g) || []),
    ];
    for (const p of phoneCandidates) {
      const d10 = extractPhoneDigits10(p);
      if (d10) existingPhones.add(d10);
    }

    if (lead.optedOut) {
      if (normName) optOutNames.add(normName);
      if (email) optOutEmails.add(email);
      if (websiteDomain) optOutDomains.add(websiteDomain);
      if (emailDomain && !GENERIC_WEBMAIL_DOMAINS.has(emailDomain)) {
        optOutDomains.add(emailDomain);
      }
      for (const p of phoneCandidates) {
        const d10 = extractPhoneDigits10(p);
        if (d10) optOutPhones.add(d10);
      }
    }
  }

  for (const deal of state.agencyDeals || []) {
    const normName = normalizeBusinessName(deal.clientName);
    if (normName) existingNames.add(normName);
    const email = String(deal.contactEmail || '').trim().toLowerCase();
    if (email) existingEmails.add(email);
    const emailDomain = extractWebsiteDomain(email);
    if (emailDomain && !GENERIC_WEBMAIL_DOMAINS.has(emailDomain)) {
      existingDomains.add(emailDomain);
    }
    const phoneCandidates = [
      deal.whatsappE164,
      deal.clientBrief?.whatsapp_number,
      ...(`${deal.requirementsText || ''} ${deal.outreachBody || ''}`.match(/(?:\+?\d[\d\s-]{8,16}\d)/g) || []),
    ];
    for (const p of phoneCandidates) {
      const d10 = extractPhoneDigits10(p);
      if (d10) existingPhones.add(d10);
    }

    if (deal.optedOut || deal.status === 'HARD_OPT_OUT') {
      if (normName) optOutNames.add(normName);
      if (email) optOutEmails.add(email);
      if (emailDomain && !GENERIC_WEBMAIL_DOMAINS.has(emailDomain)) {
        optOutDomains.add(emailDomain);
      }
      for (const p of phoneCandidates) {
        const d10 = extractPhoneDigits10(p);
        if (d10) optOutPhones.add(d10);
      }
    }
  }

  return {
    existingPhones,
    existingDomains,
    existingEmails,
    existingNameCities,
    existingNames,
    optOutPhones,
    optOutDomains,
    optOutEmails,
    optOutNames,
  };
}

/**
 * Classifies (`NO_WEBSITE` vs `HAS_WEBSITE`), enriches emails (SSRF-guarded), boosts hot leads,
 * routes `NO_WEBSITE` phone leads to Meera's `PHONE_WHATSAPP_DUAL`, deduplicates, enforces
 * permanent `HARD_OPT_OUT` suppression, and persists cleanly into `crm_leads`.
 */
export async function enrichAndPersistLocalLeads(
  orchestrator: CorpOSOrchestrator | null,
  discovery: WaterfallDiscoveryResult,
  options: EnrichAndPersistOptions = {},
): Promise<EnrichAndPersistSummary> {
  const enrichEmails = options.enrichEmails !== false;
  const ts = (options.now ?? new Date()).toISOString() || nowIso();

  const sets = collectDedupeAndOptOutSets(orchestrator);
  const batchPhones = new Set<string>();
  const batchDomains = new Set<string>();
  const batchEmails = new Set<string>();
  const batchNameCities = new Set<string>();

  const enrichedLeads: EnrichedLocalLead[] = [];
  let persistedCount = 0;
  let noWebsiteHotLeads = 0;
  let noWebsitePhoneReady = 0;
  let hasWebsiteLeads = 0;
  let emailsExtractedCount = 0;
  let skippedDuplicates = 0;
  let skippedOptOut = 0;

  for (const raw of discovery.leads) {
    const normName = normalizeBusinessName(raw.name);
    const nameCityKey = normalizeBusinessKey(raw.name, raw.city || discovery.city);
    const phoneE164 = normalizeIndianPhoneE164(raw.phone);
    const phoneDigits10 = extractPhoneDigits10(phoneE164);

    const classification = classifyLeadWebsite(raw.website);
    const websiteDomain = classification.domain;
    const preEmail = raw.email ? String(raw.email).trim().toLowerCase() : null;

    // 1. Unconditional HARD_OPT_OUT suppression BEFORE scraping or persisting
    if (
      (normName && sets.optOutNames.has(normName)) ||
      (phoneDigits10 && sets.optOutPhones.has(phoneDigits10)) ||
      (websiteDomain && sets.optOutDomains.has(websiteDomain)) ||
      (preEmail && sets.optOutEmails.has(preEmail))
    ) {
      skippedOptOut += 1;
      continue;
    }

    // 2. Deduplicate by normalized phone, website domain, email, or name + city
    if (
      !normName ||
      (phoneDigits10 && (sets.existingPhones.has(phoneDigits10) || batchPhones.has(phoneDigits10))) ||
      (websiteDomain && (sets.existingDomains.has(websiteDomain) || batchDomains.has(websiteDomain))) ||
      (preEmail && (sets.existingEmails.has(preEmail) || batchEmails.has(preEmail))) ||
      (nameCityKey && (sets.existingNameCities.has(nameCityKey) || batchNameCities.has(nameCityKey))) ||
      sets.existingNames.has(normName)
    ) {
      skippedDuplicates += 1;
      continue;
    }

    // 3. Classify & Enrich
    let enrichment: WebsiteContactEnrichmentResult | null = null;
    let finalEmail: string | null = preEmail;
    const mergedSocials = {
      instagram: raw.socialLinks.instagram,
      facebook: raw.socialLinks.facebook,
      whatsapp: raw.socialLinks.whatsapp,
    };

    if (classification.socialRedirectUrl) {
      const fromRedirect = extractPublicSocialLinks(classification.socialRedirectUrl);
      if (!mergedSocials.instagram && fromRedirect.instagram) {
        mergedSocials.instagram = fromRedirect.instagram;
      }
      if (!mergedSocials.facebook && fromRedirect.facebook) {
        mergedSocials.facebook = fromRedirect.facebook;
      }
      if (!mergedSocials.whatsapp && fromRedirect.whatsapp) {
        mergedSocials.whatsapp = fromRedirect.whatsapp;
      }
    }

    if (classification.websiteStatus === 'HAS_WEBSITE' && classification.normalizedWebsite && enrichEmails) {
      enrichment = await enrichLeadContactsFromWebsite(classification.normalizedWebsite, {
        useJinaReader: options.useJinaReader,
        env: options.env,
        fetchImpl: options.fetchImpl,
        timeoutMs: options.timeoutMs,
      });
      if (!finalEmail && enrichment.primaryEmail) {
        finalEmail = enrichment.primaryEmail;
      }
      if (!mergedSocials.instagram && enrichment.socialLinks.instagram) {
        mergedSocials.instagram = enrichment.socialLinks.instagram;
      }
      if (!mergedSocials.facebook && enrichment.socialLinks.facebook) {
        mergedSocials.facebook = enrichment.socialLinks.facebook;
      }
      if (!mergedSocials.whatsapp && enrichment.socialLinks.whatsapp) {
        mergedSocials.whatsapp = enrichment.socialLinks.whatsapp;
      }
    }

    // Re-check HARD_OPT_OUT & dedupe on newly extracted email
    if (finalEmail) {
      const finalEmailDom = extractWebsiteDomain(finalEmail);
      if (
        sets.optOutEmails.has(finalEmail) ||
        (finalEmailDom && !GENERIC_WEBMAIL_DOMAINS.has(finalEmailDom) && sets.optOutDomains.has(finalEmailDom))
      ) {
        skippedOptOut += 1;
        continue;
      }
      if (sets.existingEmails.has(finalEmail) || batchEmails.has(finalEmail)) {
        skippedDuplicates += 1;
        continue;
      }
    }

    // 3-tier Website Quality Filter: Keep NO_WEBSITE & BROKEN/OUTDATED; skip WELL_MAINTAINED HTTPS sites in live runs
    const isHttpsSite = Boolean(classification.normalizedWebsite && classification.normalizedWebsite.startsWith('https://'));
    const isWellMaintainedSite =
      classification.websiteStatus === 'HAS_WEBSITE' &&
      isHttpsSite &&
      Boolean(enrichment && enrichment.ok && enrichment.pagesFetched > 0 && enrichment.bytesRead >= 1500);
    const isBrokenOrOutdatedSite =
      classification.websiteStatus === 'HAS_WEBSITE' && !isWellMaintainedSite;
    const shouldSkipWellMaintained = options.skipWellMaintainedWebsites ?? !options.fetchImpl;
    if (isWellMaintainedSite && shouldSkipWellMaintained) {
      continue;
    }

    // 4. Score lead & build Meera's channel handoff
    const baseScore = scoreLeadQuality({
      email: finalEmail,
      website: classification.normalizedWebsite,
      phone: phoneE164,
      address: raw.address,
      lat: raw.lat,
      lon: raw.lon,
      niche: raw.niche,
      googleMapsUrl: raw.googleMapsUrl,
    });

    // Hot web-design prospect boost for NO_WEBSITE (+15) and strong local reputation (+5)
    const hotBoost = classification.websiteStatus === 'NO_WEBSITE' ? 15 : isBrokenOrOutdatedSite ? 12 : 0;
    const ratingBoost = typeof raw.rating === 'number' && raw.rating >= 4.0 ? 5 : 0;
    const leadScore = Math.max(0, Math.min(100, baseScore + hotBoost + ratingBoost));

    // Route NO_WEBSITE phone leads directly to Meera's PHONE_WHATSAPP_DUAL handoff
    const outreachPlan = prepareOmnichannelOutreach({
      clientName: raw.name,
      companyName: raw.name,
      contactName: `${raw.name} Team`,
      niche: raw.niche,
      city: raw.city,
      email: classification.websiteStatus === 'NO_WEBSITE' ? null : finalEmail,
      phone: phoneE164,
      whatsapp: mergedSocials.whatsapp || phoneE164,
      instagram: mergedSocials.instagram,
      facebook: mergedSocials.facebook,
    });

    const primaryChannel: OmnichannelPrimaryChannel =
      classification.websiteStatus === 'NO_WEBSITE' && phoneE164
        ? 'PHONE_WHATSAPP_DUAL'
        : outreachPlan.ok
          ? outreachPlan.primary_channel
          : finalEmail
            ? 'EMAIL'
            : phoneE164
              ? 'PHONE_WHATSAPP_DUAL'
              : 'SOCIAL_DM_HANDOFF';

    const draftOutreach =
      primaryChannel === 'PHONE_WHATSAPP_DUAL'
        ? [
            outreachPlan.wa_me_url ? `WhatsApp: ${outreachPlan.wa_me_url}` : '',
            outreachPlan.call_script ? `30-Sec Call Script: ${outreachPlan.call_script}` : '',
          ]
            .filter(Boolean)
            .join('\n')
        : primaryChannel === 'EMAIL' && outreachPlan.email_body
          ? outreachPlan.email_body
          : outreachPlan.dm_text || `Discovered ${raw.name} (${raw.niche}, ${raw.city}) via ${raw.source}.`;

    const leadId = generateId('lead');
    const whatsappDigits = phoneE164 ? phoneE164.replace(/^\+/, '') : null;
    const socialHandle =
      outreachPlan.social_handle || mergedSocials.instagram || mergedSocials.facebook || null;

    const noteParts = [
      `city=${raw.city}`,
      `niche=${raw.niche}`,
      `source=${raw.source}`,
      `website_status=${classification.websiteStatus}`,
      `trust=EXTERNAL_UNTRUSTED`,
      raw.rating !== null ? `rating=${raw.rating}${raw.reviewCount !== null ? ` (${raw.reviewCount})` : ''}` : '',
      phoneE164 ? `phone=${phoneE164}` : '',
      finalEmail ? `email=${finalEmail}` : '',
      classification.normalizedWebsite ? `website=${classification.normalizedWebsite}` : '',
      mergedSocials.instagram ? `instagram=${mergedSocials.instagram}` : '',
      mergedSocials.facebook ? `facebook=${mergedSocials.facebook}` : '',
    ].filter(Boolean);

    let persisted = false;
    if (orchestrator) {
      const crmRecord: CrmLead = {
        leadId,
        companyName: raw.name,
        contactName: `${raw.name} Team`,
        stage: leadScore >= 70 ? 'QUALIFIED' : 'NEW',
        score: leadScore,
        notes: noteParts.join(' | '),
        draftOutreach,
        approvalId: null,
        consentGranted: false,
        optedOut: false,
        primaryChannel,
        whatsappE164: whatsappDigits,
        socialHandle,
        email: finalEmail,
        phone: phoneE164,
        website: classification.normalizedWebsite,
        websiteStatus: classification.websiteStatus,
        discoverySource: raw.source,
        rating: raw.rating,
        reviewCount: raw.reviewCount,
        createdAt: ts,
        updatedAt: ts,
      };
      await orchestrator.storage.upsertCrmLead(crmRecord);
      persisted = true;
      persistedCount += 1;
    }

    // Track in batch dedupe sets
    if (phoneDigits10) batchPhones.add(phoneDigits10);
    if (websiteDomain) batchDomains.add(websiteDomain);
    if (finalEmail) batchEmails.add(finalEmail);
    if (nameCityKey) batchNameCities.add(nameCityKey);

    if (classification.websiteStatus === 'NO_WEBSITE') {
      noWebsiteHotLeads += 1;
      if (phoneE164) noWebsitePhoneReady += 1;
    } else {
      hasWebsiteLeads += 1;
    }
    if (finalEmail) {
      emailsExtractedCount += 1;
    }

    enrichedLeads.push({
      ...raw,
      leadId,
      phone: phoneE164,
      phoneDigits10,
      website: classification.normalizedWebsite,
      email: finalEmail,
      socialLinks: mergedSocials,
      websiteStatus: classification.websiteStatus,
      leadScore,
      primaryChannel,
      outreachPlan: outreachPlan.ok ? outreachPlan : null,
      enrichment,
      persisted,
    });
  }

  enrichedLeads.sort((a, b) => b.leadScore - a.leadScore);

  if (orchestrator) {
    await orchestrator.appendAudit({
      actorId: 'sales-prospector',
      eventType: 'PROSPECT_DISCOVERED',
      targetId: `${discovery.city}:${discovery.niche}`,
      outcome: 'ALLOW',
      details: `Raghav Waterfall (${discovery.sourceUsed ?? 'NONE'}): found=${discovery.leads.length}, persisted=${persistedCount}, noWebsiteHot=${noWebsiteHotLeads} (phoneReady=${noWebsitePhoneReady}), hasWebsite=${hasWebsiteLeads}, emailsExtracted=${emailsExtractedCount}, skippedDupes=${skippedDuplicates}, skippedOptOut=${skippedOptOut}, trust=EXTERNAL_UNTRUSTED.`,
    });
  }

  return {
    niche: discovery.niche,
    city: discovery.city,
    sourceUsed: discovery.sourceUsed,
    totalFound: discovery.leads.length,
    persistedCount,
    noWebsiteHotLeads,
    noWebsitePhoneReady,
    hasWebsiteLeads,
    emailsExtractedCount,
    skippedDuplicates,
    skippedOptOut,
    leads: enrichedLeads,
    trustLevel: 'EXTERNAL_UNTRUSTED',
  };
}
