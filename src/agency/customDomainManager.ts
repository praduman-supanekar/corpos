/**
 * CorpOS v4.20.0 — Part 16: Cloudflare Custom Domain (`.in` / `.com`) Auto-Connect,
 * Free RDAP Availability Check & Bilingual Client Setup Guide
 * (`src/agency/customDomainManager.ts`)
 *
 * Pure Node.js v24+ ESM built-ins (`fetch`), ZERO external npm dependencies, ₹0/month.
 * Security guarantees:
 *  - Strict domain validation + SSRF protection (blocks IP literals, localhost, schemes, paths, internal TLDs)
 *  - Cloudflare credentials read strictly from `process.env` (`CORPOS_CF_ACCOUNT_ID`, `CORPOS_CF_TOKEN`) — ZERO tokens persisted in SQLite
 *  - NEVER auto-purchases domains or spends funds without explicit Owner approval
 */

export type SupportedDomainTld = 'in' | 'com' | 'co.in' | 'org';

export interface DomainValidationResult {
  valid: boolean;
  normalizedDomain: string | null;
  tld: SupportedDomainTld | null;
  rdapUrl: string | null;
  error?: string;
}

export interface DomainAvailabilityResult {
  ok: boolean;
  domain: string;
  tld: SupportedDomainTld | null;
  status: 'AVAILABLE' | 'TAKEN' | 'INVALID' | 'ERROR';
  httpStatus?: number;
  rdapEndpoint?: string;
  registrar?: string | null;
  message: string;
}

