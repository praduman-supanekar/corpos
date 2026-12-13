/**
 * CorpOS v4.20.0 — Part 16: Pro 3D & 2.5D Signature Motion Engines
 * (`src/agency/signatureEngines.ts`)
 *
 * Pure Node.js ESM built-ins, ZERO external npm dependencies, browser-safe, 60fps mobile-ready.
 * Real Pro Browser Engines:
 *  - Real `StPageFlip` (`page-flip@2.0.7`, `new St.PageFlip(...)`) in 100vh Full-Book Mode
 *    with `data-density="hard"` covers, `clickEventForward: true`, live Order Slip & WhatsApp CTA
 *  - Real Google `<model-viewer>` (`@google/model-viewer@4.4.0`) 3D `.glb` viewer + Spline 3D embeds
 *  - Apple-style scroll-scrubbed `<video>`/`<canvas>` hero powered by Lenis Smooth Scroll (`lenis@1.3.30`) + GSAP ScrollTrigger
 *  - Zero invented `₹` prices (renders ONLY exact prices supplied in `brief.services`)
 *  - Zero broken internal `#anchor` links (dock links verified strictly against existing DOM `id=`s)
 *  - Bulletproof `corpos-signature-mount` replacement (handles any attributes/inner fallback content)
 */

import type { DesignDnaStyle } from './designDnaCatalog.ts';
import type { NicheStyleVariant } from './nicheCraftPlaybooks.ts';
import type { AutoMediaPack } from './autoMediaEngine.ts';

export type SignatureEngineId =
  | 'PAGE_FLIP_3D_BOOK'
  | 'DIAGONAL_SPLIT_SCISSORS'
  | 'STICKY_CURTAIN_ISOMETRIC_25D'
  | 'HORIZONTAL_CINEMA_REEL'
  | 'SPLIT_PARTS_MAGNETIC_ASSEMBLY'
  | 'PORTAL_IRIS_ORBIT_STAGE';

export interface SignatureEngineSpec {
  id: SignatureEngineId;
  label: string;
  category: string;
  idealNiches: readonly string[];
  description: string;
  mobile60fps: boolean;
}

export interface SignatureEngineBrief {
  company: string;
  niche: string;
  city?: string | null;
  owner?: string | null;
  whatsapp?: string | null;
  services?: string[];
  fullBookMode?: boolean;
  model3dUrl?: string | null;
  splineUrl?: string | null;
  videoHeroUrl?: string | null;
  variant?: NicheStyleVariant | null;
  mediaPack?: Partial<AutoMediaPack> | null;
}

export interface SignatureEngineBundle {
  engineId: SignatureEngineId;
  label: string;
  fullBookMode: boolean;
  headScripts: string;
  css: string;
  html: string;
  script: string;
  microDelightsCss: string;
  microDelightsScript: string;
  standaloneFullBookHtml?: string;
}

export const ST_PAGE_FLIP_CDN =
  'https://cdn.jsdelivr.net/npm/page-flip@2.0.7/dist/js/page-flip.browser.js';
export const MODEL_VIEWER_CDN =
  'https://cdn.jsdelivr.net/npm/@google/model-viewer@4.4.0/dist/model-viewer.min.js';
export const LENIS_CDN =
  'https://unpkg.com/lenis@1.3.30/dist/lenis.min.js';

export const SIGNATURE_ENGINES: readonly SignatureEngineSpec[] = Object.freeze([
  {
    id: 'PAGE_FLIP_3D_BOOK',
    label: 'Real StPageFlip 3D Paper-Curl Full-Book & Live Order Slip',
    category: 'Real Paper-Curl Physics Flipbook (StPageFlip)',
    idealNiches: ['Hotels', 'Restaurants', 'Cafes', 'Salons', 'Boutiques'],
    description:
      'True StPageFlip (page-flip@2.0.7) 100vh standalone book with embossed hard covers, curved paper-curl inner spreads, clickEventForward live Order Slip, WhatsApp confirmation, and CSS 3D offline fallback.',
    mobile60fps: true,
  },
  {
    id: 'DIAGONAL_SPLIT_SCISSORS',
    label: '45° Diagonal Scissors Reveal & Split Lens',
    category: 'Scroll-Scrubbed Diagonal Geometry',
    idealNiches: ['Salons', 'Gyms', 'Luxury Fashion', 'Architecture', 'Interior Design'],
    description:
      'Full-viewport 45° diagonal clip-path blades parting smoothly on scroll to unveil an interactive touch + mouse Before/After Draggable Split Lens showcase.',
    mobile60fps: true,
  },
  {
    id: 'STICKY_CURTAIN_ISOMETRIC_25D',
    label: 'Sticky Curtain Deck & 2.5D Isometric Explorer',
    category: '2.5D Isometric Vector & Stacked Chapters',
    idealNiches: ['Real Estate Builders', 'Dental/Medical Clinics', 'Architecture'],
    description:
      'True position: sticky stacked curtain deck panels paired with a genuine 2.5D isometric polygon SVG explorer with clickable elevating floors/layers and live specs panel.',
    mobile60fps: true,
  },
  {
    id: 'HORIZONTAL_CINEMA_REEL',
    label: 'Pinned Horizontal Cinema Reel & 3D Tilt Cards',
    category: 'Editorial Horizontal Scrub & Tilt Glare',
    idealNiches: ['Hospitality Galleries', 'Portfolios', 'Coaching', 'Multi-Service Brands'],
    description:
      'Vertical-to-horizontal pinned cinema track (GSAP ScrollTrigger scrub on desktop + native scroll-snap touch rail on mobile) with 3D perspective tilt-glare cards and live chapter progress.',
    mobile60fps: true,
  },
  {
    id: 'SPLIT_PARTS_MAGNETIC_ASSEMBLY',
    label: '4-Fragment Magnetic Assembly & CAD Morph',
    category: 'Precision Industrial & Tech Assembly',
    idealNiches: ['MIDC Factories', 'Engineering', 'Automotive', 'Electronics', 'Tech'],
    description:
      '4 off-axis SVG technical fragments magnetically assembling into a unified centerpiece on scroll, featuring a real-time Blueprint CAD Wireframe ↔ Solid Metal shader toggle.',
    mobile60fps: true,
  },
  {
    id: 'PORTAL_IRIS_ORBIT_STAGE',
    label: 'Portal Iris Reveal & Three.js Orbit Stage',
    category: 'Spatial WebGL Portal & Kinetic Display',
    idealNiches: ['Resorts', 'Luxury Clinics', 'Jewellery', 'Flagship Coaching'],
    description:
      'Scroll-scrubbed circular clip-path iris portal expanding into a layered Three.js r128 floating wireframe + particle aura stage behind kinetic display typography and floating glass dock.',
    mobile60fps: true,
  },
]);

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSafeMediaUrl(url: string | null | undefined): string | null {
  const raw = String(url || '').trim();
  if (!raw) return null;
  if (/^(?:https:\/\/[^\s"'<>]+|\/[^\s"'<>]+|\.\/[^\s"'<>]+)$/i.test(raw)) {
    return raw;
  }
  return null;
}

