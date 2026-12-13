/**
 * CorpOS v4.25.0 — Part 21 (§1): Waterfall Local Lead Prospector
 * (`src/agency/prospectorProviders.ts`)
 *
 * Pure Node.js ESM built-ins (`fetch`), ZERO external npm dependencies.
 * Zero-crash Waterfall discovery pipeline for Raghav (`sales-prospector`):
 *   1. Serper.dev Places API (`POST https://google.serper.dev/places`, `CORPOS_SERPER_KEY`)
 *   2. Foursquare Places API (`GET https://api.foursquare.com/v3/places/search`, `CORPOS_FOURSQUARE_KEY`)
 *   3. OpenStreetMap Nominatim + Overpass API (always-available ₹0 keyless fallback)
 *
 * Security Invariants:
 *   - Reads `CORPOS_SERPER_KEY` and `CORPOS_FOURSQUARE_KEY` strictly from `options.env` / `process.env`.
 *   - Redacts API keys from all error strings & diagnostics (NEVER persisted to SQLite or HTML).
 *   - Sanitizes all external text (strips prompt injections) and tags `EXTERNAL_UNTRUSTED`.
 */

import { nowIso } from '../core/crypto.ts';
import {
  buildGoogleMapsUrl,
  discoverProspectsFromMap,
} from './prospectFinder.ts';
import { sanitizeUntrustedHtml } from './websiteAuditor.ts';

export const SERPER_PLACES_ENDPOINT = 'https://google.serper.dev/places';
export const FOURSQUARE_PLACES_ENDPOINT =
  'https://api.foursquare.com/v3/places/search';

export type LocalLeadProviderMode = 'auto' | 'serper' | 'foursquare' | 'osm';
export type LocalDiscoverySource =
  | 'SERPER_PLACES'
  | 'FOURSQUARE'
  | 'OPENSTREETMAP';

export interface LocalDiscoveredLead {
  name: string;
  niche: string;
  city: string;
  address: string;
  phone: string | null;
  phoneDigits10: string | null;
  website: string | null;
  email: string | null;
  rating: number | null;
  reviewCount: number | null;
  socialLinks: {
    instagram: string | null;
    facebook: string | null;
    whatsapp: string | null;
  };
  lat: number | null;
  lon: number | null;
  googleMapsUrl: string;
  source: LocalDiscoverySource;
  trustLevel: 'EXTERNAL_UNTRUSTED';
}

export interface ProviderAttemptRecord {
  provider: Exclude<LocalLeadProviderMode, 'auto'>;
  source: LocalDiscoverySource;
  attempted: boolean;
  ok: boolean;
  count: number;
  httpStatus?: number | null;
  reason?: string;
}

export interface DiscoverLocalLeadsOptions {
  niche: string;
  city: string;
  provider?: LocalLeadProviderMode;
  limit?: number;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  now?: Date;
}