export interface AttachCloudflareDomainOptions {
  projectName: string;
  domain: string;
  accountId?: string;
  apiToken?: string;
  live?: boolean;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface AttachCloudflareDomainResult {
  ok: boolean;
  mode: 'LIVE' | 'DRY_RUN';
  projectName: string;
  domain: string;
  pagesHostname: string;
  cloudflareStatus: string;
  cnameTarget: string;
  httpStatus?: number;
  message: string;
}

export interface ClientDomainSetupGuideOptions {
  domain: string;
  pagesHostname: string;
  ownerEmail?: string;
  businessName?: string;
}

const DEFAULT_OWNER_DELEGATE_EMAIL = 'praduman.studio@gmail.com';
const DEFAULT_HTTP_TIMEOUT_MS = 15_000;

const SUPPORTED_RDAP_ENDPOINTS: Record<SupportedDomainTld, (domain: string) => string> = {
  com: (d) => `https://rdap.verisign.com/com/v1/domain/${encodeURIComponent(d)}`,
  in: (d) => `https://rdap.nixiregistry.in/rdap/domain/${encodeURIComponent(d)}`,
  'co.in': (d) => `https://rdap.nixiregistry.in/rdap/domain/${encodeURIComponent(d)}`,
  org: (d) =>
    `https://rdap.publicinterestregistry.org/rdap/domain/${encodeURIComponent(d)}`,
};

const STRICT_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const CF_PROJECT_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;

/**
 * Validates and normalizes a `.in` / `.com` / `.co.in` / `.org` domain with strict SSRF protection.
 * Blocks IP addresses, localhost, URL schemes, paths, whitespace, port numbers, and unsupported TLDs.
 */
export function validateDomainName(rawDomain: string): DomainValidationResult {
  const input = String(rawDomain || '').trim().toLowerCase();
  if (!input || input.length > 253) {
    return {
      valid: false,
      normalizedDomain: null,
      tld: null,
      rdapUrl: null,
      error: 'EMPTY_OR_TOO_LONG_DOMAIN',
    };
  }

  // SSRF Guard: block schemes, slashes, whitespace, ports, credentials, IPv6 brackets, or control chars
  if (/[:/?#@\s\\[\]<>'"`]|[^\x20-\x7e]/.test(input)) {
    return {
      valid: false,
      normalizedDomain: null,
      tld: null,
      rdapUrl: null,
      error: 'INVALID_CHARACTERS_OR_SSRF_BLOCKED',
    };
  }

  const normalized = input.replace(/^www\./, '').replace(/\.$/, '');
  if (
    !normalized ||
    normalized === 'localhost' ||
    normalized.endsWith('.local') ||
    normalized.endsWith('.internal') ||
    IPV4_RE.test(normalized)
  ) {
    return {
      valid: false,
      normalizedDomain: null,
      tld: null,
      rdapUrl: null,
      error: 'LOCALHOST_OR_IP_BLOCKED',
    };
  }

  let tld: SupportedDomainTld | null = null;
  let stem = '';
  if (normalized.endsWith('.co.in')) {
    tld = 'co.in';
    stem = normalized.slice(0, -'.co.in'.length);
  } else if (normalized.endsWith('.in')) {
    tld = 'in';
    stem = normalized.slice(0, -'.in'.length);
  } else if (normalized.endsWith('.com')) {
    tld = 'com';
    stem = normalized.slice(0, -'.com'.length);
  } else if (normalized.endsWith('.org')) {
    tld = 'org';
    stem = normalized.slice(0, -'.org'.length);
  } else {
    return {
      valid: false,
      normalizedDomain: null,
      tld: null,
      rdapUrl: null,
      error: 'UNSUPPORTED_TLD_ONLY_IN_COM_COIN_ORG',
    };
  }

  if (!stem || stem.includes('.') || !STRICT_LABEL_RE.test(stem)) {
    return {
      valid: false,
      normalizedDomain: null,
      tld: null,
      rdapUrl: null,
      error: 'INVALID_DOMAIN_LABEL',
    };
  }

  return {
    valid: true,
    normalizedDomain: normalized,
    tld,
    rdapUrl: SUPPORTED_RDAP_ENDPOINTS[tld](normalized),
  };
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
 * Queries official ₹0/month public RDAP registries for `.com`, `.in`, `.co.in`, `.org` availability.
 *  - HTTP 404 => `AVAILABLE`
 *  - HTTP 200 => `TAKEN`
 */
export async function checkDomainAvailability(
  domain: string,
  fetchImpl?: typeof fetch,
  options: { timeoutMs?: number } = {},
): Promise<DomainAvailabilityResult> {
  const validation = validateDomainName(domain);
  if (!validation.valid || !validation.normalizedDomain || !validation.tld || !validation.rdapUrl) {
    return {
      ok: false,
      domain: String(domain || '').trim(),
      tld: null,
      status: 'INVALID',
      message: `Invalid domain (${validation.error || 'VALIDATION_FAILED'}). Supported TLDs: .in, .com, .co.in, .org.`,
    };
  }

  const normalizedDomain = validation.normalizedDomain;
  const rdapEndpoint = validation.rdapUrl;
  const hasInjectedFetch =
    typeof fetchImpl === 'function' && fetchImpl !== globalThis.fetch;
  const isHermetic =
    typeof process !== 'undefined' &&
    process.env?.CORPOS_HERMETIC_TEST === '1' &&
    !hasInjectedFetch;

  if (isHermetic) {
    return {
      ok: false,
      domain: normalizedDomain,
      tld: validation.tld,
      status: 'ERROR',
      rdapEndpoint,
      message:
        'Hermetic test mode active without mocked fetchImpl — live RDAP lookup skipped.',
    };
  }

  const runner = fetchImpl ?? globalThis.fetch;
  if (typeof runner !== 'function') {
    return {
      ok: false,
      domain: normalizedDomain,
      tld: validation.tld,
      status: 'ERROR',
      rdapEndpoint,
      message: 'Fetch runtime unavailable for RDAP lookup.',
    };
  }

  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_HTTP_TIMEOUT_MS;

  try {
    const res = await fetchWithTimeout(
      runner,
      rdapEndpoint,
      {
        method: 'GET',
        headers: { Accept: 'application/rdap+json, application/json' },
      },
      timeoutMs,
    );

    if (res.status === 404) {
      return {
        ok: true,
        domain: normalizedDomain,
        tld: validation.tld,
        status: 'AVAILABLE',
        httpStatus: 404,
        rdapEndpoint,
        registrar: null,
        message: `${normalizedDomain} is AVAILABLE for registration.`,
      };
    }

    if (res.status === 200) {
      let registrar: string | null = null;
      try {
        const body = (await res.json()) as any;
        const entities = Array.isArray(body?.entities) ? body.entities : [];
        const regEntity = entities.find(
          (e: any) => Array.isArray(e?.roles) && e.roles.includes('registrar'),
        );
        const fnField = Array.isArray(regEntity?.vcardArray?.[1])
          ? regEntity.vcardArray[1].find((item: any) => item?.[0] === 'fn')
          : null;
        if (fnField && typeof fnField[3] === 'string') {
          registrar = fnField[3];
        }
      } catch {
        // Non-fatal: HTTP 200 already proves domain is registered
      }
      return {
        ok: true,
        domain: normalizedDomain,
        tld: validation.tld,
        status: 'TAKEN',
        httpStatus: 200,
        rdapEndpoint,
        registrar,
        message: `${normalizedDomain} is ALREADY TAKEN${registrar ? ` (Registrar: ${registrar})` : ''}.`,
      };
    }

    return {
      ok: false,
      domain: normalizedDomain,
      tld: validation.tld,
      status: 'ERROR',
      httpStatus: res.status,
      rdapEndpoint,
      message: `RDAP registry returned HTTP ${res.status} for ${normalizedDomain}.`,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err || 'NETWORK_ERROR');
    return {
      ok: false,
      domain: normalizedDomain,
      tld: validation.tld,
      status: 'ERROR',
      rdapEndpoint,
      message: `RDAP lookup failed for ${normalizedDomain}: ${reason}`,
    };
  }
}

/**
 * Attaches a custom domain to a Cloudflare Pages project via Cloudflare API v4.
 * Credentials are read strictly from `options` or `process.env` (`CORPOS_CF_ACCOUNT_ID`, `CORPOS_CF_TOKEN`)
 * and NEVER persisted in SQLite or logged in plaintext.
 */
export async function attachCloudflareCustomDomain(
  options: AttachCloudflareDomainOptions,
): Promise<AttachCloudflareDomainResult> {
  const projectName = String(options.projectName || '')
    .trim()
    .toLowerCase()
    .replace(/\.pages\.dev$/, '');
  const validation = validateDomainName(options.domain);
  const safeDomain = validation.normalizedDomain || String(options.domain || '').trim().toLowerCase();
  const pagesHostname = projectName ? `${projectName}.pages.dev` : '';

  if (!projectName || !CF_PROJECT_RE.test(projectName)) {
    return {
      ok: false,
      mode: options.live ? 'LIVE' : 'DRY_RUN',
      projectName,
      domain: safeDomain,
      pagesHostname,
      cloudflareStatus: 'INVALID_PROJECT_NAME',
      cnameTarget: pagesHostname,
      message: 'Invalid Cloudflare Pages project name (use lowercase letters, digits, hyphens).',
    };
  }

  if (!validation.valid || !validation.normalizedDomain) {
    return {
      ok: false,
      mode: options.live ? 'LIVE' : 'DRY_RUN',
      projectName,
      domain: safeDomain,
      pagesHostname,
      cloudflareStatus: 'INVALID_DOMAIN',
      cnameTarget: pagesHostname,
      message: `Invalid domain (${validation.error || 'VALIDATION_FAILED'}).`,
    };
  }

  const env =
    options.env ??
    (typeof process !== 'undefined' && process.env
      ? (process.env as Record<string, string | undefined>)
      : {});
  const accountId = String(
    options.accountId || env.CORPOS_CF_ACCOUNT_ID || env.CLOUDFLARE_ACCOUNT_ID || '',
  ).trim();
  const apiToken = String(
    options.apiToken || env.CORPOS_CF_TOKEN || env.CLOUDFLARE_API_TOKEN || '',
  ).trim();

  if (options.live === false) {
    return {
      ok: true,
      mode: 'DRY_RUN',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: 'DRY_RUN_READY',
      cnameTarget: pagesHostname,
      message: `Dry-run validated: ready to attach ${validation.normalizedDomain} to Cloudflare Pages project ${projectName} (${pagesHostname}). Pass --live with CORPOS_CF_ACCOUNT_ID & CORPOS_CF_TOKEN to execute.`,
    };
  }

  if (!accountId || !apiToken) {
    return {
      ok: false,
      mode: 'LIVE',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: 'MISSING_CLOUDFLARE_ENV_CREDENTIALS',
      cnameTarget: pagesHostname,
      message:
        'Missing CORPOS_CF_ACCOUNT_ID or CORPOS_CF_TOKEN in environment (credentials are env-only and never stored in SQLite).',
    };
  }

  const hasInjectedFetch =
    typeof options.fetchImpl === 'function' &&
    options.fetchImpl !== globalThis.fetch;
  const isHermetic =
    (env.CORPOS_HERMETIC_TEST === '1' ||
      (typeof process !== 'undefined' && process.env?.CORPOS_HERMETIC_TEST === '1')) &&
    !hasInjectedFetch;

  if (isHermetic) {
    return {
      ok: false,
      mode: 'LIVE',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: 'HERMETIC_BLOCKED',
      cnameTarget: pagesHostname,
      message:
        'Hermetic test mode active without mocked fetchImpl — live Cloudflare API call skipped.',
    };
  }

  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchImpl !== 'function') {
    return {
      ok: false,
      mode: 'LIVE',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: 'FETCH_UNAVAILABLE',
      cnameTarget: pagesHostname,
      message: 'Fetch runtime unavailable for Cloudflare API request.',
    };
  }

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(
    accountId,
  )}/pages/projects/${encodeURIComponent(projectName)}/domains`;
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_HTTP_TIMEOUT_MS;

  try {
    const res = await fetchWithTimeout(
      fetchImpl,
      endpoint,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiToken}`,
        },
        body: JSON.stringify({ name: validation.normalizedDomain }),
      },
      timeoutMs,
    );

    const payload = (await res.json().catch(() => ({}))) as any;
    if (!res.ok || payload?.success === false) {
      const cfErr = Array.isArray(payload?.errors)
        ? payload.errors
            .map((e: any) => String(e?.message || e?.code || 'CLOUDFLARE_ERROR'))
            .join('; ')
        : `HTTP_${res.status}`;
      return {
        ok: false,
        mode: 'LIVE',
        projectName,
        domain: validation.normalizedDomain,
        pagesHostname,
        cloudflareStatus: 'API_ERROR',
        cnameTarget: pagesHostname,
        httpStatus: res.status,
        message: `Cloudflare attach failed: ${cfErr}`,
      };
    }

    const cfStatus = String(payload?.result?.status || 'pending').trim();
    return {
      ok: true,
      mode: 'LIVE',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: cfStatus,
      cnameTarget: pagesHostname,
      httpStatus: res.status,
      message: `Attached ${validation.normalizedDomain} to ${projectName} (Cloudflare SSL status: ${cfStatus}). Point CNAME to ${pagesHostname}.`,
    };
  } catch (err) {
    const reason = err instanceof Error ? err.message : String(err || 'NETWORK_ERROR');
    return {
      ok: false,
      mode: 'LIVE',
      projectName,
      domain: validation.normalizedDomain,
      pagesHostname,
      cloudflareStatus: 'NETWORK_ERROR',
      cnameTarget: pagesHostname,
      message: `Cloudflare API request error: ${reason}`,
    };
  }
}