function sanitizeSafeImageUri(uri: string | null | undefined): string | null {
  const raw = String(uri || '').trim();
  if (!raw) return null;
  if (/^data:image\/(?:jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(raw)) {
    return raw;
  }
  return sanitizeSafeMediaUrl(raw);
}

function sanitizeSafeSplineUrl(url: string | null | undefined): string | null {
  const raw = String(url || '').trim();
  if (!raw) return null;
  if (/^https:\/\/(?:my|prod)\.spline\.design\/[^\s"'<>]+$/i.test(raw)) {
    return raw;
  }
  return null;
}

function buildInlineMonogramCrestSvg(
  company: string,
  accentHex: string = '#D4A853',
): string {
  const words = String(company || 'CS')
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const initials =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`.toUpperCase()
      : String(words[0] || 'CS')
          .slice(0, 2)
          .toUpperCase();
  const safeAccent = /^#[0-9a-f]{3,8}$/i.test(accentHex) ? accentHex : '#D4A853';
  return `<svg class="sig-royal-crest" viewBox="0 0 96 96" width="68" height="68" role="img" aria-label="${escapeHtml(company)} Royal Monogram Crest">
    <defs>
      <linearGradient id="sigGoldFoil" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F7E2A6" />
        <stop offset="50%" stop-color="${safeAccent}" />
        <stop offset="100%" stop-color="#9A7228" />
      </linearGradient>
    </defs>
    <polygon points="48,6 88,48 48,90 8,48" fill="rgba(212,168,83,0.08)" stroke="url(#sigGoldFoil)" stroke-width="1.8" />
    <polygon points="48,14 80,48 48,82 16,48" fill="none" stroke="url(#sigGoldFoil)" stroke-width="0.9" stroke-dasharray="3 2" />
    <circle cx="48" cy="48" r="22" fill="rgba(16,8,5,0.68)" stroke="url(#sigGoldFoil)" stroke-width="1.4" />
    <circle cx="48" cy="11" r="2.2" fill="url(#sigGoldFoil)" />
    <circle cx="48" cy="85" r="2.2" fill="url(#sigGoldFoil)" />
    <circle cx="11" cy="48" r="2.2" fill="url(#sigGoldFoil)" />
    <circle cx="85" cy="48" r="2.2" fill="url(#sigGoldFoil)" />
    <text x="48" y="54" text-anchor="middle" fill="#F5D996" font-family="Georgia,serif" font-size="18" font-weight="700" letter-spacing="2">${escapeHtml(initials)}</text>
  </svg>`;
}

/**
 * Deduplicates identical external `<script src="...">` tags across an entire HTML document
 * so libraries like `page-flip.browser.js`, `gsap`, `three.js`, or `lenis` are never loaded twice.
 */
export function deduplicateExternalScripts(html: string): string {
  const seen = new Set<string>();
  return String(html || '').replace(
    /<script\b([^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*)>\s*<\/script>/gi,
    (fullMatch, _attrs, src) => {
      const normalized = String(src || '').trim().toLowerCase();
      if (!normalized) return fullMatch;
      if (seen.has(normalized)) {
        return '';
      }
      seen.add(normalized);
      return fullMatch;
    },
  );
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  const str = String(seed || '').toLowerCase().trim();
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface NormalizedSignatureService {
  title: string;
  price: string; // exact supplied INR string or '' (NEVER invented!)
  numericPrice: number | null;
  desc: string;
}

function normalizeServiceLabel(raw: string): {
  title: string;
  price: string;
  numericPrice: number | null;
} {
  const clean = String(raw || '').trim();
  const priceMatch = clean.match(
    /(?:₹|Rs\.?\s*)([0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?(?:\s*[-–]\s*(?:₹|Rs\.?\s*)?[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?)?(?:\s*\/\s*[A-Za-z]+)?)/i,
  );
  if (priceMatch) {
    const rawNum = priceMatch[1].replace(/,/g, '').match(/^([0-9]+(?:\.[0-9]+)?)/);
    const hasMultiplier = /[LCrK]/i.test(priceMatch[1]);
    const numericPrice =
      rawNum && !hasMultiplier ? Math.round(Number(rawNum[1])) : null;
    const title = clean
      .replace(/\([^)]*(?:₹|Rs\.?)[^)]*\)/gi, '')
      .replace(
        /(?:₹|Rs\.?\s*)[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?(?:\s*[-–]\s*(?:₹|Rs\.?\s*)?[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?)?(?:\s*\/\s*[A-Za-z]+)?/gi,
        '',
      )
      .replace(/[-–:|]+$/g, '')
      .trim();
    return {
      title: title || clean,
      price: `₹${priceMatch[1].replace(/^₹/, '').trim()}`,
      numericPrice: Number.isFinite(numericPrice) ? numericPrice : null,
    };
  }
  return { title: clean, price: '', numericPrice: null };
}

/**
 * Normalizes client services WITHOUT EVER inventing placeholder `₹` prices.
 * If a service has no supplied price (e.g. "Table Booking"), `price` stays `""`.
 */
function buildNormalizedServices(
  brief: SignatureEngineBrief,
): NormalizedSignatureService[] {
  const rawList =
    Array.isArray(brief.services) && brief.services.length > 0
      ? brief.services.slice(0, 8)
      : [
          'Signature Flagship Experience',
          'Precision Specialist Consultation',
          'Bespoke Tailored Package',
          'Priority Express Service',
        ];

  while (rawList.length < 4) {
    rawList.push(`Signature Offering ${rawList.length + 1}`);
  }

  return rawList.map((item, idx) => {
    const parsed = normalizeServiceLabel(item);
    return {
      title: parsed.title || `Signature Offering ${idx + 1}`,
      price: parsed.price, // strictly '' when not supplied — ZERO hallucinated prices!
      numericPrice: parsed.numericPrice,
      desc: `Crafted for ${brief.city ? brief.city : 'local clients'} with verified quality benchmarks.`,
    };
  });
}

function resolveWhatsappHref(brief: SignatureEngineBrief, label: string): string {
  const digits = String(brief.whatsapp || '').replace(/\D+/g, '');
  if (digits.length >= 10) {
    const normalized = digits.length === 10 ? `91${digits}` : digits;
    const msg = encodeURIComponent(
      `Hello ${brief.company}, I would like to enquire about ${label}.`,
    );
    return `https://wa.me/${normalized}?text=${msg}`;
  }
  return '#corpos-signature-stage';
}

function isFullBookDefaultNiche(niche: string): boolean {
  return /hotel|restaurant|cafe|bakery|food|dining|kitchen|thali|salon|spa|beauty|boutique|fashion/i.test(
    String(niche || ''),
  );
}

function getNicheShortlist(niche: string): SignatureEngineId[] {
  const n = String(niche || '').toLowerCase();
  if (/hotel|restaurant|cafe|bakery|food|dining|kitchen|thali|sweet|cater/i.test(n)) {
    return ['PAGE_FLIP_3D_BOOK', 'HORIZONTAL_CINEMA_REEL', 'PORTAL_IRIS_ORBIT_STAGE'];
  }
  if (/salon|spa|beauty|gym|fitness|yoga|fashion|boutique|interior|decor/i.test(n)) {
    return ['DIAGONAL_SPLIT_SCISSORS', 'PAGE_FLIP_3D_BOOK', 'HORIZONTAL_CINEMA_REEL'];
  }
  if (/real estate|builder|property|architect|construction|tower|villa|housing/i.test(n)) {
    return ['STICKY_CURTAIN_ISOMETRIC_25D', 'DIAGONAL_SPLIT_SCISSORS', 'PORTAL_IRIS_ORBIT_STAGE'];
  }
  if (/dental|clinic|doctor|hospital|medical|diagnostic|skin|derma|eye|physio|ayurveda/i.test(n)) {
    return ['STICKY_CURTAIN_ISOMETRIC_25D', 'PORTAL_IRIS_ORBIT_STAGE', 'HORIZONTAL_CINEMA_REEL'];
  }
  if (/midc|factory|cnc|manufactur|engineering|automotive|electronics|hardware|industrial|machin|tech|saas|software|agency/i.test(n)) {
    return ['SPLIT_PARTS_MAGNETIC_ASSEMBLY', 'HORIZONTAL_CINEMA_REEL', 'PORTAL_IRIS_ORBIT_STAGE'];
  }
  if (/resort|jewel|luxury|coaching|academy|institute|tuition|school|college|portfolio/i.test(n)) {
    return ['PORTAL_IRIS_ORBIT_STAGE', 'HORIZONTAL_CINEMA_REEL', 'PAGE_FLIP_3D_BOOK'];
  }
  return [
    'HORIZONTAL_CINEMA_REEL',
    'STICKY_CURTAIN_ISOMETRIC_25D',
    'PORTAL_IRIS_ORBIT_STAGE',
    'DIAGONAL_SPLIT_SCISSORS',
  ];
}

export function selectSignatureEngineForBrief(
  brief: { company: string; niche: string; services?: string[] },
  explicitEffect?: string | null,
): SignatureEngineSpec {
  const normalizedExplicit = String(explicitEffect || '').trim().toUpperCase();
  if (normalizedExplicit) {
    const exact = SIGNATURE_ENGINES.find((e) => e.id === normalizedExplicit);
    if (exact) return exact;
  }

  const shortlist = getNicheShortlist(brief.niche);
  const hash = deterministicHash(`${brief.company}::${brief.niche}`);
  const pickedId = shortlist[hash % shortlist.length];
  return (
    SIGNATURE_ENGINES.find((e) => e.id === pickedId) || SIGNATURE_ENGINES[0]
  );
}

function isLightHexBg(hex?: string): boolean {
  const m = String(hex || '').trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return false;
  const r = parseInt(m[1].slice(0, 2), 16);
  const g = parseInt(m[1].slice(2, 4), 16);
  const b = parseInt(m[1].slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 >= 0.72;
}

function resolvePaletteVars(
  designDna?: Partial<DesignDnaStyle> | Record<string, any> | null,
  variant?: NicheStyleVariant | null,
) {
  const vp = variant?.palette;
  const p = (designDna && (designDna as any).palette) || {};
  const bg = vp?.bg || p.bg || '#0B1020';
  const isLight = vp
    ? vp.themeMode === 'light'
    : (designDna as any)?.themeMode === 'light' || isLightHexBg(bg);
  const rawMuted = String(vp?.muted || p.muted || '').trim();
  const lowerMuted = rawMuted.toLowerCase();
  const muted =
    lowerMuted === '#57534e' ||
    (isLight &&
      (!rawMuted ||
        lowerMuted === '#94a3b8' ||
        lowerMuted === '#64748b' ||
        lowerMuted === '#78716c' ||
        lowerMuted === '#475569'))
      ? '#3F3A36'
      : rawMuted || (isLight ? '#3F3A36' : '#CBD5E1');
  const accent = vp?.accent || p.accent || '#D4A853';
  return {
    bg,
    surface: vp?.surface || p.surface || '#131A2E',
    accent,
    text: vp?.text || p.ink || p.text || '#F8FAFC',
    muted,
    coverBg: vp?.coverBg || '#2D140E',
    coverAccent: vp?.coverAccent || '#D4A853',
    glow: p.accentGlow || 'rgba(212, 168, 83, 0.28)',
    isLight,
    displayFont: variant?.headingFont || (designDna as any)?.displayFont || 'Fraunces',
    bodyFont: variant?.bodyFont || (designDna as any)?.bodyFont || 'Plus Jakarta Sans',
    dnaId: variant?.skinId || (designDna as any)?.id || 'STUDIO_PRO',
  };
}

interface ResolvedMediaAssets {
  coverImageUri: string | null;
  featureImageUri: string | null;
  ambianceImageUri: string | null;
  backgroundVideoUrl: string | null;
  videoAttribution: string | null;
}

function resolveMediaAssets(
  brief: SignatureEngineBrief,
  mediaPack?: Partial<AutoMediaPack> | null,
): ResolvedMediaAssets {
  const pack = mediaPack || brief.mediaPack || null;
  return {
    coverImageUri: sanitizeSafeImageUri(pack?.coverImageUri),
    featureImageUri: sanitizeSafeImageUri(pack?.featureImageUri),
    ambianceImageUri: sanitizeSafeImageUri(pack?.ambianceImageUri),
    backgroundVideoUrl: sanitizeSafeMediaUrl(pack?.backgroundVideoUrl),
    videoAttribution: pack?.videoAttribution ? String(pack.videoAttribution) : null,
  };
}

/**
 * Builds optional Real Interactive 3D `<model-viewer>` (.glb) and/or Spline 3D iframe block.
 */
export function buildModel3DStageSnippet(options: {
  model3dUrl?: string | null;
  splineUrl?: string | null;
  company: string;
  niche: string;
}): { headScripts: string; css: string; html: string } {
  const safeGlb = sanitizeSafeMediaUrl(options.model3dUrl);
  const safeSpline = sanitizeSafeSplineUrl(options.splineUrl);
  if (!safeGlb && !safeSpline) {
    return { headScripts: '', css: '', html: '' };
  }

  const headScripts = safeGlb
    ? `<script type="module" src="${MODEL_VIEWER_CDN}"></script>`
    : '';
  const css = `
    .sig-3d-media-stage {
      max-width: 1120px;
      margin: 28px auto 0;
      display: grid;
      gap: 20px;
    }
    .sig-3d-viewer-card {
      border-radius: 24px;
      overflow: hidden;
      background: var(--corpos-surface, #131A2E);
      border: 1px solid rgba(148, 163, 184, 0.26);
      box-shadow: 0 24px 60px rgba(2, 6, 23, 0.36);
    }
    .sig-3d-viewer-card model-viewer {
      width: 100%;
      height: min(520px, 68vh);
      display: block;
      background: radial-gradient(circle at 50% 35%, rgba(56, 189, 248, 0.16), transparent 70%);
    }
    .sig-spline-frame {
      width: 100%;
      height: min(520px, 68vh);
      border: 0;
      display: block;
    }
  `;

  const blocks: string[] = [];
  if (safeGlb) {
    blocks.push(`
      <div class="sig-3d-viewer-card" data-real-3d-viewer="model-viewer">
        <model-viewer
          src="${escapeHtml(safeGlb)}"
          alt="${escapeHtml(options.company)} Interactive 3D ${escapeHtml(options.niche)} Model"
          camera-controls
          auto-rotate
          ar
          shadow-intensity="1"
          exposure="1.05"
          loading="eager"
        ></model-viewer>
      </div>
    `);
  }
  if (safeSpline) {
    blocks.push(`
      <div class="sig-3d-viewer-card" data-real-3d-viewer="spline">
        <iframe
          class="sig-spline-frame"
          src="${escapeHtml(safeSpline)}"
          title="${escapeHtml(options.company)} Interactive 3D Spline Scene"
          loading="lazy"
          allow="autoplay; fullscreen"
        ></iframe>
      </div>
    `);
  }

  return {
    headScripts,
    css,
    html: `<div class="sig-3d-media-stage">${blocks.join('\n')}</div>`,
  };
}

/**
 * Builds Apple-Style Scroll-Scrubbed `<video>` / `<canvas>` stage powered by Lenis Smooth Scroll
 * (`lenis@1.3.30`) + GSAP ScrollTrigger.
 */
export function buildScrollVideoHeroSnippet(options: {
  videoHeroUrl?: string | null;
  company: string;
}): { headScripts: string; css: string; html: string; script: string } {
  const safeVideo = sanitizeSafeMediaUrl(options.videoHeroUrl);
  if (!safeVideo) {
    return { headScripts: '', css: '', html: '', script: '' };
  }

  const headScripts = `<script src="${LENIS_CDN}" defer></script>`;
  const css = `
    .sig-scroll-video-stage {
      position: relative;
      max-width: 1120px;
      margin: 28px auto 0;
      border-radius: 24px;
      overflow: hidden;
      border: 1px solid rgba(148, 163, 184, 0.26);
      background: #020617;
      min-height: 360px;
    }
    .sig-scroll-video-stage video,
    .sig-scroll-video-stage canvas {
      width: 100%;
      height: min(520px, 66vh);
      object-fit: cover;
      display: block;
    }
    .sig-scroll-video-badge {
      position: absolute;
      left: 18px;
      bottom: 18px;
      padding: 8px 14px;
      border-radius: 999px;
      background: rgba(2, 6, 23, 0.72);
      backdrop-filter: blur(12px);
      color: #F8FAFC;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
    }
  `;

  const html = `
    <div class="sig-scroll-video-stage" id="sig-scroll-video-stage" data-scroll-video-hero="lenis">
      <video id="sig-scroll-video" src="${escapeHtml(safeVideo)}" playsinline muted preload="auto"></video>
      <canvas id="sig-scroll-canvas" aria-hidden="true" style="display:none;"></canvas>
      <span class="sig-scroll-video-badge">${escapeHtml(options.company)} · SCROLL-SCRUBBED REEL</span>
    </div>
  `;

  const script = `
    (function initLenisScrollVideo() {
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduceMotion && typeof window.Lenis === 'function') {
        try {
          var lenis = new window.Lenis({ duration: 1.15, smoothWheel: true });
          function rafLenis(time) {
            lenis.raf(time);
            window.requestAnimationFrame(rafLenis);
          }
          window.requestAnimationFrame(rafLenis);
        } catch (_lenisErr) {}
      }
      var stage = document.getElementById('sig-scroll-video-stage');
      var video = document.getElementById('sig-scroll-video');
      if (!stage || !video || reduceMotion) return;

      function scrubVideoToScroll() {
        if (!video.duration || !isFinite(video.duration)) return;
        var rect = stage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        try {
          video.currentTime = progress * video.duration;
        } catch (_seekErr) {}
      }

      if (window.gsap && window.ScrollTrigger) {
        try {
          window.gsap.registerPlugin(window.ScrollTrigger);
          window.ScrollTrigger.create({
            trigger: stage,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
            onUpdate: function (self) {
              if (video.duration && isFinite(video.duration)) {
                video.currentTime = self.progress * video.duration;
              }
            }
          });
        } catch (_stErr) {
          window.addEventListener('scroll', scrubVideoToScroll, { passive: true });
        }
      } else {
        window.addEventListener('scroll', scrubVideoToScroll, { passive: true });
      }
    })();
  `;

  return { headScripts, css, html, script };
}

function buildUniversalMicroDelights(
  brief: SignatureEngineBrief,
  palette: ReturnType<typeof resolvePaletteVars>,
  fullBookMode: boolean,
): { microDelightsCss: string; microDelightsScript: string } {
  const waHref = resolveWhatsappHref(brief, `${brief.company} consultation`);
  const hasRealWhatsapp = waHref.startsWith('https://wa.me/');

  const microDelightsCss = `
    /* Universal Awwwards Micro-Delights */
    :root {
      --corpos-bg: ${palette.bg};
      --corpos-surface: ${palette.surface};
      --corpos-accent: ${palette.accent};
      --corpos-text: ${palette.text};
      --corpos-muted: ${palette.muted};
      --corpos-glow: ${palette.glow};
    }
    .sig-scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 3px;
      z-index: 9998;
      background: rgba(148, 163, 184, 0.16);
      pointer-events: none;
    }
    .sig-scroll-progress__bar {
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, var(--corpos-accent), #38BDF8, var(--corpos-accent));
      transform-origin: left center;
      transform: scaleX(0);
      will-change: transform;
    }
    .sig-ambient-canvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      opacity: 0.34;
    }
    .sig-glass-dock {
      position: fixed;
      left: 50%;
      bottom: 16px;
      transform: translateX(-50%);
      z-index: 9990;
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 12px;
      border-radius: 999px;
      background: ${palette.isLight ? 'rgba(255,255,255,0.84)' : 'rgba(15,23,42,0.80)'};
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      border: 1px solid ${palette.isLight ? 'rgba(15,23,42,0.12)' : 'rgba(248,250,252,0.14)'};
      box-shadow: 0 18px 42px rgba(2, 6, 23, 0.28);
      max-width: calc(100vw - 24px);
    }
    .sig-glass-dock a {
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.02em;
      color: var(--corpos-text);
      padding: 7px 12px;
      border-radius: 999px;
      transition: transform 0.2s ease, background 0.2s ease;
      white-space: nowrap;
    }
    .sig-glass-dock a:hover {
      background: rgba(148, 163, 184, 0.16);
      transform: translateY(-1px);
    }
    .sig-glass-dock a.sig-dock-cta {
      background: var(--corpos-accent);
      color: #FFFFFF;
    }
    [data-sig-tilt] {
      transform-style: preserve-3d;
      will-change: transform;
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
      overflow: hidden;
    }
    [data-sig-tilt]::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,0.22), transparent 58%);
      opacity: 0;
      transition: opacity 0.25s ease;
      pointer-events: none;
    }
    [data-sig-tilt]:hover::after { opacity: 1; }
    .sig-kinetic-heading {
      will-change: transform;
      transition: transform 0.18s ease-out;
    }
    @media (max-width: 768px) {
      .sig-glass-dock { bottom: 10px; padding: 6px 8px; gap: 4px; }
      .sig-glass-dock a { font-size: 11px; padding: 6px 9px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-scroll-progress__bar, [data-sig-tilt], .sig-kinetic-heading {
        transition: none !important;
        transform: none !important;
      }
      .sig-ambient-canvas { display: none !important; }
    }
  `;

  // Dynamically wires floating dock anchors ONLY to existing DOM element IDs (ZERO broken anchors!)
  const microDelightsScript = `
    (function initSignatureMicroDelights() {
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var lowMem = typeof navigator !== 'undefined' && navigator.deviceMemory && navigator.deviceMemory <= 2;

      if (!document.querySelector('.sig-scroll-progress')) {
        var prog = document.createElement('div');
        prog.className = 'sig-scroll-progress';
        prog.setAttribute('aria-hidden', 'true');
        prog.innerHTML = '<div class="sig-scroll-progress__bar"></div>';
        document.body.appendChild(prog);
      }

      if (!${fullBookMode ? 'true' : 'false'} && !document.querySelector('.sig-glass-dock')) {
        var links = [];
        if (document.getElementById('corpos-signature-stage')) {
          links.push('<a href="#corpos-signature-stage">Showcase</a>');
        }
        if (document.getElementById('services')) {
          links.push('<a href="#services">Services</a>');
        }
        if (document.getElementById('contact')) {
          links.push('<a href="#contact">Enquire</a>');
        }
        if (${hasRealWhatsapp ? 'true' : 'false'}) {
          links.push('<a class="sig-dock-cta" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>');
        } else if (document.getElementById('contact')) {
          links.push('<a class="sig-dock-cta" href="#contact">Book Now</a>');
        } else if (document.getElementById('corpos-signature-stage')) {
          links.push('<a class="sig-dock-cta" href="#corpos-signature-stage">Explore</a>');
        }
        if (links.length > 0) {
          var dock = document.createElement('nav');
          dock.className = 'sig-glass-dock';
          dock.setAttribute('aria-label', 'Quick showcase navigation');
          dock.innerHTML = links.join('');
          document.body.appendChild(dock);
        }
      }

      var bar = document.querySelector('.sig-scroll-progress__bar');
      var kineticNodes = document.querySelectorAll('h1, .sig-kinetic-heading');
      var lastY = window.scrollY || 0;
      var skewTimer = null;

      function onScrollDelights() {
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var pct = Math.min(1, Math.max(0, (window.scrollY || 0) / maxScroll));
        if (bar) bar.style.transform = 'scaleX(' + pct.toFixed(4) + ')';
        if (!reduceMotion && !lowMem) {
          var dy = (window.scrollY || 0) - lastY;
          lastY = window.scrollY || 0;
          var skew = Math.max(-4, Math.min(4, dy * 0.08));
          for (var i = 0; i < kineticNodes.length; i++) {
            kineticNodes[i].style.transform = 'skewY(' + skew.toFixed(2) + 'deg)';
          }
          clearTimeout(skewTimer);
          skewTimer = setTimeout(function () {
            for (var j = 0; j < kineticNodes.length; j++) {
              kineticNodes[j].style.transform = 'skewY(0deg)';
            }
          }, 140);
        }
      }
      window.addEventListener('scroll', onScrollDelights, { passive: true });
      onScrollDelights();

      if (!reduceMotion) {
        var tiltCards = document.querySelectorAll('[data-sig-tilt]');
        tiltCards.forEach(function (card) {
          card.addEventListener('pointermove', function (ev) {
            var rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var px = (ev.clientX - rect.left) / rect.width;
            var py = (ev.clientY - rect.top) / rect.height;
            var rx = (0.5 - py) * 10;
            var ry = (px - 0.5) * 10;
            card.style.setProperty('--glare-x', Math.round(px * 100) + '%');
            card.style.setProperty('--glare-y', Math.round(py * 100) + '%');
            card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateZ(6px)';
          });
          card.addEventListener('pointerleave', function () {
            card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
          });
        });
      }

      if (!reduceMotion && !lowMem && !document.querySelector('.sig-ambient-canvas')) {
        var canvas = document.createElement('canvas');
        canvas.className = 'sig-ambient-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(canvas, document.body.firstChild);
        if (typeof window.THREE !== 'undefined') {
          try {
            var renderer = new window.THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
            renderer.setSize(window.innerWidth, window.innerHeight);
            var scene = new window.THREE.Scene();
            var camera = new window.THREE.PerspectiveCamera(55, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 100);
            camera.position.z = 5;
            var count = 56;
            var positions = new Float32Array(count * 3);
            for (var p = 0; p < count; p++) {
              positions[p * 3] = (Math.random() - 0.5) * 10;
              positions[p * 3 + 1] = (Math.random() - 0.5) * 7;
              positions[p * 3 + 2] = (Math.random() - 0.5) * 4;
            }
            var geo = new window.THREE.BufferGeometry();
            geo.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
            var mat = new window.THREE.PointsMaterial({ color: '${palette.accent}', size: 0.06, transparent: true, opacity: 0.65 });
            var points = new window.THREE.Points(geo, mat);
            scene.add(points);
            window.addEventListener('resize', function () {
              camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
              camera.updateProjectionMatrix();
              renderer.setSize(window.innerWidth, window.innerHeight);
            });
            var animateAmbient = function () {
              points.rotation.y += 0.0014;
              points.rotation.x += 0.0007;
              renderer.render(scene, camera);
              window.requestAnimationFrame(animateAmbient);
            };
            animateAmbient();
          } catch (_webglErr) {
            canvas.style.display = 'none';
          }
        }
      }
    })();
  `;

  return { microDelightsCss, microDelightsScript };
}

function buildPageFlip3DBook(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  fullBookMode: boolean,
  media: ResolvedMediaAssets,
): {
  headScripts: string;
  css: string;
  html: string;
  script: string;
  standaloneFullBookHtml?: string;
} {
  const waDigits = String(brief.whatsapp || '').replace(/\D+/g, '');
  const normalizedWa = waDigits.length === 10 ? `91${waDigits}` : waDigits;
  const hasRealWa = normalizedWa.length >= 10;
  const waHref = resolveWhatsappHref(brief, `${brief.company} Live Order Slip`);
  const headScripts = `<script src="${ST_PAGE_FLIP_CDN}" defer></script>`;

  const half = Math.ceil(services.length / 2);
  const spreadOneItems = services.slice(0, Math.max(2, half));
  const spreadTwoItems = services.slice(Math.max(2, half));
  const crestSvg = buildInlineMonogramCrestSvg(brief.company, palette.coverAccent);

  const renderBookItemRow = (item: NormalizedSignatureService, idx: number) => `
    <div class="sig-menu-row">
      <div style="min-width:0;">
        <div class="sig-item-title">${escapeHtml(item.title)}</div>
        <div class="sig-item-meta">${item.price ? escapeHtml(item.price) : 'Curated · On Request'}</div>
      </div>
      <button
        type="button"
        class="sig-add-item-btn"
        data-add-idx="${idx}"
        data-add-title="${escapeHtml(item.title)}"
        data-add-price="${item.numericPrice !== null ? String(item.numericPrice) : '0'}"
        data-add-price-label="${escapeHtml(item.price || 'On Request')}"
      >+ Add</button>
    </div>
  `;

  const bgVideoHtml = media.backgroundVideoUrl
    ? `<video class="sig-stage-bg-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="${escapeHtml(media.backgroundVideoUrl)}" type="video/mp4" /></video>`
    : '';

  const coverMedallionHtml = media.coverImageUri
    ? `<div class="sig-cover-medallion"><img src="${escapeHtml(media.coverImageUri)}" alt="${escapeHtml(brief.company)} signature visual" loading="eager" /></div>`
    : '';

  const ambiancePhotoHtml = media.ambianceImageUri
    ? `<figure class="sig-parchment-photo"><img src="${escapeHtml(media.ambianceImageUri)}" alt="${escapeHtml(brief.company)} ambiance" loading="lazy" /></figure>`
    : '';

  const featurePhotoHtml = media.featureImageUri
    ? `<figure class="sig-parchment-photo sig-parchment-photo--compact"><img src="${escapeHtml(media.featureImageUri)}" alt="${escapeHtml(brief.company)} featured craft" loading="lazy" /></figure>`
    : '';

  const css = `
    .sig-fullbook-stage {
      position: relative;
      z-index: 2;
      min-height: ${fullBookMode ? '100vh' : '86vh'};
      padding: ${fullBookMode ? '24px 16px 76px' : '56px 20px'};
      background:
        radial-gradient(ellipse at 50% 40%, #2b1810 0%, #120a07 72%, #070403 100%);
      color: #FAF4E8;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }
    .sig-fullbook-stage::before {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 32%, rgba(212, 168, 83, 0.16), transparent 58%);
      pointer-events: none;
      z-index: 1;
    }
    .sig-stage-bg-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.22;
      filter: saturate(0.85) contrast(1.08);
      pointer-events: none;
      z-index: 0;
    }
    .sig-book-viewport {
      position: relative;
      z-index: 3;
      perspective: 1800px;
      width: 100%;
      max-width: 980px;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 14px 0 24px;
      touch-action: pan-y;
    }
    .sig-st-book {
      width: min(100%, 880px);
      min-height: 560px;
      transform-style: preserve-3d;
      position: relative;
      filter: drop-shadow(0 32px 64px rgba(0, 0, 0, 0.72));
    }
    .sig-st-page {
      background:
        linear-gradient(180deg, #FCF8EE 0%, #FAF4E8 52%, #F2E7D3 100%);
      color: #1C110A;
      border: 1px solid rgba(138, 102, 48, 0.28);
      padding: 26px 24px;
      box-sizing: border-box;
      backface-visibility: hidden;
      -webkit-backface-visibility: hidden;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      box-shadow: inset 18px 0 30px rgba(48, 28, 12, 0.13), inset -2px 0 0 rgba(212, 168, 83, 0.25);
      position: relative;
    }
    .sig-st-page[data-density="hard"] {
      background:
        radial-gradient(circle at 30% 20%, rgba(212, 168, 83, 0.14), transparent 55%),
        linear-gradient(145deg, ${palette.coverBg} 0%, #1a0b07 58%, #100604 100%);
      color: #F5D996;
      border: 2px solid ${palette.coverAccent};
      box-shadow:
        0 28px 68px rgba(0, 0, 0, 0.72),
        inset 22px 0 32px rgba(0, 0, 0, 0.65),
        inset 0 0 0 8px rgba(212, 168, 83, 0.12);
      padding: 22px;
    }
    .sig-hardcover-frame {
      flex: 1;
      border: 1.5px solid ${palette.coverAccent};
      outline: 1px solid rgba(212, 168, 83, 0.45);
      outline-offset: -7px;
      padding: 20px 18px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: center;
      text-align: center;
      position: relative;
      background: linear-gradient(180deg, rgba(255, 240, 200, 0.03), rgba(0, 0, 0, 0.22));
    }
    .sig-corner-bracket {
      position: absolute;
      width: 16px;
      height: 16px;
      border-color: ${palette.coverAccent};
      border-style: solid;
      pointer-events: none;
    }
    .sig-corner-bracket--tl { top: 4px; left: 4px; border-width: 2px 0 0 2px; }
    .sig-corner-bracket--tr { top: 4px; right: 4px; border-width: 2px 2px 0 0; }
    .sig-corner-bracket--bl { bottom: 4px; left: 4px; border-width: 0 0 2px 2px; }
    .sig-corner-bracket--br { bottom: 4px; right: 4px; border-width: 0 2px 2px 0; }
    .sig-royal-crest {
      display: block;
      margin: 0 auto 8px;
      filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.55));
    }
    .sig-cover-medallion {
      width: min(100%, 240px);
      height: 112px;
      margin: 8px auto 10px;
      border-radius: 12px;
      overflow: hidden;
      border: 1.5px solid ${palette.coverAccent};
      box-shadow: 0 12px 28px rgba(0, 0, 0, 0.52);
    }
    .sig-cover-medallion img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .sig-cover-title {
      font-size: clamp(24px, 3.4vw, 34px);
      line-height: 1.12;
      margin: 6px 0 8px;
      color: #F5D996;
      text-shadow: 0 2px 10px rgba(0, 0, 0, 0.65);
      letter-spacing: 0.03em;
    }
    .sig-cover-sub {
      color: #E2CFA8;
      font-size: 13px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin: 0 0 10px;
    }
    .sig-gold-cta {
      padding: 10px 20px;
      border-radius: 999px;
      border: 1.5px solid ${palette.coverAccent};
      background: linear-gradient(135deg, rgba(212, 168, 83, 0.24), rgba(146, 104, 34, 0.36));
      color: #FDF3D7;
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      cursor: pointer;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      position: relative;
      z-index: 5;
      transition: transform 0.2s ease, background 0.2s ease;
    }
    .sig-gold-cta:hover {
      background: ${palette.coverAccent};
      color: #1A0B07;
      transform: translateY(-1px);
    }
    .sig-parchment-photo {
      margin: 10px 0 12px;
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid rgba(138, 102, 48, 0.35);
      box-shadow: 0 10px 22px rgba(48, 28, 12, 0.14);
      height: 148px;
    }
    .sig-parchment-photo--compact { height: 104px; }
    .sig-parchment-photo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .sig-st-book.is-css-fallback {
      width: min(100%, 450px);
      height: 560px;
    }
    .sig-st-book.is-css-fallback .sig-st-page {
      position: absolute;
      inset: 0;
      transform-origin: left center;
      transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease;
      border-radius: 4px 18px 18px 4px;
    }
    .sig-st-book.is-css-fallback .sig-st-page.is-flipped {
      transform: rotateY(-180deg);
      pointer-events: none;
      opacity: 0;
    }
    .sig-page-num {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #8A5A19;
    }
    .sig-st-page[data-density="hard"] .sig-page-num {
      color: ${palette.coverAccent};
    }
    .sig-parchment-heading {
      font-size: 21px;
      margin: 6px 0 10px;
      color: #1C110A;
      border-bottom: 1px solid rgba(138, 102, 48, 0.25);
      padding-bottom: 8px;
    }
    .sig-parchment-copy {
      color: #3F3A36;
      font-size: 13.5px;
      line-height: 1.62;
      margin: 0 0 10px;
    }
    .sig-menu-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 9px 0;
      border-bottom: 1px dashed rgba(114, 82, 39, 0.28);
    }
    .sig-item-title { font-weight: 700; font-size: 14px; color: #1C110A; }
    .sig-item-meta { font-size: 12.5px; color: #7C4D12; font-weight: 800; margin-top: 2px; }
    .sig-add-item-btn {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1.5px solid #8A5A19;
      background: rgba(212, 168, 83, 0.14);
      color: #1C110A;
      font-size: 11.5px;
      font-weight: 800;
      cursor: pointer;
      white-space: nowrap;
      position: relative;
      z-index: 6;
    }
    .sig-add-item-btn:hover {
      background: #8A5A19;
      color: #FAF4E8;
    }
    .sig-order-slip-list {
      list-style: none;
      margin: 10px 0;
      padding: 0;
      display: grid;
      gap: 7px;
      max-height: 190px;
      overflow-y: auto;
    }
    .sig-order-slip-list li {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 12.5px;
      padding: 7px 10px;
      border-radius: 10px;
      background: rgba(138, 102, 48, 0.10);
      color: #1C110A;
    }
    .sig-qty-stepper {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .sig-qty-btn {
      width: 24px;
      height: 24px;
      border-radius: 999px;
      border: 1px solid #8A5A19;
      background: #FAF4E8;
      color: #1C110A;
      font-weight: 800;
      cursor: pointer;
      line-height: 1;
      padding: 0;
    }
    .sig-book-controls {
      position: relative;
      z-index: 4;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-top: 8px;
    }
    .sig-btn {
      padding: 9px 17px;
      border-radius: 999px;
      border: 1px solid rgba(212, 168, 83, 0.42);
      background: rgba(31, 18, 12, 0.85);
      color: #FAF4E8;
      font-weight: 700;
      font-size: 12.5px;
      cursor: pointer;
    }
    .sig-btn--primary {
      background: linear-gradient(135deg, ${palette.coverAccent}, #A67B2E);
      color: #1A0B07;
      border-color: transparent;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
    }
    @media (max-width: 768px) {
      .sig-st-book { min-height: 490px; }
      .sig-st-page { padding: 18px 15px; }
      .sig-cover-medallion { height: 92px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-st-book.is-css-fallback .sig-st-page { transition: none !important; }
      .sig-stage-bg-video { display: none !important; }
    }
  `;

  const html = `
    <div class="sig-fullbook-stage" data-full-book-mode="${fullBookMode ? 'true' : 'false'}">
      ${bgVideoHtml}
      <div class="sig-book-viewport" id="sig-book-viewport">
        <div class="sig-st-book" id="sig-st-pageflip-book" role="region" aria-label="${escapeHtml(brief.company)} Interactive 3D Hardcover Folio">
          <!-- Page 1 (Hard): Embossed Front Cover -->
          <div class="sig-st-page" data-density="hard" data-page-role="front-cover">
            <div class="sig-hardcover-frame">
              <span class="sig-corner-bracket sig-corner-bracket--tl" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--tr" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--bl" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--br" aria-hidden="true"></span>
              <div style="width:100%;">
                <span class="sig-page-num">ROYAL EMBOSSED FOLIO · EDITION I</span>
                ${crestSvg}
                ${coverMedallionHtml}
                <h1 class="sig-kinetic-heading sig-cover-title">${escapeHtml(brief.company)}</h1>
                <p class="sig-cover-sub">${escapeHtml(brief.niche)}${brief.city ? ` · ${escapeHtml(brief.city)}` : ''}</p>
              </div>
              <div style="width:100%;border-top:1px solid rgba(212,168,83,0.34);padding-top:12px;">
                <button type="button" class="sig-gold-cta" id="sig-book-open-folio">Open Folio →</button>
                <div style="margin-top:8px;font-size:11px;color:#D6C098;">Curated by ${escapeHtml(brief.owner || brief.company)}</div>
              </div>
            </div>
          </div>

          <!-- Page 2 (Soft): Heritage Story & Ambiance -->
          <div class="sig-st-page" data-density="soft" data-page-role="heritage-story">
            <div>
              <span class="sig-page-num">PAGE 02 · HERITAGE &amp; CRAFT</span>
              <h2 class="sig-parchment-heading">The ${escapeHtml(brief.company)} Story</h2>
              ${ambiancePhotoHtml}
              <p class="sig-parchment-copy">Rooted in ${escapeHtml(brief.city || 'our neighborhood')}, ${escapeHtml(brief.company)} brings five-star ${escapeHtml(brief.niche)} hospitality led by ${escapeHtml(brief.owner || 'our dedicated master team')}.</p>
              <p class="sig-parchment-copy">Every offering is prepared fresh to order with transparent pricing and warm personal care.</p>
            </div>
            <div style="border-top:1px solid rgba(138,102,48,0.25);padding-top:10px;display:flex;justify-content:space-between;font-size:11.5px;color:#3F3A36;">
              <span>Open Daily · Fresh Craft</span>
              <span>Turn page for curated selections →</span>
            </div>
          </div>

          <!-- Page 3 (Soft): Curated Offerings Spread 1 -->
          <div class="sig-st-page" data-density="soft" data-page-role="spread-1">
            <div>
              <span class="sig-page-num">PAGE 03 · SIGNATURE SPREAD I</span>
              <h2 class="sig-parchment-heading">Curated Selections</h2>
              ${featurePhotoHtml}
              ${spreadOneItems.map((item, i) => renderBookItemRow(item, i)).join('')}
            </div>
            <small style="color:#3F3A36;font-size:11.5px;">Tap + Add to build your Order Slip without turning the page</small>
          </div>

          <!-- Page 4 (Soft): Curated Offerings Spread 2 -->
          <div class="sig-st-page" data-density="soft" data-page-role="spread-2">
            <div>
              <span class="sig-page-num">PAGE 04 · SIGNATURE SPREAD II</span>
              <h2 class="sig-parchment-heading">House Specialties</h2>
              ${(spreadTwoItems.length > 0 ? spreadTwoItems : spreadOneItems)
                .map((item, i) => renderBookItemRow(item, spreadOneItems.length + i))
                .join('')}
            </div>
            <small style="color:#3F3A36;font-size:11.5px;">Turn to Page 05 to review quantities &amp; confirm your Live Slip →</small>
          </div>

          <!-- Page 5 (Soft): Live Order / Enquiry Slip -->
          <div class="sig-st-page" data-density="soft" data-page-role="order-slip">
            <div>
              <span class="sig-page-num">PAGE 05 · LIVE ORDER / ENQUIRY SLIP</span>
              <h2 class="sig-parchment-heading">Your Selections</h2>
              <ul class="sig-order-slip-list" id="sig-order-slip-list">
                <li style="color:#3F3A36;">Tap + Add on Pages 03–04 to build your slip.</li>
              </ul>
            </div>
            <div style="border-top:1px solid rgba(138,102,48,0.28);padding-top:12px;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;color:#1C110A;">
                <strong>Estimated Total</strong>
                <strong id="sig-order-slip-total" style="font-size:19px;color:#7C4D12;">₹0</strong>
              </div>
              <form id="sig-book-confirm-form" style="display:grid;gap:8px;">
                <input type="text" id="sig-order-guest-name" placeholder="Your Name / Table No." required style="padding:9px 12px;border-radius:10px;border:1px solid rgba(138,102,48,0.38);background:#FFFDF9;color:#1C110A;" />
                <button type="submit" class="sig-btn sig-btn--primary" id="sig-order-confirm-btn">${hasRealWa ? 'Confirm Order on WhatsApp →' : 'Confirm Order Slip →'}</button>
              </form>
              <p id="sig-order-status" style="margin:7px 0 0;font-size:12px;color:#7C4D12;font-weight:700;"></p>
            </div>
          </div>

          <!-- Page 6 (Hard): Embossed Royal Back Cover -->
          <div class="sig-st-page" data-density="hard" data-page-role="back-cover">
            <div class="sig-hardcover-frame">
              <span class="sig-corner-bracket sig-corner-bracket--tl" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--tr" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--bl" aria-hidden="true"></span>
              <span class="sig-corner-bracket sig-corner-bracket--br" aria-hidden="true"></span>
              <div>
                <span class="sig-page-num">BACK COVER · DIRECT CONCIERGE</span>
                ${crestSvg}
                <h2 class="sig-cover-title" style="font-size:24px;">Visit ${escapeHtml(brief.company)}</h2>
                <p style="color:#E2CFA8;font-size:13.5px;line-height:1.6;margin:8px 0 14px;">${escapeHtml(brief.city || 'India')} · Instant table &amp; order confirmation directly with ${escapeHtml(brief.owner || brief.company)}.</p>
              </div>
              <div style="display:grid;gap:10px;width:100%;">
                ${
                  hasRealWa
                    ? `<a class="sig-gold-cta" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">Message on WhatsApp →</a>`
                    : ''
                }
                <button type="button" class="sig-gold-cta" id="sig-book-back-cover-btn">↺ Flip Back to Cover</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="sig-book-controls">
        <button type="button" class="sig-btn" id="sig-book-prev">← Prev</button>
        <span id="sig-book-indicator" style="font-weight:700;font-size:12.5px;color:#F5D996;">Page 1 / 6</span>
        <button type="button" class="sig-btn" id="sig-book-next">Next →</button>
        <button type="button" class="sig-btn sig-btn--primary" id="sig-book-jump-slip">Order Slip (<span id="sig-slip-count">0</span>)</button>
      </div>
    </div>
  `;

  const script = `
    (function initRealStPageFlipBook() {
      var bookEl = document.getElementById('sig-st-pageflip-book');
      var viewport = document.getElementById('sig-book-viewport');
      var prevBtn = document.getElementById('sig-book-prev');
      var nextBtn = document.getElementById('sig-book-next');
      var openFolioBtn = document.getElementById('sig-book-open-folio');
      var backCoverBtn = document.getElementById('sig-book-back-cover-btn');
      var jumpSlipBtn = document.getElementById('sig-book-jump-slip');
      var indicator = document.getElementById('sig-book-indicator');
      var slipList = document.getElementById('sig-order-slip-list');
      var slipTotal = document.getElementById('sig-order-slip-total');
      var slipCount = document.getElementById('sig-slip-count');
      var confirmForm = document.getElementById('sig-book-confirm-form');
      var guestInput = document.getElementById('sig-order-guest-name');
      var statusEl = document.getElementById('sig-order-status');
      if (!bookEl) return;

      var pages = Array.prototype.slice.call(bookEl.querySelectorAll('.sig-st-page'));
      var pageFlip = null;
      var fallbackIdx = 0;

      function updateIndicator(idx) {
        if (indicator) indicator.textContent = 'Page ' + (idx + 1) + ' / ' + pages.length;
      }

      function syncFallback() {
        pages.forEach(function (p, i) {
          p.classList.toggle('is-flipped', i < fallbackIdx);
          p.style.zIndex = String(i < fallbackIdx ? i + 1 : pages.length - i + 1);
        });
        updateIndicator(fallbackIdx);
      }

      function mountBookEngine() {
        if (window.St && typeof window.St.PageFlip === 'function') {
          try {
            pageFlip = new window.St.PageFlip(bookEl, {
              width: 430,
              height: 560,
              size: 'stretch',
              minWidth: 280,
              maxWidth: 490,
              minHeight: 440,
              maxHeight: 640,
              showCover: true,
              mobileScrollSupport: false,
              clickEventForward: true,
              useMouseEvents: true,
              maxShadowOpacity: 0.55
            });
            pageFlip.loadFromHTML(pages);
            pageFlip.on('flip', function (ev) {
              updateIndicator(Number(ev && ev.data ? ev.data : 0));
            });
            updateIndicator(0);
            return;
          } catch (_stErr) {}
        }
        bookEl.classList.add('is-css-fallback');
        syncFallback();
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountBookEngine);
      } else {
        mountBookEngine();
      }

      function goNext() {
        if (pageFlip) pageFlip.flipNext();
        else if (fallbackIdx < pages.length - 1) { fallbackIdx += 1; syncFallback(); }
      }
      function goPrev() {
        if (pageFlip) pageFlip.flipPrev();
        else if (fallbackIdx > 0) { fallbackIdx -= 1; syncFallback(); }
      }
      function goToCover() {
        if (pageFlip) pageFlip.flip(0);
        else { fallbackIdx = 0; syncFallback(); }
      }
      function goToSlip() {
        var slipIdx = Math.max(0, pages.length - 2);
        if (pageFlip) pageFlip.flip(slipIdx);
        else { fallbackIdx = slipIdx; syncFallback(); }
      }

      if (nextBtn) nextBtn.addEventListener('click', goNext);
      if (prevBtn) prevBtn.addEventListener('click', goPrev);
      if (jumpSlipBtn) jumpSlipBtn.addEventListener('click', goToSlip);
      if (openFolioBtn) {
        openFolioBtn.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        openFolioBtn.addEventListener('click', function (ev) { ev.stopPropagation(); goNext(); });
      }
      if (backCoverBtn) {
        backCoverBtn.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        backCoverBtn.addEventListener('click', function (ev) { ev.stopPropagation(); goToCover(); });
      }

      var touchStartX = 0;
      if (viewport) {
        viewport.addEventListener('touchstart', function (ev) {
          if (ev.touches && ev.touches[0]) touchStartX = ev.touches[0].clientX;
        }, { passive: true });
        viewport.addEventListener('touchend', function (ev) {
          if (pageFlip) return;
          var endX = ev.changedTouches && ev.changedTouches[0] ? ev.changedTouches[0].clientX : touchStartX;
          var delta = endX - touchStartX;
          if (delta < -40) goNext();
          else if (delta > 40) goPrev();
        }, { passive: true });
      }

      var cart = [];
      function renderCart() {
        if (!slipList) return;
        if (cart.length === 0) {
          slipList.innerHTML = '<li style="color:#3F3A36;">Tap + Add on Pages 03–04 to build your slip.</li>';
        } else {
          slipList.innerHTML = cart.map(function (c, i) {
            return '<li><span style="font-weight:700;">' + c.title + '</span><span class="sig-qty-stepper"><button type="button" class="sig-qty-btn sig-qty-dec" data-cart-idx="' + i + '" aria-label="Decrease quantity">-</button><strong>' + c.qty + '</strong><button type="button" class="sig-qty-btn sig-qty-inc" data-cart-idx="' + i + '" aria-label="Increase quantity">+</button><strong style="min-width:52px;text-align:right;">' + (c.price > 0 ? ('₹' + (c.price * c.qty)) : c.priceLabel) + '</strong></span></li>';
          }).join('');
        }
        var total = cart.reduce(function (sum, c) { return sum + (c.price * c.qty); }, 0);
        var qtyTotal = cart.reduce(function (sum, c) { return sum + c.qty; }, 0);
        if (slipTotal) slipTotal.textContent = '₹' + total;
        if (slipCount) slipCount.textContent = String(qtyTotal);
      }

      if (slipList) {
        slipList.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        slipList.addEventListener('click', function (ev) {
          var target = ev.target;
          if (!target || !target.classList) return;
          var idx = Number(target.getAttribute('data-cart-idx'));
          if (!Number.isFinite(idx) || !cart[idx]) return;
          ev.stopPropagation();
          ev.preventDefault();
          if (target.classList.contains('sig-qty-inc')) {
            cart[idx].qty += 1;
            renderCart();
          } else if (target.classList.contains('sig-qty-dec')) {
            cart[idx].qty -= 1;
            if (cart[idx].qty <= 0) cart.splice(idx, 1);
            renderCart();
          }
        });
      }

      var addButtons = bookEl.querySelectorAll('.sig-add-item-btn');
      addButtons.forEach(function (btn) {
        btn.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        btn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          ev.preventDefault();
          var title = btn.getAttribute('data-add-title') || 'Item';
          var price = Number(btn.getAttribute('data-add-price') || '0') || 0;
          var priceLabel = btn.getAttribute('data-add-price-label') || 'On Request';
          var existing = cart.find(function (c) { return c.title === title; });
          if (existing) existing.qty += 1;
          else cart.push({ title: title, price: price, priceLabel: priceLabel, qty: 1 });
          btn.textContent = 'Added ✓';
          setTimeout(function () { btn.textContent = '+ Add'; }, 850);
          renderCart();
        });
      });

      if (confirmForm) {
        confirmForm.addEventListener('pointerdown', function (ev) { ev.stopPropagation(); });
        confirmForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var guest = (guestInput && guestInput.value ? guestInput.value.trim() : 'Guest');
          var lines = cart.length > 0
            ? cart.map(function (c) { return c.title + ' x' + c.qty; }).join(', ')
            : 'General Enquiry';
          var total = cart.reduce(function (sum, c) { return sum + (c.price * c.qty); }, 0);
          var summary = 'Order for ' + guest + ' at ${escapeHtml(brief.company)}: ' + lines + (total > 0 ? ' (Total ₹' + total + ')' : '');
          if (statusEl) statusEl.textContent = 'Confirmed: ' + summary;
          if (${hasRealWa ? 'true' : 'false'}) {
            var waLink = 'https://wa.me/${escapeHtml(normalizedWa)}?text=' + encodeURIComponent(summary);
            window.location.href = waLink;
          }
        });
      }
    })();
  `;

  let standaloneFullBookHtml: string | undefined;
  if (fullBookMode) {
    // Note: headScripts is injected once by injectSignatureEngineIntoHtml (zero duplicate scripts!)
    standaloneFullBookHtml = `<!DOCTYPE html>