export interface WaterfallDiscoveryResult {
  ok: boolean;
  niche: string;
  city: string;
  requestedProvider: LocalLeadProviderMode;
  sourceUsed: LocalDiscoverySource | null;
  leads: LocalDiscoveredLead[];
  attempts: ProviderAttemptRecord[];
  trustLevel: 'EXTERNAL_UNTRUSTED';
  fetchedAt: string;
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

/**
 * Normalizes an Indian phone/mobile number to E.164 `+91XXXXXXXXXX`.
 * Supports formats like `98220 11223`, `098220-11223`, `+91 98220 11223`, `919822011223`,
 * and Indian STD landlines (e.g. `020-25651234` -> `+912025651234`).
 */
export function normalizeIndianPhoneE164(
  raw: string | null | undefined,
): string | null {
  const input = String(raw || '').trim();
  if (!input) return null;

  // Strip extensions like "ext 102"
  const beforeExt = input.split(/(?:\bext\.?|\bx)\s*\d+/i)[0] ?? input;
  const digits = beforeExt.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;

  // 10-digit Indian mobile or STD+number without leading 0
  if (digits.length === 10) {
    if (/^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
    if (/^[1-9]\d{9}$/.test(digits)) return `+91${digits}`;
    return null;
  }

  // 11-digit with leading trunk zero (e.g. 09822011223 or 02025651234)
  if (digits.length === 11 && digits.startsWith('0')) {
    const sub = digits.slice(1);
    if (/^[1-9]\d{9}$/.test(sub)) return `+91${sub}`;
  }

  // 12-digit with 91 country code
  if (digits.length === 12 && digits.startsWith('91')) {
    const sub = digits.slice(2);
    if (/^[1-9]\d{9}$/.test(sub)) return `+91${sub}`;
  }

  // 13-digit with 091 or 0091? handle 0091 + 10 digits (14) or 091 + 10 digits (13)
  if (digits.length === 13 && digits.startsWith('091')) {
    const sub = digits.slice(3);
    if (/^[1-9]\d{9}$/.test(sub)) return `+91${sub}`;
  }
  if (digits.length === 14 && digits.startsWith('0091')) {
    const sub = digits.slice(4);
    if (/^[1-9]\d{9}$/.test(sub)) return `+91${sub}`;
  }

  // Fallback for valid international E.164 when explicitly prefixed with '+'
  if (input.startsWith('+') && digits.length >= 10 && digits.length <= 15) {
    return `+${digits}`;
  }

  return null;
}

export function extractPhoneDigits10(raw: string | null | undefined): string | null {
  const e164 = normalizeIndianPhoneE164(raw);
  if (!e164) return null;
  const digits = e164.replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : null;
}

function sanitizeExternalField(raw: unknown, maxLen = 220): string {
  const cleaned = sanitizeUntrustedHtml(String(raw ?? '')).cleanText.trim();
  return cleaned.slice(0, maxLen);
}

function normalizeCandidateWebsite(raw: unknown): string | null {
  const s = String(raw ?? '').trim();
  if (!s || s.length > 500) return null;
  if (/^(?:javascript|data|file|ftp):/i.test(s)) return null;
  const withScheme = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

function buildSocialUrl(
  platform: 'instagram' | 'facebook',
  handleOrUrl: unknown,
): string | null {
  const raw = String(handleOrUrl ?? '').trim();
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) {
    return normalizeCandidateWebsite(raw);
  }
  const cleanHandle = raw.replace(/^@+/, '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!cleanHandle) return null;
  return platform === 'instagram'
    ? `https://instagram.com/${cleanHandle}`
    : `https://facebook.com/${cleanHandle}`;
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

async function querySerperPlaces(params: {
  niche: string;
  city: string;
  limit: number;
  apiKey: string;
  fetchImpl: typeof fetch;
  timeoutMs: number;
}): Promise<{
  ok: boolean;
  leads: LocalDiscoveredLead[];
  httpStatus?: number | null;
  reason?: string;
}> {
  const query = `${params.niche} in ${params.city}`.trim();
  try {
    const res = await fetchWithTimeout(
      params.fetchImpl,
      SERPER_PLACES_ENDPOINT,
      {
        method: 'POST',
        headers: {
          'X-API-KEY': params.apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          q: query,
          gl: 'in',
        }),
      },
      params.timeoutMs,
    );

    if (!res.ok) {
      return {
        ok: false,
        leads: [],
        httpStatus: res.status,
        reason: `Serper Places HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      places?: Array<{
        title?: string;
        name?: string;
        address?: string;
        phoneNumber?: string;
        phone?: string;
        website?: string;
        rating?: number | string;
        ratingCount?: number | string;
        reviews?: number | string;
        latitude?: number;
        longitude?: number;
      }>;
    };

    const items = Array.isArray(data?.places) ? data.places : [];
    const leads: LocalDiscoveredLead[] = [];

    for (const item of items) {
      const name = sanitizeExternalField(item.title || item.name || '', 160);
      if (!name) continue;
      const address = sanitizeExternalField(item.address || params.city, 260) || params.city;
      const phone = normalizeIndianPhoneE164(item.phoneNumber || item.phone || null);
      const website = normalizeCandidateWebsite(item.website);
      const ratingNum = Number(item.rating);
      const rating =
        Number.isFinite(ratingNum) && ratingNum > 0 && ratingNum <= 5
          ? Math.round(ratingNum * 10) / 10
          : null;
      const reviewNum = Number(item.ratingCount ?? item.reviews);
      const reviewCount =
        Number.isFinite(reviewNum) && reviewNum >= 0 ? Math.round(reviewNum) : null;

      leads.push({
        name,
        niche: params.niche,
        city: params.city,
        address,
        phone,
        phoneDigits10: extractPhoneDigits10(phone),
        website,
        email: null,
        rating,
        reviewCount,
        socialLinks: { instagram: null, facebook: null, whatsapp: null },
        lat: typeof item.latitude === 'number' && Number.isFinite(item.latitude) ? item.latitude : null,
        lon: typeof item.longitude === 'number' && Number.isFinite(item.longitude) ? item.longitude : null,
        googleMapsUrl: buildGoogleMapsUrl(name, address),
        source: 'SERPER_PLACES',
        trustLevel: 'EXTERNAL_UNTRUSTED',
      });

      if (leads.length >= params.limit) break;
    }

    return {
      ok: leads.length > 0,
      leads,
      httpStatus: res.status,
      ...(leads.length === 0 ? { reason: 'SERPER_EMPTY_RESULTS' } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      leads: [],
      httpStatus: null,
      reason: redactSecrets(
        err instanceof Error ? err.message : String(err || 'SERPER_FETCH_ERROR'),
        [params.apiKey],
      ),
    };
  }
}

async function queryFoursquarePlaces(params: {
  niche: string;
  city: string;
  limit: number;
  apiKey: string;
  fetchImpl: typeof fetch;
  timeoutMs: number;
}): Promise<{
  ok: boolean;
  leads: LocalDiscoveredLead[];
  httpStatus?: number | null;
  reason?: string;
}> {
  const qs = new URLSearchParams({
    query: params.niche,
    near: params.city,
    limit: String(Math.max(1, Math.min(50, params.limit))),
    fields: 'fsq_id,name,location,tel,website,social_media,rating,stats,geocodes',
  });
  const url = `${FOURSQUARE_PLACES_ENDPOINT}?${qs.toString()}`;

  try {
    const res = await fetchWithTimeout(
      params.fetchImpl,
      url,
      {
        method: 'GET',
        headers: {
          Authorization: params.apiKey,
          Accept: 'application/json',
        },
      },
      params.timeoutMs,
    );

    if (!res.ok) {
      return {
        ok: false,
        leads: [],
        httpStatus: res.status,
        reason: `Foursquare Places HTTP ${res.status}`,
      };
    }

    const data = (await res.json()) as {
      results?: Array<{
        name?: string;
        location?: {
          formatted_address?: string;
          address?: string;
          locality?: string;
        };
        tel?: string;
        website?: string;
        social_media?: {
          instagram?: string;
          facebook_id?: string;
          facebook?: string;
        };
        rating?: number;
        stats?: { total_ratings?: number };
        geocodes?: { main?: { latitude?: number; longitude?: number } };
      }>;
    };

    const items = Array.isArray(data?.results) ? data.results : [];
    const leads: LocalDiscoveredLead[] = [];

    for (const item of items) {
      const name = sanitizeExternalField(item.name || '', 160);
      if (!name) continue;
      const rawAddress =
        item.location?.formatted_address ||
        [item.location?.address, item.location?.locality].filter(Boolean).join(', ') ||
        params.city;
      const address = sanitizeExternalField(rawAddress, 260) || params.city;
      const phone = normalizeIndianPhoneE164(item.tel || null);
      const website = normalizeCandidateWebsite(item.website);

      // Foursquare ratings are on a 0..10 scale -> normalize cleanly to 0..5
      const rawRating = Number(item.rating);
      let rating: number | null = null;
      if (Number.isFinite(rawRating) && rawRating > 0) {
        rating =
          rawRating > 5
            ? Math.round((rawRating / 2) * 10) / 10
            : Math.round(rawRating * 10) / 10;
      }
      const reviewNum = Number(item.stats?.total_ratings);
      const reviewCount =
        Number.isFinite(reviewNum) && reviewNum >= 0 ? Math.round(reviewNum) : null;

      const instagram = buildSocialUrl('instagram', item.social_media?.instagram);
      const facebook = buildSocialUrl(
        'facebook',
        item.social_media?.facebook || item.social_media?.facebook_id,
      );

      leads.push({
        name,
        niche: params.niche,
        city: params.city,
        address,
        phone,
        phoneDigits10: extractPhoneDigits10(phone),
        website,
        email: null,
        rating,
        reviewCount,
        socialLinks: {
          instagram,
          facebook,
          whatsapp: null,
        },
        lat:
          typeof item.geocodes?.main?.latitude === 'number'
            ? item.geocodes.main.latitude
            : null,
        lon:
          typeof item.geocodes?.main?.longitude === 'number'
            ? item.geocodes.main.longitude
            : null,
        googleMapsUrl: buildGoogleMapsUrl(name, address),
        source: 'FOURSQUARE',
        trustLevel: 'EXTERNAL_UNTRUSTED',
      });

      if (leads.length >= params.limit) break;
    }

    return {
      ok: leads.length > 0,
      leads,
      httpStatus: res.status,
      ...(leads.length === 0 ? { reason: 'FOURSQUARE_EMPTY_RESULTS' } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      leads: [],
      httpStatus: null,
      reason: redactSecrets(
        err instanceof Error ? err.message : String(err || 'FOURSQUARE_FETCH_ERROR'),
        [params.apiKey],
      ),
    };
  }
}

async function queryOpenStreetMapPlaces(params: {
  niche: string;
  city: string;
  limit: number;
  env: Record<string, string | undefined>;
  fetchImpl: typeof fetch;
  now?: Date;
}): Promise<{
  ok: boolean;
  leads: LocalDiscoveredLead[];
  reason?: string;
}> {
  try {
    // Force OSM keyless path (strip Google Places key so OSM fallback is deterministic)
    const osmEnv: Record<string, string | undefined> = {
      ...params.env,
      CORPOS_GOOGLE_PLACES_KEY: '',
    };
    const report = await discoverProspectsFromMap(null, {
      city: params.city,
      category: params.niche,
      limit: params.limit,
      env: osmEnv,
      fetchImpl: params.fetchImpl,
      now: params.now,
    });

    const leads: LocalDiscoveredLead[] = report.discovered.map((p) => {
      const phone = normalizeIndianPhoneE164(p.phone);
      return {
        name: sanitizeExternalField(p.name, 160),
        niche: params.niche,
        city: params.city,
        address: sanitizeExternalField(p.address || params.city, 260) || params.city,
        phone,
        phoneDigits10: extractPhoneDigits10(phone),
        website: normalizeCandidateWebsite(p.website),
        email: p.email ? String(p.email).trim().toLowerCase() : null,
        rating: null,
        reviewCount: null,
        socialLinks: { instagram: null, facebook: null, whatsapp: null },
        lat: p.lat,
        lon: p.lon,
        googleMapsUrl: p.googleMapsUrl || buildGoogleMapsUrl(p.name, p.address || params.city),
        source: 'OPENSTREETMAP',
        trustLevel: 'EXTERNAL_UNTRUSTED',
      };
    });

    return {
      ok: leads.length > 0,
      leads,
      ...(leads.length === 0 ? { reason: 'OSM_EMPTY_RESULTS' } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      leads: [],
      reason: err instanceof Error ? err.message : String(err || 'OSM_ERROR'),
    };
  }
}

/**
 * Unified zero-crash Waterfall local lead discovery engine:
 * `Serper.dev Places -> Foursquare Places -> OpenStreetMap Nominatim/Overpass`.
 */
export async function discoverLocalLeads(
  options: DiscoverLocalLeadsOptions,
): Promise<WaterfallDiscoveryResult> {
  const niche = String(options.niche || '').trim();
  const city = String(options.city || '').trim();
  const requestedProvider: LocalLeadProviderMode = options.provider || 'auto';
  const limit = Math.max(1, Math.min(50, options.limit ?? 20));
  const fetchedAt = (options.now ?? new Date()).toISOString() || nowIso();

  if (!niche || !city) {
    return {
      ok: false,
      niche,
      city,
      requestedProvider,
      sourceUsed: null,
      leads: [],
      attempts: [],
      trustLevel: 'EXTERNAL_UNTRUSTED',
      fetchedAt,
      error: !niche ? 'NICHE_REQUIRED' : 'CITY_REQUIRED',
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

  if (isHermetic || typeof fetchImpl !== 'function') {
    return {
      ok: false,
      niche,
      city,
      requestedProvider,
      sourceUsed: null,
      leads: [],
      attempts: [],
      trustLevel: 'EXTERNAL_UNTRUSTED',
      fetchedAt,
      error: isHermetic ? 'HERMETIC_TEST_MODE_NO_LIVE_NETWORK' : 'FETCH_UNAVAILABLE',
    };
  }

  const serperKey = String(env.CORPOS_SERPER_KEY || '').trim();
  const foursquareKey = String(env.CORPOS_FOURSQUARE_KEY || '').trim();
  const timeoutMs =
    typeof options.timeoutMs === 'number' && options.timeoutMs > 0
      ? options.timeoutMs
      : 15_000;

  const order: Array<Exclude<LocalLeadProviderMode, 'auto'>> =
    requestedProvider === 'auto'
      ? ['serper', 'foursquare', 'osm']
      : [requestedProvider];

  const attempts: ProviderAttemptRecord[] = [];

  for (const step of order) {
    if (step === 'serper') {
      if (!serperKey) {
        attempts.push({
          provider: 'serper',
          source: 'SERPER_PLACES',
          attempted: false,
          ok: false,
          count: 0,
          reason: 'CORPOS_SERPER_KEY_MISSING',
        });
        continue;
      }
      const res = await querySerperPlaces({
        niche,
        city,
        limit,
        apiKey: serperKey,
        fetchImpl,
        timeoutMs,
      });
      attempts.push({
        provider: 'serper',
        source: 'SERPER_PLACES',
        attempted: true,
        ok: res.ok,
        count: res.leads.length,
        httpStatus: res.httpStatus,
        ...(res.reason ? { reason: res.reason } : {}),
      });
      if (res.ok && res.leads.length > 0) {
        return {
          ok: true,
          niche,
          city,
          requestedProvider,
          sourceUsed: 'SERPER_PLACES',
          leads: res.leads.slice(0, limit),
          attempts,
          trustLevel: 'EXTERNAL_UNTRUSTED',
          fetchedAt,
        };
      }
    } else if (step === 'foursquare') {
      if (!foursquareKey) {
        attempts.push({
          provider: 'foursquare',
          source: 'FOURSQUARE',
          attempted: false,
          ok: false,
          count: 0,
          reason: 'CORPOS_FOURSQUARE_KEY_MISSING',
        });
        continue;
      }
      const res = await queryFoursquarePlaces({
        niche,
        city,
        limit,
        apiKey: foursquareKey,
        fetchImpl,
        timeoutMs,
      });
      attempts.push({
        provider: 'foursquare',
        source: 'FOURSQUARE',
        attempted: true,
        ok: res.ok,
        count: res.leads.length,
        httpStatus: res.httpStatus,
        ...(res.reason ? { reason: res.reason } : {}),
      });
      if (res.ok && res.leads.length > 0) {
        return {
          ok: true,
          niche,
          city,
          requestedProvider,
          sourceUsed: 'FOURSQUARE',
          leads: res.leads.slice(0, limit),
          attempts,
          trustLevel: 'EXTERNAL_UNTRUSTED',
          fetchedAt,
        };
      }
    } else if (step === 'osm') {
      const res = await queryOpenStreetMapPlaces({
        niche,
        city,
        limit,
        env,
        fetchImpl,
        now: options.now,
      });
      attempts.push({
        provider: 'osm',
        source: 'OPENSTREETMAP',
        attempted: true,
        ok: res.ok,
        count: res.leads.length,
        ...(res.reason ? { reason: res.reason } : {}),
      });
      if (res.ok && res.leads.length > 0) {
        return {
          ok: true,
          niche,
          city,
          requestedProvider,
          sourceUsed: 'OPENSTREETMAP',
          leads: res.leads.slice(0, limit),
          attempts,
          trustLevel: 'EXTERNAL_UNTRUSTED',
          fetchedAt,
        };
      }
    }
  }

  return {
    ok: false,
    niche,
    city,
    requestedProvider,
    sourceUsed: null,
    leads: [],
    attempts,
    trustLevel: 'EXTERNAL_UNTRUSTED',
    fetchedAt,
    error:
      attempts
        .map((a) => `${a.provider}:${a.reason || 'FAILED'}`)
        .join('; ') || 'ALL_PROVIDERS_FAILED',
  };
}