/**
 * Generates crisp bilingual Marathi + English WhatsApp setup instructions for Indian SMB clients:
 *  Option A: 1-step CNAME DNS record (`www` / `@` -> `<project>.pages.dev`) for GoDaddy / BigRock / Hostinger
 *  Option B: Zero-password Delegate Access (`praduman.studio@gmail.com`)
 *  Option C: We-Buy-For-You (100% advance UPI domain fee + transparent 1-year renewal policy; NEVER auto-spends without Owner approval)
 */
export function buildClientDomainSetupGuide(
  options: ClientDomainSetupGuideOptions,
): string {
  const cleanDomain = String(options.domain || '')
    .trim()
    .toLowerCase()
    .replace(/^www\./, '');
  const cleanHost = String(options.pagesHostname || '')
    .trim()
    .toLowerCase()
    .endsWith('.pages.dev')
    ? String(options.pagesHostname || '').trim().toLowerCase()
    : `${String(options.pagesHostname || '').trim().toLowerCase()}.pages.dev`;
  const ownerEmail = String(
    options.ownerEmail || DEFAULT_OWNER_DELEGATE_EMAIL,
  ).trim();
  const bizLine = options.businessName
    ? `${options.businessName} (${cleanDomain})`
    : cleanDomain;

  return [
    `🌐 Custom Domain Live Setup Guide — ${bizLine}`,
    `नमस्कार! तुमची वेबसाइट तुमच्या स्वतःच्या ${cleanDomain} डोमेनवर मोफत SSL (https://) सहित Live करण्यासाठी खालील ३ सोपे पर्याय आहेत:`,
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '✅ OPTION 1: 1-Step CNAME DNS Record (GoDaddy / BigRock / Hostinger)',
    'तुमच्या डोमेन पॅनेलमध्ये (GoDaddy / BigRock / Hostinger → DNS Management) फक्त हे 2 CNAME Records जोडा:',
    `  • Type: CNAME | Name/Host: www | Value/Target: ${cleanHost} | TTL: Auto`,
    `  • Type: CNAME | Name/Host: @   | Value/Target: ${cleanHost} | TTL: Auto`,
    '(टीप: काही जुन्या पॅनेलमध्ये @ साठी CNAME नसेल तर www साठी CNAME टाका आणि Root Forwarding -> https://www.' +
      cleanDomain +
      ' सेट करा. 10–15 मिनिटांत Free HTTPS SSL आपोआप सुरू होईल.)',
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '🔐 OPTION 2: Delegate Access (पासवर्ड शेअर न करता सेटअप)',
    'तुम्हाला DNS सेटिंग स्वतः करायची नसल्यास, कोणताही पासवर्ड न देता सुरक्षित Delegate Access द्या:',
    `  • GoDaddy / BigRock / Hostinger → Account Settings → Delegate Access / Invite Manager`,
    `  • Add Email: ${ownerEmail}`,
    '  • Role: Manage DNS / Products only (तुमची मालकी 100% तुमच्याच खात्यावर राहील — no password sharing!).',
    '',
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    '💳 OPTION 3: We-Buy-For-You (आम्ही डोमेन बुक करून देतो)',
    `  • जर तुमच्याकडे ${cleanDomain} अजून घेतलेले नसेल, तर आम्ही तुमच्या व्यवसायाच्या नावावर बुक व पूर्ण DNS सेटअप करून देतो.`,
    '  • Policy: 100% advance UPI domain registration fee (₹0 hidden markup; transparent registrar receipt + 1-year renewal policy at actual registrar rate).',
    '  • Note: Domain purchase requires explicit Owner approval & advance UPI confirmation before booking (zero auto-spend).',
    '',
    `✨ Live Staging Preview: https://${cleanHost}`,
  ].join('\n');
}