<html lang="en" data-design-dna="${escapeHtml(palette.dnaId)}" data-full-book-mode="true">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(brief.company)} — Royal Interactive 3D Folio${brief.city ? ` · ${escapeHtml(brief.city)}` : ''}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=${encodeURIComponent(palette.displayFont)}:wght@600;700&family=${encodeURIComponent(palette.bodyFont)}:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --corpos-bg: ${palette.bg};
      --corpos-surface: ${palette.surface};
      --corpos-accent: ${palette.accent};
      --corpos-text: ${palette.text};
      --corpos-muted: ${palette.muted};
      --corpos-glow: ${palette.glow};
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: '${escapeHtml(palette.bodyFont)}', system-ui, sans-serif;
      background: #070403;
      color: var(--corpos-text);
    }
    h1, h2, h3 { font-family: '${escapeHtml(palette.displayFont)}', Georgia, serif; }
    @media (max-width: 768px) { body { overflow-x: hidden; } }
  </style>
</head>
<body>
  <div id="corpos-signature-mount"></div>
</body>
</html>`;
  }

  return { headScripts, css, html, script, standaloneFullBookHtml };
}

function buildDiagonalSplitScissors(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const waHref = resolveWhatsappHref(brief, `${brief.company} transformation showcase`);
  const bgVideoHtml = media.backgroundVideoUrl
    ? `<video class="sig-scissors-bg-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="${escapeHtml(media.backgroundVideoUrl)}" type="video/mp4" /></video>`
    : '';
  const beforeBgStyle = media.ambianceImageUri || media.coverImageUri
    ? `background-image:linear-gradient(160deg,rgba(10,10,14,0.68),rgba(10,10,14,0.88)),url('${escapeHtml(media.ambianceImageUri || media.coverImageUri || '')}');background-size:cover;background-position:center;color:#F8FAFC;`
    : '';
  const afterBgStyle = media.featureImageUri || media.coverImageUri
    ? `background-image:linear-gradient(145deg,rgba(15,23,42,0.52),rgba(15,23,42,0.78)),url('${escapeHtml(media.featureImageUri || media.coverImageUri || '')}');background-size:cover;background-position:center;`
    : '';

  const css = `
    .sig-scissors-wrap {
      position: relative;
      z-index: 2;
      min-height: 92vh;
      overflow: hidden;
      background: radial-gradient(circle at 75% 20%, rgba(212, 168, 83, 0.12), transparent 52%), var(--corpos-bg, ${palette.bg});
      color: var(--corpos-text, ${palette.text});
      padding: 76px 20px;
      display: flex;
      align-items: center;
    }
    .sig-scissors-bg-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.16;
      pointer-events: none;
      z-index: 0;
    }
    .sig-blade {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 4;
      will-change: transform;
      transition: transform 0.12s linear;
    }
    .sig-blade--top {
      clip-path: polygon(0 0, 100% 0, 0 100%);
      background: linear-gradient(135deg, var(--corpos-accent, ${palette.accent}), rgba(9, 11, 16, 0.92));
      opacity: 0.22;
      border-bottom: 1px solid rgba(212, 168, 83, 0.55);
    }
    .sig-blade--bottom {
      clip-path: polygon(100% 0, 100% 100%, 0 100%);
      background: linear-gradient(315deg, var(--corpos-accent, ${palette.accent}), rgba(9, 11, 16, 0.92));
      opacity: 0.22;
    }
    .sig-scissors-seam {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 4;
      background: linear-gradient(135deg, transparent 49.85%, rgba(212, 168, 83, 0.45) 50%, transparent 50.15%);
    }
    .sig-scissors-inner {
      position: relative;
      z-index: 5;
      max-width: 1120px;
      width: 100%;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1fr 1.12fr;
      gap: 36px;
      align-items: center;
    }
    .sig-lens-box {
      position: relative;
      border-radius: 26px;
      overflow: hidden;
      min-height: 410px;
      border: 1px solid rgba(212, 168, 83, 0.36);
      background: var(--corpos-surface, ${palette.surface});
      box-shadow: 0 28px 60px rgba(0, 0, 0, 0.42);
      user-select: none;
      touch-action: none;
    }
    .sig-lens-layer {
      position: absolute;
      inset: 0;
      padding: 30px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .sig-lens-after {
      background: linear-gradient(145deg, var(--corpos-accent, ${palette.accent}), #0F172A);
      color: #FFFFFF;
      clip-path: inset(0 0 0 var(--split-pct, 52%));
    }
    .sig-lens-divider {
      position: absolute;
      top: 0;
      bottom: 0;
      left: var(--split-pct, 52%);
      width: 2px;
      background: linear-gradient(180deg, #F5D996, #FFFFFF, #F5D996);
      box-shadow: 0 0 20px rgba(245, 217, 150, 0.85);
      z-index: 6;
    }
    .sig-lens-handle {
      position: absolute;
      top: 50%;
      left: var(--split-pct, 52%);
      transform: translate(-50%, -50%);
      width: 46px;
      height: 46px;
      border-radius: 999px;
      background: #FFFFFF;
      color: #0F172A;
      font-weight: 800;
      border: 2px solid var(--corpos-accent, ${palette.accent});
      cursor: ew-resize;
      z-index: 7;
      box-shadow: 0 12px 28px rgba(2, 6, 23, 0.45);
    }
    @media (max-width: 820px) {
      .sig-scissors-inner { grid-template-columns: 1fr; }
      .sig-lens-box { min-height: 340px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-blade { transform: none !important; transition: none !important; }
      .sig-scissors-bg-video { display: none !important; }
    }
  `;

  const html = `
    <div class="sig-scissors-wrap" id="sig-scissors-stage">
      ${bgVideoHtml}
      <div class="sig-blade sig-blade--top" id="sig-blade-top" aria-hidden="true"></div>
      <div class="sig-blade sig-blade--bottom" id="sig-blade-bottom" aria-hidden="true"></div>
      <div class="sig-scissors-seam" aria-hidden="true"></div>
      <div class="sig-scissors-inner">
        <div>
          <span style="font-size:11.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:var(--corpos-accent);">45° Editorial Split · Transformation Lens</span>
          <h2 class="sig-kinetic-heading" style="font-size:clamp(28px,4vw,46px);line-height:1.08;margin:10px 0 14px;">${escapeHtml(brief.company)} Precision Craft</h2>
          <p style="color:var(--corpos-muted);line-height:1.68;margin-bottom:22px;">Scroll to part the 45° architectural blades and drag the interactive Before / After Split Lens to compare baseline vs. signature ${escapeHtml(brief.niche)} execution.</p>
          <div style="display:grid;gap:10px;margin-bottom:24px;">
            ${services
              .slice(0, 3)
              .map(
                (item) =>
                  `<div data-sig-tilt style="padding:13px 16px;border-radius:14px;background:var(--corpos-surface);border:1px solid rgba(148,163,184,0.22);display:flex;justify-content:space-between;align-items:center;"><strong>${escapeHtml(item.title)}</strong>${item.price ? `<span style="color:var(--corpos-accent);font-weight:800;">${escapeHtml(item.price)}</span>` : '<span style="color:var(--corpos-muted);font-size:12px;">On Request</span>'}</div>`,
              )
              .join('')}
          </div>
          <a href="${escapeHtml(waHref)}"${waHref.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;padding:13px 24px;border-radius:999px;background:var(--corpos-accent);color:#0F172A;font-weight:800;text-decoration:none;">Book Transformation Session →</a>
        </div>
        <div class="sig-lens-box" id="sig-split-lens" style="--split-pct: 52%;">
          <div class="sig-lens-layer" style="${beforeBgStyle}">
            <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;opacity:0.85;">BEFORE · STANDARD APPROACH</span>
            <div>
              <h3 style="margin:0 0 8px;font-size:22px;">Generic One-Size Routine</h3>
              <p style="opacity:0.85;font-size:14px;margin:0;max-width:340px;">Unstructured scheduling, inconsistent finish, and unclear timelines.</p>
            </div>
            <small style="opacity:0.82;">Drag center lens handle left or right ↔</small>
          </div>
          <div class="sig-lens-layer sig-lens-after" style="${afterBgStyle}">
            <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:#F5D996;">AFTER · ${escapeHtml(brief.company.toUpperCase())}</span>
            <div>
              <h3 style="margin:0 0 8px;font-size:22px;color:#FFFFFF;">${escapeHtml(services[0].title)}${services[0].price ? ` (${escapeHtml(services[0].price)})` : ''}</h3>
              <p style="opacity:0.94;font-size:14px;margin:0;max-width:360px;">Bespoke specialist execution, studio-grade materials, and transparent care plans.</p>
            </div>
            <small style="opacity:0.9;">Live Interactive Split Lens</small>
          </div>
          <div class="sig-lens-divider" aria-hidden="true"></div>
          <button type="button" class="sig-lens-handle" id="sig-lens-handle" aria-label="Drag before and after comparison slider">↔</button>
        </div>
      </div>
    </div>
  `;

  const script = `
    (function initDiagonalSplitScissors() {
      var stage = document.getElementById('sig-scissors-stage');
      var topBlade = document.getElementById('sig-blade-top');
      var botBlade = document.getElementById('sig-blade-bottom');
      var lens = document.getElementById('sig-split-lens');
      var handle = document.getElementById('sig-lens-handle');
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function updateScissorsScroll() {
        if (!stage || !topBlade || !botBlade || reduceMotion) return;
        var rect = stage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
        var shift = progress * 52;
        topBlade.style.transform = 'translate3d(-' + shift.toFixed(1) + '%, -' + shift.toFixed(1) + '%, 0)';
        botBlade.style.transform = 'translate3d(' + shift.toFixed(1) + '%, ' + shift.toFixed(1) + '%, 0)';
      }

      if (!reduceMotion && window.gsap && window.ScrollTrigger && stage && topBlade && botBlade) {
        try {
          window.gsap.registerPlugin(window.ScrollTrigger);
          window.gsap.to(topBlade, { xPercent: -48, yPercent: -48, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true } });
          window.gsap.to(botBlade, { xPercent: 48, yPercent: 48, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true } });
        } catch (_e) {
          window.addEventListener('scroll', updateScissorsScroll, { passive: true });
        }
      } else {
        window.addEventListener('scroll', updateScissorsScroll, { passive: true });
      }
      updateScissorsScroll();

      if (lens && handle) {
        var dragging = false;
        function setSplitFromClientX(clientX) {
          var rect = lens.getBoundingClientRect();
          if (!rect.width) return;
          var pct = Math.min(90, Math.max(10, ((clientX - rect.left) / rect.width) * 100));
          lens.style.setProperty('--split-pct', pct.toFixed(1) + '%');
        }
        handle.addEventListener('pointerdown', function () { dragging = true; });
        lens.addEventListener('pointerdown', function (ev) { dragging = true; setSplitFromClientX(ev.clientX); });
        window.addEventListener('pointermove', function (ev) { if (dragging) setSplitFromClientX(ev.clientX); });
        window.addEventListener('pointerup', function () { dragging = false; });
        lens.addEventListener('touchmove', function (ev) {
          if (ev.touches && ev.touches[0]) setSplitFromClientX(ev.touches[0].clientX);
        }, { passive: true });
      }
    })();
  `;
  return { css, html, script };
}

function buildStickyCurtainIsometric25D(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isRealEstate = /real estate|builder|property|tower|villa|architect|housing|township/i.test(
    String(brief.niche || ''),
  );
  const waHref = resolveWhatsappHref(brief, isRealEstate ? 'Floor Plan & Brochure' : '2.5D Treatment Plan');

  const layers = isRealEstate
    ? [
        {
          id: 'layer-3',
          name: services[3]?.title || 'Rooftop Infinity Pool & Sky Lounge',
          tag: 'LEVEL 24 · SKY AMENITIES',
          price: services[3]?.price || 'Private Club Access',
          emi: 'Priority Launch Privileges',
          detail: 'Panoramic rooftop infinity deck, landscaped observatory, and dedicated resident lounge.',
        },
        {
          id: 'layer-2',
          name: services[2]?.title || '3 BHK Sky Villa Residences',
          tag: 'LEVELS 14–23 · SKY WING',
          price: services[2]?.price || 'Price on Request',
          emi: 'Approved Bank Home Loan Desk',
          detail: 'Corner wraparound decks, acoustic glass facades, and private lift foyer.',
        },
        {
          id: 'layer-1',
          name: services[1]?.title || '2 BHK Signature Residences',
          tag: 'LEVELS 03–13 · SIGNATURE WING',
          price: services[1]?.price || 'Price on Request',
          emi: 'Flexible Construction-Linked Plan',
          detail: 'Cross-ventilated east-facing layouts with modular kitchen and Vastu-compliant plans.',
        },
        {
          id: 'layer-0',
          name: services[0]?.title || 'Grand Double-Height Arrival Lobby',
          tag: 'GROUND LEVEL · CONCIERGE',
          price: services[0]?.price || 'RERA Verified Tower',
          emi: '24×7 EV Charging + 3-Tier Security',
          detail: 'Double-height travertine arrival gallery, biometric access gates, and dedicated visitor lounge.',
        },
      ]
    : [
        {
          id: 'layer-3',
          name: services[3].title,
          tag: 'STAGE 04 · LONG-TERM CARE',
          price: services[3].price || 'Included Care Follow-Up',
          emi: 'Digital Follow-Up & Warranty Included',
          detail: `Post-care precision monitoring and periodic wellness checkups at ${brief.company}.`,
        },
        {
          id: 'layer-2',
          name: services[2].title,
          tag: 'STAGE 03 · SPECIALIST EXECUTION',
          price: services[2].price || 'Custom Specialist Plan',
          emi: 'Transparent Written Estimate',
          detail: 'High-precision specialist protocol designed for comfort, speed, and lasting outcomes.',
        },
        {
          id: 'layer-1',
          name: services[1].title,
          tag: 'STAGE 02 · DIGITAL DIAGNOSTICS',
          price: services[1].price || 'On Consultation',
          emi: 'Same-Day Treatment Blueprint',
          detail: '3D digital scan, clear diagnosis, and zero surprise billing.',
        },
        {
          id: 'layer-0',
          name: services[0].title,
          tag: 'STAGE 01 · PRIORITY CONSULT',
          price: services[0].price || 'Book Priority Slot',
          emi: 'Instant Slot Confirmation',
          detail: `One-on-one evaluation with ${brief.owner || brief.company} in ${brief.city || 'our flagship center'}.`,
        },
      ];

  const bgVideoHtml = media.backgroundVideoUrl
    ? `<video class="sig-iso-bg-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="${escapeHtml(media.backgroundVideoUrl)}" type="video/mp4" /></video>`
    : '';
  const coverVisualBanner = media.coverImageUri
    ? `<div class="sig-iso-media-strip"><img src="${escapeHtml(media.coverImageUri)}" alt="${escapeHtml(brief.company)} architectural studio showcase" loading="lazy" /></div>`
    : '';
  const featureVisualBanner = media.featureImageUri || media.ambianceImageUri
    ? `<div class="sig-iso-media-strip sig-iso-media-strip--wide"><img src="${escapeHtml(media.featureImageUri || media.ambianceImageUri || '')}" alt="${escapeHtml(brief.company)} interior craft" loading="lazy" /></div>`
    : '';

  const interactiveWidgetHtml = isRealEstate
    ? `
      <div class="sig-emi-widget" id="sig-emi-calculator">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
          <div>
            <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:var(--corpos-accent);">LIVE HOME LOAN EMI ESTIMATOR</span>
            <h3 style="margin:4px 0 0;font-size:20px;">Plan Your Monthly Investment</h3>
          </div>
          <div style="text-align:right;">
            <div id="sig-emi-output" style="font-size:24px;font-weight:800;color:var(--corpos-accent);">₹0 / mo</div>
            <small style="color:var(--corpos-muted);">Illustrative bank estimate</small>
          </div>
        </div>
        <div class="sig-emi-grid">
          <label class="sig-emi-field">
            <span>Loan Amount: <strong id="sig-emi-loan-val">75 Lakhs</strong></span>
            <input type="range" id="sig-emi-loan" min="25" max="300" step="5" value="75" />
          </label>
          <label class="sig-emi-field">
            <span>Interest Rate: <strong id="sig-emi-rate-val">8.5% p.a.</strong></span>
            <input type="range" id="sig-emi-rate" min="7.0" max="11.5" step="0.1" value="8.5" />
          </label>
          <label class="sig-emi-field">
            <span>Tenure: <strong id="sig-emi-years-val">20 Years</strong></span>
            <input type="range" id="sig-emi-years" min="5" max="30" step="1" value="20" />
          </label>
        </div>
      </div>
    `
    : `
      <div class="sig-emi-widget" id="sig-clinical-booking-widget">
        <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:var(--corpos-accent);">PRIORITY CONSULTATION SLOT</span>
        <h3 style="margin:6px 0 12px;font-size:20px;">Reserve Your Guided ${escapeHtml(brief.niche)} Visit</h3>
        <form id="sig-iso-consult-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <input type="text" id="sig-iso-patient-name" placeholder="Your Full Name" required style="padding:11px 14px;border-radius:12px;border:1px solid rgba(148,163,184,0.32);background:var(--corpos-bg);color:var(--corpos-text);" />
          <select id="sig-iso-slot-pref" style="padding:11px 14px;border-radius:12px;border:1px solid rgba(148,163,184,0.32);background:var(--corpos-bg);color:var(--corpos-text);">
            <option value="Morning (10 AM - 1 PM)">Morning (10 AM - 1 PM)</option>
            <option value="Evening (4 PM - 8 PM)">Evening (4 PM - 8 PM)</option>
          </select>
          <button type="submit" style="padding:11px 18px;border-radius:12px;border:none;background:var(--corpos-accent);color:#FFFFFF;font-weight:800;cursor:pointer;">Request Slot →</button>
        </form>
        <p id="sig-iso-consult-status" style="margin:10px 0 0;font-size:13px;color:var(--corpos-accent);font-weight:700;"></p>
      </div>
    `;

  const css = `
    .sig-curtain-deck {
      position: relative;
      z-index: 2;
      background: var(--corpos-bg, ${palette.bg});
      color: var(--corpos-text, ${palette.text});
    }
    .sig-curtain-panel {
      position: sticky;
      top: 0;
      min-height: 88vh;
      padding: 64px 20px;
      display: flex;
      align-items: center;
      border-top: 1px solid rgba(148, 163, 184, 0.22);
      box-shadow: 0 -24px 55px rgba(2, 6, 23, 0.28);
      overflow: hidden;
    }
    .sig-curtain-panel--1 { z-index: 10; background: radial-gradient(circle at 22% 20%, rgba(212, 168, 83, 0.12), transparent 52%), var(--corpos-bg, ${palette.bg}); }
    .sig-curtain-panel--2 { z-index: 20; background: var(--corpos-surface, ${palette.surface}); }
    .sig-iso-bg-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.15;
      pointer-events: none;
      z-index: 0;
    }
    .sig-curtain-inner {
      position: relative;
      z-index: 2;
      max-width: 1120px;
      width: 100%;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      gap: 32px;
      align-items: center;
    }
    .sig-iso-media-strip {
      width: 100%;
      height: 144px;
      border-radius: 16px;
      overflow: hidden;
      margin-bottom: 16px;
      border: 1px solid rgba(148, 163, 184, 0.25);
    }
    .sig-iso-media-strip--wide { height: 210px; margin-bottom: 22px; }
    .sig-iso-media-strip img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .sig-iso-svg {
      width: 100%;
      height: auto;
      display: block;
      filter: drop-shadow(0 28px 40px rgba(2, 6, 23, 0.34));
    }
    .sig-iso-floor {
      cursor: pointer;
      transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), filter 0.3s ease;
      will-change: transform;
    }
    .sig-iso-floor:hover,
    .sig-iso-floor.is-active {
      transform: translateY(-16px);
      filter: drop-shadow(0 16px 24px var(--corpos-glow, ${palette.glow}));
    }
    .sig-iso-card {
      padding: 28px;
      border-radius: 22px;
      background: var(--corpos-surface, ${palette.surface});
      border: 1px solid rgba(148, 163, 184, 0.26);
      box-shadow: 0 22px 48px rgba(2, 6, 23, 0.22);
    }
    .sig-iso-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 18px; }
    .sig-iso-tab {
      padding: 8px 14px;
      border-radius: 999px;
      border: 1px solid rgba(148, 163, 184, 0.32);
      background: transparent;
      color: var(--corpos-text, ${palette.text});
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .sig-iso-tab.is-active { background: var(--corpos-accent, ${palette.accent}); color: #FFFFFF; border-color: transparent; }
    .sig-emi-widget {
      margin-top: 24px;
      padding: 24px;
      border-radius: 20px;
      background: var(--corpos-bg, ${palette.bg});
      border: 1px solid rgba(148, 163, 184, 0.25);
    }
    .sig-emi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }
    .sig-emi-field {
      display: grid;
      gap: 8px;
      font-size: 13px;
      color: var(--corpos-muted);
    }
    .sig-emi-field input[type="range"] { width: 100%; accent-color: var(--corpos-accent, ${palette.accent}); }
    @media (max-width: 840px) {
      .sig-curtain-inner { grid-template-columns: 1fr; }
      .sig-curtain-panel { position: relative; min-height: auto; padding: 48px 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-iso-floor { transition: none !important; }
      .sig-iso-bg-video { display: none !important; }
    }
  `;

  const html = `
    <div class="sig-curtain-deck">
      <div class="sig-curtain-panel sig-curtain-panel--1">
        ${bgVideoHtml}
        <div class="sig-curtain-inner">
          <div>
            <span style="font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--corpos-accent);">2.5D Architectural Isometric Explorer</span>
            <h2 class="sig-kinetic-heading" style="font-size:clamp(28px,4vw,44px);line-height:1.1;margin:10px 0 12px;">Tap Any Shaded Isometric Level to Inspect Live Specs</h2>
            <p style="color:var(--corpos-muted);margin:0 0 16px;">Select any elevated 2.5D polygon slab below to lift it and inspect ${isRealEstate ? 'exact floor specs, lobby arrival & sky amenities' : 'guided clinical workflow stages & specialist highlights'}.</p>
            <svg class="sig-iso-svg" viewBox="0 0 640 420" role="img" aria-label="${escapeHtml(brief.company)} 2.5D Isometric Interactive Model">
              <defs>
                <linearGradient id="isoTopAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.96" />
                  <stop offset="100%" stop-color="#38BDF8" stop-opacity="0.78" />
                </linearGradient>
                <linearGradient id="isoLeftFace" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#1E293B" />
                  <stop offset="100%" stop-color="#0B1120" />
                </linearGradient>
                <linearGradient id="isoRightFace" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="#334155" />
                  <stop offset="100%" stop-color="#1E293B" />
                </linearGradient>
              </defs>
              <!-- Architectural Base Plinth Grid -->
              <polygon points="320,305 565,382 320,425 75,382" fill="rgba(148,163,184,0.08)" stroke="rgba(148,163,184,0.28)" stroke-dasharray="4 4" />
              <g class="sig-iso-floor" data-iso-idx="3" tabindex="0" role="button" aria-label="${escapeHtml(layers[3].name)}">
                <polygon points="320,270 520,335 320,400 120,335" fill="url(#isoTopAccent)" fill-opacity="0.38" stroke="${palette.accent}" stroke-width="1.6" />
                <polygon points="120,335 320,400 320,418 120,353" fill="url(#isoLeftFace)" stroke="rgba(255,255,255,0.24)" />
                <polygon points="520,335 320,400 320,418 520,353" fill="url(#isoRightFace)" stroke="rgba(255,255,255,0.24)" />
                <line x1="170" y1="355" x2="170" y2="369" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />
                <line x1="220" y1="371" x2="220" y2="385" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />
                <line x1="420" y1="371" x2="420" y2="385" stroke="rgba(255,255,255,0.35)" stroke-width="1.2" />
              </g>
              <g class="sig-iso-floor" data-iso-idx="2" tabindex="0" role="button" aria-label="${escapeHtml(layers[2].name)}">
                <polygon points="320,205 510,268 320,331 130,268" fill="url(#isoTopAccent)" fill-opacity="0.56" stroke="${palette.accent}" stroke-width="1.6" />
                <polygon points="130,268 320,331 320,354 130,291" fill="url(#isoLeftFace)" stroke="rgba(255,255,255,0.28)" />
                <polygon points="510,268 320,331 320,354 510,291" fill="url(#isoRightFace)" stroke="rgba(255,255,255,0.28)" />
                <polygon points="180,287 214,298 214,312 180,301" fill="#FDE68A" fill-opacity="0.45" />
                <polygon points="426,298 460,287 460,301 426,312" fill="#38BDF8" fill-opacity="0.42" />
              </g>
              <g class="sig-iso-floor is-active" data-iso-idx="1" tabindex="0" role="button" aria-label="${escapeHtml(layers[1].name)}">
                <polygon points="320,140 500,200 320,260 140,200" fill="url(#isoTopAccent)" fill-opacity="0.80" stroke="#FFFFFF" stroke-width="1.8" />
                <polygon points="140,200 320,260 320,284 140,224" fill="url(#isoLeftFace)" stroke="rgba(255,255,255,0.38)" />
                <polygon points="500,200 320,260 320,284 500,224" fill="url(#isoRightFace)" stroke="rgba(255,255,255,0.38)" />
                <polygon points="185,218 228,232 228,247 185,233" fill="#FDE68A" fill-opacity="0.65" />
                <polygon points="412,232 455,218 455,233 412,247" fill="#FDE68A" fill-opacity="0.55" />
              </g>
              <g class="sig-iso-floor" data-iso-idx="0" tabindex="0" role="button" aria-label="${escapeHtml(layers[0].name)}">
                <polygon points="320,74 485,130 320,186 155,130" fill="url(#isoTopAccent)" stroke="#FFFFFF" stroke-width="2" />
                <polygon points="155,130 320,186 320,207 155,151" fill="url(#isoLeftFace)" stroke="rgba(255,255,255,0.42)" />
                <polygon points="485,130 320,186 320,207 485,151" fill="url(#isoRightFace)" stroke="rgba(255,255,255,0.42)" />
                <polygon points="320,96 416,129 320,162 224,129" fill="#FFFFFF" fill-opacity="0.30" />
              </g>
            </svg>
          </div>
          <div class="sig-iso-card" data-sig-tilt>
            ${coverVisualBanner}
            <div class="sig-iso-tabs" id="sig-iso-tabs">
              ${layers
                .map(
                  (_l, idx) =>
                    `<button type="button" class="sig-iso-tab${idx === 1 ? ' is-active' : ''}" data-iso-btn="${idx}">0${4 - idx}</button>`,
                )
                .join('')}
            </div>
            <span id="sig-iso-tag" style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:var(--corpos-accent);">${escapeHtml(layers[1].tag)}</span>
            <h3 id="sig-iso-name" style="font-size:24px;margin:8px 0 10px;">${escapeHtml(layers[1].name)}</h3>
            <p id="sig-iso-detail" style="color:var(--corpos-muted);line-height:1.6;margin:0 0 16px;">${escapeHtml(layers[1].detail)}</p>
            <div style="padding:14px;border-radius:14px;background:var(--corpos-bg);border:1px solid rgba(148,163,184,0.22);margin-bottom:18px;">
              <div id="sig-iso-price" style="font-size:20px;font-weight:800;color:var(--corpos-accent);">${escapeHtml(layers[1].price)}</div>
              <div id="sig-iso-emi" style="font-size:13px;color:var(--corpos-muted);margin-top:4px;">${escapeHtml(layers[1].emi)}</div>
            </div>
            <a href="${escapeHtml(waHref)}"${waHref.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;width:100%;text-align:center;padding:13px 20px;border-radius:12px;background:var(--corpos-accent);color:#FFFFFF;font-weight:800;text-decoration:none;">Request Brochure &amp; Booking →</a>
          </div>
        </div>
      </div>
      <div class="sig-curtain-panel sig-curtain-panel--2">
        <div class="sig-curtain-inner" style="grid-template-columns:1fr;">
          <div>
            <span style="font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--corpos-accent);">Sticky Curtain Chapter 02</span>
            <h2 class="sig-kinetic-heading" style="font-size:clamp(26px,3.6vw,38px);margin:10px 0 20px;">Why Clients Choose ${escapeHtml(brief.company)}</h2>
            ${featureVisualBanner}
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px;">
              ${services
                .slice(0, 4)
                .map(
                  (svc, i) =>
                    `<article data-sig-tilt style="padding:22px;border-radius:18px;background:var(--corpos-bg);border:1px solid rgba(148,163,184,0.22);"><span style="font-size:11px;font-weight:800;color:var(--corpos-accent);">0${i + 1}</span><h3 style="margin:8px 0 6px;font-size:18px;">${escapeHtml(svc.title)}</h3><p style="color:var(--corpos-muted);font-size:13px;margin:0 0 10px;">${escapeHtml(svc.desc)}</p>${svc.price ? `<strong style="color:var(--corpos-accent);">${escapeHtml(svc.price)}</strong>` : '<span style="color:var(--corpos-muted);font-size:12px;">Available on Request</span>'}</article>`,
                )
                .join('')}
            </div>
            ${interactiveWidgetHtml}
          </div>
        </div>
      </div>
    </div>
  `;

  const script = `
    (function initStickyCurtainIsometric25D() {
      var data = ${JSON.stringify(layers)};
      var floors = document.querySelectorAll('.sig-iso-floor');
      var buttons = document.querySelectorAll('[data-iso-btn]');
      var tagEl = document.getElementById('sig-iso-tag');
      var nameEl = document.getElementById('sig-iso-name');
      var detailEl = document.getElementById('sig-iso-detail');
      var priceEl = document.getElementById('sig-iso-price');
      var emiEl = document.getElementById('sig-iso-emi');

      function activateLayer(idx) {
        var item = data[idx] || data[0];
        floors.forEach(function (g) { g.classList.toggle('is-active', Number(g.getAttribute('data-iso-idx')) === idx); });
        buttons.forEach(function (b) { b.classList.toggle('is-active', Number(b.getAttribute('data-iso-btn')) === idx); });
        if (tagEl) tagEl.textContent = item.tag;
        if (nameEl) nameEl.textContent = item.name;
        if (detailEl) detailEl.textContent = item.detail;
        if (priceEl) priceEl.textContent = item.price;
        if (emiEl) emiEl.textContent = item.emi;
      }

      floors.forEach(function (g) {
        g.addEventListener('click', function () { activateLayer(Number(g.getAttribute('data-iso-idx'))); });
        g.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activateLayer(Number(g.getAttribute('data-iso-idx'))); }
        });
      });
      buttons.forEach(function (b) {
        b.addEventListener('click', function () { activateLayer(Number(b.getAttribute('data-iso-btn'))); });
      });

      var loanEl = document.getElementById('sig-emi-loan');
      var rateEl = document.getElementById('sig-emi-rate');
      var yearsEl = document.getElementById('sig-emi-years');
      var emiOut = document.getElementById('sig-emi-output');
      function updateEmi() {
        if (!loanEl || !rateEl || !yearsEl || !emiOut) return;
        var lakhs = Number(loanEl.value) || 75;
        var rate = Number(rateEl.value) || 8.5;
        var yrs = Number(yearsEl.value) || 20;
        var P = lakhs * 100000;
        var r = rate / (12 * 100);
        var n = yrs * 12;
        var pow = Math.pow(1 + r, n);
        var emi = Math.round((P * r * pow) / Math.max(1, pow - 1));
        var lv = document.getElementById('sig-emi-loan-val');
        var rv = document.getElementById('sig-emi-rate-val');
        var yv = document.getElementById('sig-emi-years-val');
        if (lv) lv.textContent = lakhs + ' Lakhs';
        if (rv) rv.textContent = rate.toFixed(1) + '% p.a.';
        if (yv) yv.textContent = yrs + ' Years';
        emiOut.textContent = '₹' + emi.toLocaleString('en-IN') + ' / mo';
      }
      if (loanEl && rateEl && yearsEl) {
        loanEl.addEventListener('input', updateEmi);
        rateEl.addEventListener('input', updateEmi);
        yearsEl.addEventListener('input', updateEmi);
        updateEmi();
      }

      var consultForm = document.getElementById('sig-iso-consult-form');
      var consultStatus = document.getElementById('sig-iso-consult-status');
      if (consultForm) {
        consultForm.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var nameInput = document.getElementById('sig-iso-patient-name');
          var slotInput = document.getElementById('sig-iso-slot-pref');
          var nm = nameInput && nameInput.value ? nameInput.value.trim() : 'Guest';
          var sl = slotInput && slotInput.value ? slotInput.value : 'Priority Slot';
          if (consultStatus) consultStatus.textContent = 'Priority request noted for ' + nm + ' (' + sl + ').';
        });
      }
    })();
  `;
  return { css, html, script };
}

function buildHorizontalCinemaReel(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const waHref = resolveWhatsappHref(brief, `${brief.company} showcase reel`);
  const cardPhotos = [media.coverImageUri, media.featureImageUri, media.ambianceImageUri].filter(
    (u): u is string => Boolean(u),
  );

  const css = `
    .sig-reel-section {
      position: relative;
      z-index: 2;
      padding: 76px 20px;
      background:
        radial-gradient(circle at 18% 12%, rgba(212, 168, 83, 0.10), transparent 48%),
        var(--corpos-bg, ${palette.bg});
      color: var(--corpos-text, ${palette.text});
      overflow: hidden;
    }
    .sig-reel-head {
      max-width: 1140px;
      margin: 0 auto 30px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      flex-wrap: wrap;
    }
    .sig-reel-track {
      max-width: 1140px;
      margin: 0 auto;
      display: flex;
      gap: 24px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      padding: 12px 4px 26px;
      -webkit-overflow-scrolling: touch;
    }
    .sig-reel-card {
      flex: 0 0 min(84vw, 355px);
      scroll-snap-align: start;
      border-radius: 26px;
      padding: 24px;
      background: var(--corpos-surface, ${palette.surface});
      border: 1px solid rgba(148, 163, 184, 0.24);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 360px;
      box-shadow: 0 22px 44px rgba(0, 0, 0, 0.24);
      position: relative;
    }
    .sig-reel-num {
      font-size: 46px;
      line-height: 0.9;
      font-weight: 800;
      opacity: 0.18;
      letter-spacing: -0.04em;
      color: var(--corpos-accent, ${palette.accent});
    }
    .sig-reel-thumb {
      width: 100%;
      height: 146px;
      border-radius: 16px;
      overflow: hidden;
      margin: 10px 0 14px;
      border: 1px solid rgba(148, 163, 184, 0.22);
    }
    .sig-reel-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .sig-reel-select-btn {
      padding: 7px 14px;
      border-radius: 999px;
      border: 1px solid var(--corpos-accent, ${palette.accent});
      background: transparent;
      color: var(--corpos-text, ${palette.text});
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .sig-reel-select-btn.is-selected {
      background: var(--corpos-accent, ${palette.accent});
      color: #0F172A;
    }
    .sig-reel-rail {
      max-width: 1140px;
      margin: 14px auto 0;
      height: 5px;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.2);
      overflow: hidden;
    }
    .sig-reel-rail__fill { height: 100%; width: 25%; background: var(--corpos-accent, ${palette.accent}); transition: width 0.25s ease; }
  `;

  const html = `
    <div class="sig-reel-section" id="sig-reel-section">
      <div class="sig-reel-head">
        <div>
          <span style="font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:var(--corpos-accent);">Awwwards Pinned Cinema Gallery</span>
          <h2 class="sig-kinetic-heading" style="font-size:clamp(28px,4vw,44px);margin:8px 0 0;">${escapeHtml(brief.company)} — Curated Showcase</h2>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          <span id="sig-reel-selected-badge" style="font-size:12px;font-weight:700;color:var(--corpos-accent);">0 Selected</span>
          <button type="button" id="sig-reel-prev" aria-label="Previous gallery chapter" style="padding:10px 16px;border-radius:999px;border:1px solid rgba(148,163,184,0.34);background:var(--corpos-surface);color:var(--corpos-text);cursor:pointer;font-weight:700;">←</button>
          <button type="button" id="sig-reel-next" aria-label="Next gallery chapter" style="padding:10px 16px;border-radius:999px;border:1px solid rgba(148,163,184,0.34);background:var(--corpos-surface);color:var(--corpos-text);cursor:pointer;font-weight:700;">→</button>
        </div>
      </div>
      <div class="sig-reel-track" id="sig-reel-track" role="region" aria-label="Horizontal Showcase Reel">
        ${services
          .map((svc, idx) => {
            const photo = cardPhotos.length > 0 ? cardPhotos[idx % cardPhotos.length] : null;
            return `
          <article class="sig-reel-card" data-sig-tilt>
            <div>
              <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <span style="font-size:11px;font-weight:800;letter-spacing:0.15em;color:var(--corpos-accent);">CHAPTER 0${idx + 1}</span>
                <span class="sig-reel-num" aria-hidden="true">0${idx + 1}</span>
              </div>
              ${photo ? `<div class="sig-reel-thumb"><img src="${escapeHtml(photo)}" alt="${escapeHtml(svc.title)}" loading="lazy" /></div>` : ''}
              <h3 style="font-size:23px;margin:10px 0 8px;">${escapeHtml(svc.title)}</h3>
              <p style="color:var(--corpos-muted);line-height:1.62;margin:0;font-size:14px;">${escapeHtml(svc.desc)}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:20px;padding-top:14px;border-top:1px solid rgba(148,163,184,0.2);">
              ${svc.price ? `<strong style="font-size:17px;color:var(--corpos-accent);">${escapeHtml(svc.price)}</strong>` : '<span style="font-size:12.5px;color:var(--corpos-muted);">Custom Quote</span>'}
              <div style="display:flex;gap:8px;align-items:center;">
                <button type="button" class="sig-reel-select-btn" data-reel-item="${escapeHtml(svc.title)}">+ Select</button>
                <a href="${escapeHtml(waHref)}"${waHref.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''} style="color:var(--corpos-text);font-weight:700;text-decoration:none;font-size:13px;">Enquire →</a>
              </div>
            </div>
          </article>
        `;
          })
          .join('')}
      </div>
      <div class="sig-reel-rail" aria-hidden="true"><div class="sig-reel-rail__fill" id="sig-reel-fill"></div></div>
    </div>
  `;

  const script = `
    (function initHorizontalCinemaReel() {
      var track = document.getElementById('sig-reel-track');
      var fill = document.getElementById('sig-reel-fill');
      var prev = document.getElementById('sig-reel-prev');
      var next = document.getElementById('sig-reel-next');
      var badge = document.getElementById('sig-reel-selected-badge');
      if (!track) return;
      function syncRail() {
        var max = Math.max(1, track.scrollWidth - track.clientWidth);
        var pct = 20 + (track.scrollLeft / max) * 80;
        if (fill) fill.style.width = Math.min(100, Math.max(20, pct)).toFixed(1) + '%';
      }
      track.addEventListener('scroll', syncRail, { passive: true });
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -360, behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: 360, behavior: 'smooth' }); });
      syncRail();

      var selected = [];
      var selectBtns = track.querySelectorAll('.sig-reel-select-btn');
      selectBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var item = btn.getAttribute('data-reel-item') || '';
          var idx = selected.indexOf(item);
          if (idx >= 0) {
            selected.splice(idx, 1);
            btn.classList.remove('is-selected');
            btn.textContent = '+ Select';
          } else {
            selected.push(item);
            btn.classList.add('is-selected');
            btn.textContent = 'Selected ✓';
          }
          if (badge) badge.textContent = selected.length + ' Selected';
        });
      });
    })();
  `;
  return { css, html, script };
}

function buildSplitPartsMagneticAssembly(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const waHref = resolveWhatsappHref(brief, `${brief.company} technical RFQ`);
  const bgVideoHtml = media.backgroundVideoUrl
    ? `<video class="sig-mag-bg-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="${escapeHtml(media.backgroundVideoUrl)}" type="video/mp4" /></video>`
    : '';
  const specPhotoHtml = media.coverImageUri || media.featureImageUri
    ? `<div class="sig-mag-photo"><img src="${escapeHtml(media.coverImageUri || media.featureImageUri || '')}" alt="${escapeHtml(brief.company)} precision industrial engineering" loading="lazy" /></div>`
    : '';

  const css = `
    .sig-mag-stage {
      position: relative;
      z-index: 2;
      padding: 76px 20px;
      background-color: #0B1117;
      background-image:
        linear-gradient(rgba(14, 165, 233, 0.08) 1px, transparent 1px),
        linear-gradient(90deg, rgba(14, 165, 233, 0.08) 1px, transparent 1px);
      background-size: 32px 32px;
      color: #F8FAFC;
      overflow: hidden;
    }
    .sig-mag-bg-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.14;
      pointer-events: none;
      z-index: 0;
    }
    .sig-mag-inner {
      position: relative;
      z-index: 2;
      max-width: 1140px;
      margin: 0 auto;
      display: grid;
      grid-template-columns: 1.06fr 0.94fr;
      gap: 32px;
      align-items: start;
    }
    .sig-mag-canvas {
      border-radius: 24px;
      padding: 24px;
      background: linear-gradient(155deg, rgba(18, 27, 36, 0.94), rgba(11, 17, 23, 0.96));
      border: 1px solid rgba(56, 189, 248, 0.28);
      box-shadow: 0 28px 60px rgba(0, 0, 0, 0.52);
      position: relative;
      overflow: hidden;
    }
    .sig-mag-photo {
      width: 100%;
      height: 132px;
      border-radius: 14px;
      overflow: hidden;
      margin-top: 14px;
      border: 1px solid rgba(148, 163, 184, 0.24);
    }
    .sig-mag-photo img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .sig-mag-svg { width: 100%; height: auto; display: block; }
    .sig-mag-part {
      transition: transform 0.75s cubic-bezier(0.22, 1, 0.36, 1), fill-opacity 0.35s ease, stroke-width 0.35s ease;
      transform-box: fill-box;
      transform-origin: center;
      will-change: transform;
    }
    .sig-mag-canvas[data-assembled="false"] .sig-mag-part--1 { transform: translate3d(-44px, -36px, 0) rotate(-14deg); }
    .sig-mag-canvas[data-assembled="false"] .sig-mag-part--2 { transform: translate3d(46px, -30px, 0) rotate(12deg); }
    .sig-mag-canvas[data-assembled="false"] .sig-mag-part--3 { transform: translate3d(-40px, 36px, 0) rotate(10deg); }
    .sig-mag-canvas[data-assembled="false"] .sig-mag-part--4 { transform: translate3d(44px, 34px, 0) rotate(-11deg); }
    .sig-mag-canvas[data-mode="wireframe"] .sig-mag-part polygon,
    .sig-mag-canvas[data-mode="wireframe"] .sig-mag-part path,
    .sig-mag-canvas[data-mode="wireframe"] .sig-mag-part circle {
      fill-opacity: 0.08;
      stroke: ${palette.accent};
      stroke-width: 2.1;
      stroke-dasharray: 6 3;
    }
    .sig-mag-canvas[data-mode="metal"] .sig-mag-part polygon,
    .sig-mag-canvas[data-mode="metal"] .sig-mag-part path,
    .sig-mag-canvas[data-mode="metal"] .sig-mag-part circle {
      fill-opacity: 0.94;
      stroke: #E2E8F0;
      stroke-width: 1.4;
      stroke-dasharray: none;
    }
    .sig-rfq-btn {
      padding: 6px 12px;
      border-radius: 999px;
      border: 1px solid ${palette.accent};
      background: transparent;
      color: #F8FAFC;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .sig-rfq-btn.is-added { background: ${palette.accent}; color: #0B1117; }
    .sig-rfq-cart {
      margin-top: 16px;
      padding: 16px;
      border-radius: 16px;
      background: rgba(18, 27, 36, 0.9);
      border: 1px solid rgba(56, 189, 248, 0.25);
    }
    @media (max-width: 840px) { .sig-mag-inner { grid-template-columns: 1fr; } }
    @media (prefers-reduced-motion: reduce) {
      .sig-mag-part { transform: none !important; transition: none !important; }
      .sig-mag-bg-video { display: none !important; }
    }
  `;

  const html = `
    <div class="sig-mag-stage" id="sig-mag-stage">
      ${bgVideoHtml}
      <div class="sig-mag-inner">
        <div class="sig-mag-canvas" id="sig-mag-canvas" data-assembled="false" data-mode="wireframe">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;gap:10px;flex-wrap:wrap;">
            <span style="font-size:11px;font-weight:800;letter-spacing:0.14em;color:${palette.accent};">CAD WIREFRAME ↔ SOLID METALLIC ASSEMBLY</span>
            <button type="button" id="sig-cad-toggle" aria-pressed="false" style="padding:8px 15px;border-radius:999px;background:${palette.accent};color:#0B1117;border:none;font-weight:800;font-size:12px;cursor:pointer;">Switch to Solid Metal</button>
          </div>
          <svg class="sig-mag-svg" viewBox="0 0 540 360" role="img" aria-label="4-Subsystem Precision CAD Magnetic Assembly">
            <defs>
              <linearGradient id="metalGradA" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#94A3B8" />
                <stop offset="50%" stop-color="#F1F5F9" />
                <stop offset="100%" stop-color="#475569" />
              </linearGradient>
              <linearGradient id="metalGradB" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${palette.accent}" />
                <stop offset="100%" stop-color="#1E293B" />
              </linearGradient>
            </defs>
            <!-- CAD Crosshair Datum -->
            <line x1="270" y1="24" x2="270" y2="336" stroke="rgba(148,163,184,0.22)" stroke-dasharray="4 4" />
            <line x1="60" y1="180" x2="480" y2="180" stroke="rgba(148,163,184,0.22)" stroke-dasharray="4 4" />
            <!-- Subsystem 1: Upper Housing Flange -->
            <g class="sig-mag-part sig-mag-part--1">
              <polygon points="270,52 368,108 270,164 172,108" fill="url(#metalGradB)" />
              <circle cx="270" cy="108" r="18" fill="url(#metalGradA)" />
            </g>
            <!-- Subsystem 2: Right Precision Drive Rotor -->
            <g class="sig-mag-part sig-mag-part--2">
              <polygon points="368,108 424,180 326,236 270,164" fill="url(#metalGradA)" />
              <circle cx="352" cy="176" r="12" fill="url(#metalGradB)" />
            </g>
            <!-- Subsystem 3: Left Structural Caliper Arm -->
            <g class="sig-mag-part sig-mag-part--3">
              <polygon points="172,108 270,164 214,236 116,180" fill="url(#metalGradA)" />
              <circle cx="188" cy="176" r="12" fill="url(#metalGradB)" />
            </g>
            <!-- Subsystem 4: Lower Machined Base Manifold -->
            <g class="sig-mag-part sig-mag-part--4">
              <polygon points="270,164 368,220 270,302 172,220" fill="url(#metalGradB)" />
              <polygon points="270,192 318,220 270,256 222,220" fill="url(#metalGradA)" />
            </g>
          </svg>
          ${specPhotoHtml}
        </div>
        <div>
          <span style="font-size:11.5px;font-weight:800;letter-spacing:0.16em;text-transform:uppercase;color:${palette.accent};">Precision Industrial &amp; MIDC Engineering</span>
          <h2 class="sig-kinetic-heading" style="font-size:clamp(28px,4vw,42px);line-height:1.1;margin:10px 0 14px;">${escapeHtml(brief.company)} — Zero-Tolerance Craft</h2>
          <p style="color:#CBD5E1;line-height:1.65;margin:0 0 18px;">Scroll to magnetically assemble all 4 precision CAD subsystems, toggle Blueprint Wireframe ↔ Solid Metal, and add line items to your B2B RFQ Quote Cart.</p>
          <div style="display:grid;gap:10px;margin-bottom:18px;">
            ${services
              .slice(0, 4)
              .map(
                (svc) =>
                  `<div data-sig-tilt style="padding:12px 15px;border-radius:14px;background:rgba(18,27,36,0.92);border:1px solid rgba(148,163,184,0.24);display:flex;justify-content:space-between;align-items:center;gap:10px;"><div><strong style="display:block;">${escapeHtml(svc.title)}</strong>${svc.price ? `<span style="color:${palette.accent};font-weight:800;font-size:13px;">${escapeHtml(svc.price)}</span>` : '<span style="color:#CBD5E1;font-size:12px;">Custom B2B RFQ</span>'}</div><button type="button" class="sig-rfq-btn" data-rfq-title="${escapeHtml(svc.title)}">+ RFQ</button></div>`,
              )
              .join('')}
          </div>
          <div class="sig-rfq-cart">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <strong style="font-size:13px;color:${palette.accent};">B2B RFQ QUOTE CART</strong>
              <span id="sig-rfq-count" style="font-size:12px;color:#CBD5E1;">0 items</span>
            </div>
            <p id="sig-rfq-summary" style="margin:0 0 12px;font-size:13px;color:#CBD5E1;">Tap + RFQ on any capability above to assemble a direct technical quote request.</p>
            <a id="sig-rfq-dispatch" href="${escapeHtml(waHref)}"${waHref.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;padding:12px 22px;border-radius:12px;background:${palette.accent};color:#0B1117;font-weight:800;text-decoration:none;">Request Technical RFQ →</a>
          </div>
        </div>
      </div>
    </div>
  `;

  const script = `
    (function initSplitPartsMagneticAssembly() {
      var stage = document.getElementById('sig-mag-stage');
      var canvas = document.getElementById('sig-mag-canvas');
      var toggle = document.getElementById('sig-cad-toggle');
      var rfqCount = document.getElementById('sig-rfq-count');
      var rfqSummary = document.getElementById('sig-rfq-summary');
      if (!canvas) return;
      function syncAssembly() {
        if (!stage) return;
        var rect = stage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var inZone = rect.top < vh * 0.72 && rect.bottom > vh * 0.12;
        canvas.setAttribute('data-assembled', inZone ? 'true' : 'false');
      }
      window.addEventListener('scroll', syncAssembly, { passive: true });
      syncAssembly();
      if (toggle) {
        toggle.addEventListener('click', function () {
          var isMetal = canvas.getAttribute('data-mode') === 'metal';
          var nextMode = isMetal ? 'wireframe' : 'metal';
          canvas.setAttribute('data-mode', nextMode);
          toggle.setAttribute('aria-pressed', nextMode === 'metal' ? 'true' : 'false');
          toggle.textContent = nextMode === 'metal' ? 'Switch to CAD Blueprint' : 'Switch to Solid Metal';
        });
      }

      var rfqItems = [];
      var rfqBtns = stage ? stage.querySelectorAll('.sig-rfq-btn') : [];
      rfqBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var title = btn.getAttribute('data-rfq-title') || '';
          var idx = rfqItems.indexOf(title);
          if (idx >= 0) {
            rfqItems.splice(idx, 1);
            btn.classList.remove('is-added');
            btn.textContent = '+ RFQ';
          } else {
            rfqItems.push(title);
            btn.classList.add('is-added');
            btn.textContent = 'Added ✓';
          }
          if (rfqCount) rfqCount.textContent = rfqItems.length + ' items';
          if (rfqSummary) {
            rfqSummary.textContent = rfqItems.length > 0
              ? 'Selected for RFQ: ' + rfqItems.join(' · ')
              : 'Tap + RFQ on any capability above to assemble a direct technical quote request.';
          }
        });
      });
    })();
  `;
  return { css, html, script };
}

function buildPortalIrisOrbitStage(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ReturnType<typeof resolvePaletteVars>,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const waHref = resolveWhatsappHref(brief, `${brief.company} flagship consultation`);
  const bgVideoHtml = media.backgroundVideoUrl
    ? `<video class="sig-portal-bg-video" autoplay muted loop playsinline preload="metadata" aria-hidden="true"><source src="${escapeHtml(media.backgroundVideoUrl)}" type="video/mp4" /></video>`
    : '';
  const coverBackdropStyle = media.coverImageUri
    ? `background-image:radial-gradient(circle at 50% 35%,rgba(12,10,16,0.52),rgba(8,8,12,0.86)),url('${escapeHtml(media.coverImageUri)}');background-size:cover;background-position:center;`
    : '';

  const css = `
    .sig-portal-wrap {
      position: relative;
      z-index: 2;
      min-height: 90vh;
      padding: 76px 20px;
      background: var(--corpos-bg, ${palette.bg});
      color: var(--corpos-text, ${palette.text});
      display: flex;
      align-items: center;
      overflow: hidden;
    }
    .sig-portal-frame {
      position: relative;
      max-width: 1140px;
      width: 100%;
      margin: 0 auto;
      border-radius: 32px;
      padding: 54px 34px;
      background: radial-gradient(circle at 50% 35%, var(--corpos-glow, ${palette.glow}), #0D0B12 72%);
      color: #FAF8F5;
      border: 1px solid rgba(212, 168, 83, 0.34);
      clip-path: circle(var(--iris-r, 76%) at 50% 50%);
      transition: clip-path 0.2s ease-out;
      overflow: hidden;
      box-shadow: 0 32px 72px rgba(0, 0, 0, 0.48);
    }
    .sig-portal-bg-video {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.28;
      pointer-events: none;
      z-index: 0;
    }
    .sig-portal-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0.72;
      z-index: 1;
    }
    .sig-portal-content { position: relative; z-index: 3; text-align: center; max-width: 820px; margin: 0 auto; }
    @media (max-width: 768px) { .sig-portal-frame { padding: 34px 20px; } }
    @media (prefers-reduced-motion: reduce) {
      .sig-portal-frame { clip-path: none !important; transition: none !important; }
      .sig-portal-bg-video { display: none !important; }
    }
  `;

  const html = `
    <div class="sig-portal-wrap" id="sig-portal-stage">
      <div class="sig-portal-frame" id="sig-portal-frame" style="--iris-r: 78%;${coverBackdropStyle}">
        ${bgVideoHtml}
        <canvas class="sig-portal-canvas" id="sig-portal-webgl" aria-hidden="true"></canvas>
        <div class="sig-portal-content">
          <span style="font-size:11.5px;font-weight:800;letter-spacing:0.18em;text-transform:uppercase;color:${palette.coverAccent};">Spatial Portal Orbit Stage</span>
          <h2 class="sig-kinetic-heading" style="font-size:clamp(34px,5.4vw,60px);line-height:1.04;margin:12px 0 16px;color:#FAF8F5;">${escapeHtml(brief.company)}</h2>
          <p style="color:#E2DBD2;font-size:16px;line-height:1.68;margin:0 auto 28px;max-width:620px;">Immersive ${escapeHtml(brief.niche)} excellence in ${escapeHtml(brief.city || 'India')} — scroll to expand the luminous spatial iris portal and explore flagship offerings.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:14px;margin-bottom:30px;text-align:left;">
            ${services
              .slice(0, 4)
              .map(
                (svc) =>
                  `<div data-sig-tilt style="padding:17px;border-radius:18px;background:rgba(12,14,22,0.62);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.16);color:#F8FAFC;"><div style="font-weight:700;font-size:15px;">${escapeHtml(svc.title)}</div>${svc.price ? `<div style="color:${palette.coverAccent};font-weight:800;margin-top:6px;">${escapeHtml(svc.price)}</div>` : '<div style="color:#CBD5E1;font-size:12px;margin-top:6px;">Tailored Experience</div>'}</div>`,
              )
              .join('')}
          </div>
          <a href="${escapeHtml(waHref)}"${waHref.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : ''} style="display:inline-block;padding:14px 30px;border-radius:999px;background:${palette.coverAccent};color:#120A07;font-weight:800;text-decoration:none;">Reserve Flagship Slot →</a>
        </div>
      </div>
    </div>
  `;

  const script = `
    (function initPortalIrisOrbitStage() {
      var stage = document.getElementById('sig-portal-stage');
      var frame = document.getElementById('sig-portal-frame');
      var canvas = document.getElementById('sig-portal-webgl');
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function syncIris() {
        if (!stage || !frame || reduceMotion) return;
        var rect = stage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.95)));
        var radius = 34 + progress * 92;
        frame.style.setProperty('--iris-r', radius.toFixed(1) + '%');
      }
      window.addEventListener('scroll', syncIris, { passive: true });
      syncIris();
      if (canvas && !reduceMotion && typeof window.THREE !== 'undefined') {
        try {
          var renderer = new window.THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          var w = frame ? frame.clientWidth : 800;
          var h = frame ? frame.clientHeight : 480;
          renderer.setSize(Math.max(300, w), Math.max(300, h));
          var scene = new window.THREE.Scene();
          var camera = new window.THREE.PerspectiveCamera(48, Math.max(300, w) / Math.max(300, h), 0.1, 100);
          camera.position.z = 4.6;
          var geo = new window.THREE.IcosahedronGeometry(1.55, 1);
          var mat = new window.THREE.MeshBasicMaterial({ color: '${palette.coverAccent}', wireframe: true, transparent: true, opacity: 0.34 });
          var mesh = new window.THREE.Mesh(geo, mat);
          scene.add(mesh);
          var loop = function () {
            mesh.rotation.y += 0.004;
            mesh.rotation.x += 0.002;
            renderer.render(scene, camera);
            window.requestAnimationFrame(loop);
          };
          loop();
        } catch (_err) {
          canvas.style.display = 'none';
        }
      }
    })();
  `;
  return { css, html, script };
}

export function buildSignatureEngineBundle(
  engineIdOrSpec: SignatureEngineId | SignatureEngineSpec,
  brief: SignatureEngineBrief,
  designDna?: Partial<DesignDnaStyle> | Record<string, any> | null,
  extras?: {
    variant?: NicheStyleVariant | null;
    mediaPack?: Partial<AutoMediaPack> | null;
  },
): SignatureEngineBundle {
  const requestedId =
    typeof engineIdOrSpec === 'string' ? engineIdOrSpec : engineIdOrSpec.id;
  const spec =
    SIGNATURE_ENGINES.find((e) => e.id === requestedId) || SIGNATURE_ENGINES[0];
  const variant = extras?.variant || brief.variant || null;
  const palette = resolvePaletteVars(designDna, variant);
  const media = resolveMediaAssets(brief, extras?.mediaPack);
  const services = buildNormalizedServices(brief);

  const fullBookMode =
    spec.id === 'PAGE_FLIP_3D_BOOK' &&
    (brief.fullBookMode === true ||
      (brief.fullBookMode !== false && isFullBookDefaultNiche(brief.niche)));

  const { microDelightsCss, microDelightsScript } = buildUniversalMicroDelights(
    brief,
    palette,
    fullBookMode,
  );

  const model3dPart = buildModel3DStageSnippet({
    model3dUrl: brief.model3dUrl,
    splineUrl: brief.splineUrl,
    company: brief.company,
    niche: brief.niche,
  });
  const videoPart = buildScrollVideoHeroSnippet({
    videoHeroUrl: brief.videoHeroUrl,
    company: brief.company,
  });

  let headScripts = '';
  let standaloneFullBookHtml: string | undefined;
  let core: { css: string; html: string; script: string };

  switch (spec.id) {
    case 'PAGE_FLIP_3D_BOOK': {
      const book = buildPageFlip3DBook(brief, services, palette, fullBookMode, media);
      headScripts = book.headScripts;
      standaloneFullBookHtml = book.standaloneFullBookHtml;
      core = { css: book.css, html: book.html, script: book.script };
      break;
    }
    case 'DIAGONAL_SPLIT_SCISSORS':
      core = buildDiagonalSplitScissors(brief, services, palette, media);
      break;
    case 'STICKY_CURTAIN_ISOMETRIC_25D':
      core = buildStickyCurtainIsometric25D(brief, services, palette, media);
      break;
    case 'HORIZONTAL_CINEMA_REEL':
      core = buildHorizontalCinemaReel(brief, services, palette, media);
      break;
    case 'SPLIT_PARTS_MAGNETIC_ASSEMBLY':
      core = buildSplitPartsMagneticAssembly(brief, services, palette, media);
      break;
    case 'PORTAL_IRIS_ORBIT_STAGE':
    default:
      core = buildPortalIrisOrbitStage(brief, services, palette, media);
      break;
  }

  const combinedHeadScripts = [headScripts, model3dPart.headScripts, videoPart.headScripts]
    .filter(Boolean)
    .join('\n  ');
  const combinedCss = [core.css, model3dPart.css, videoPart.css]
    .filter(Boolean)
    .join('\n');
  const combinedHtml = [videoPart.html, core.html, model3dPart.html]
    .filter(Boolean)
    .join('\n');
  const combinedScript = [core.script, videoPart.script]
    .filter(Boolean)
    .join('\n');

  return {
    engineId: spec.id,
    label: spec.label,
    fullBookMode,
    headScripts: combinedHeadScripts,
    css: combinedCss,
    html: combinedHtml,
    script: combinedScript,
    microDelightsCss,
    microDelightsScript,
    standaloneFullBookHtml,
  };
}

/**
 * Replaces every `<div ... id="corpos-signature-mount" ...>...</div>` block cleanly,
 * supporting arbitrary attributes, classes, and nested fallback `<div>` content so
 * unreplaced mounts or duplicate stages can NEVER happen.
 */
function replaceAllSignatureMountDivs(
  html: string,
  replacement: string,
): { html: string; replaced: boolean } {
  let out = html;
  let replaced = false;
  const openRe = /<div\b[^>]*\bid=["']corpos-signature-mount["'][^>]*>/i;

  let guard = 0;
  while (guard < 8) {
    guard += 1;
    const match = openRe.exec(out);
    if (!match || typeof match.index !== 'number') break;

    const startIdx = match.index;
    const afterOpen = startIdx + match[0].length;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = afterOpen;
    let depth = 1;
    let endIdx = -1;
    let m: RegExpExecArray | null;
    while ((m = tagRe.exec(out)) !== null) {
      if (m[0].toLowerCase().startsWith('</div')) {
        depth -= 1;
        if (depth === 0) {
          endIdx = m.index + m[0].length;
          break;
        }
      } else {
        depth += 1;
      }
    }

    if (endIdx < 0) {
      endIdx = afterOpen;
    }

    const insertVal = replaced ? '' : replacement;
    out = out.slice(0, startIdx) + insertVal + out.slice(endIdx);
    replaced = true;
  }

  return { html: out, replaced };
}

/**
 * Deterministically injects a SignatureEngineBundle into an HTML5 document:
 *  - In Full-Book mode (`bundle.fullBookMode && bundle.standaloneFullBookHtml`), outputs a pure
 *    100vh Standalone Full-Book Experience with ZERO landing-page `<header>`/`<footer>` clutter.
 *  - Injects `headScripts` (StPageFlip / model-viewer / Lenis) + `css` + `microDelightsCss` before `</head>`.
 *  - Replaces ANY `<div ... id="corpos-signature-mount" ...>...</div>` (even with classes/inner content).
 *  - Deduplicates any pre-existing `data-signature-engine` stages AND duplicate external `<script src="...">` tags.
 *  - Injects `script` + `microDelightsScript` cleanly before `</body>`.
 */
export function injectSignatureEngineIntoHtml(
  rawHtml: string,
  bundle: SignatureEngineBundle,
): string {
  let html =
    bundle.fullBookMode && bundle.standaloneFullBookHtml
      ? bundle.standaloneFullBookHtml
      : String(rawHtml || '');
  if (!html.trim()) return html;

  // Deduplicate if an earlier pass already mounted a signature stage
  html = html
    .replace(
      /<style\b[^>]*data-signature-engine-css=[^>]*>[\s\S]*?<\/style>/gi,
      '',
    )
    .replace(
      /<section\b[^>]*id=["']corpos-signature-stage["'][^>]*>[\s\S]*?<\/section>/gi,
      '',
    )
    .replace(
      /<script\b[^>]*data-signature-engine-js=[^>]*>[\s\S]*?<\/script>/gi,
      '',
    );

  const headAddon = [
    bundle.headScripts ? `  ${bundle.headScripts}` : '',
    `<style data-signature-engine-css="${bundle.engineId}">\n${bundle.css}\n${bundle.microDelightsCss}\n</style>`,
  ]
    .filter(Boolean)
    .join('\n');

  if (/<\/head>/i.test(html)) {
    html = html.replace(/<\/head>/i, `\n${headAddon}\n</head>`);
  } else {
    html = `${headAddon}\n${html}`;
  }

  const stageSection = `\n<section id="corpos-signature-stage" data-signature-engine="${bundle.engineId}" aria-label="${escapeHtml(bundle.label)}">\n${bundle.html}\n</section>\n`;

  const mountAttempt = replaceAllSignatureMountDivs(html, stageSection);
  html = mountAttempt.html;

  if (!mountAttempt.replaced) {
    if (/<\/header>/i.test(html)) {
      html = html.replace(/<\/header>/i, `</header>${stageSection}`);
    } else if (/<\/section>/i.test(html)) {
      html = html.replace(/<\/section>/i, `</section>${stageSection}`);
    } else if (/<\/main>/i.test(html)) {
      html = html.replace(/<\/main>/i, `${stageSection}</main>`);
    } else if (/<\/body>/i.test(html)) {
      html = html.replace(/<\/body>/i, `${stageSection}</body>`);
    } else {
      html = `${html}${stageSection}`;
    }
  }

  const scriptBlock = `\n<script data-signature-engine-js="${bundle.engineId}">\n${bundle.script}\n${bundle.microDelightsScript}\n</script>\n`;
  if (/<\/body>/i.test(html)) {
    html = html.replace(/<\/body>/i, `${scriptBlock}</body>`);
  } else {
    html = `${html}${scriptBlock}`;
  }

  return deduplicateExternalScripts(html);
}
