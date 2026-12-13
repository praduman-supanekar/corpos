/**
 * CorpOS Part 18 (v4.22.0) — Architectural Luxury Editorial Engines (`src/agency/signatureEngines.ts`)
 *
 * Pure Node.js ESM, ZERO external npm dependencies, ZERO third-party flipbook/gimmick scripts,
 * ZERO pill buttons (`border-radius: 999px`), ZERO circular/diamond monogram badges, ZERO gold gradients.
 *
 * Ships 4 reliable, museum-grade Architectural Luxury styles:
 *   1. `EDITORIAL_SPLIT_ATELIER`   — Desktop 50/50 sticky full-bleed editorial photography + scrolling hairline ledger + Order Drawer
 *   2. `CINEMATIC_DARK_MONOLITH`   — Full-viewport twilight hero with bottom-left serif headline + obsidian #0D0C0B craft bands + Order Drawer
 *   3. `WARM_IVORY_GALLERY`        — Sunlit architectural ivory #F7F4EE + charcoal #171513 + muted-brass #B08D57 hairlines + uncropped gallery
 *   4. `HORIZONTAL_LOOKBOOK_RAIL`  — Pure CSS `scroll-snap-type: x mandatory` editorial lookbook strip with sharp 1px square ← / → controls
 *
 * Legacy compatibility:
 *   - `PAGE_FLIP_3D_BOOK` (and legacy Part 15–17 IDs) silently route to `EDITORIAL_SPLIT_ATELIER`
 *     (or their nearest architectural successor) so older CLI flags and callers never break.
 *
 * Also supports optional real interactive `<model-viewer>` (.glb/.gltf), Spline 3D iframe embeds,
 * and Lenis scroll-scrubbed video when explicitly supplied via CLI flags.
 */

import type { DesignDnaStyle } from './designDnaCatalog.ts';
import type { NicheStyleVariant } from './nicheCraftPlaybooks.ts';
import type { AutoMediaPack } from './autoMediaEngine.ts';

export type SignatureEngineId =
  | 'EDITORIAL_SPLIT_ATELIER'
  | 'CINEMATIC_DARK_MONOLITH'
  | 'WARM_IVORY_GALLERY'
  | 'HORIZONTAL_LOOKBOOK_RAIL';

export type LegacySignatureEngineId =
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
  idealNiches: string[];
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
  /** @deprecated Part 18 removed flipbook mode; kept optional for type backward compatibility */
  fullBookMode?: boolean;
  /** Optional real 3D `.glb` / `.gltf` model URL rendered via `@google/model-viewer` */
  model3dUrl?: string | null;
  /** Optional real interactive Spline 3D URL (`https://my.spline.design/...` or `https://prod.spline.design/...`) */
  splineUrl?: string | null;
  /** Optional `.mp4` / `.webm` URL for Apple-style Lenis scroll-scrubbed video hero */
  videoHeroUrl?: string | null;
  /** Optional curated luxury skin variant from Niche Craft Playbooks */
  variant?: NicheStyleVariant | null;
  /** Optional Auto Media Pack (Flux AI images / client photos + Pixabay HD video) */
  mediaPack?: Partial<AutoMediaPack> | null;
}

export interface SignatureEngineBundle {
  engineId: SignatureEngineId;
  label: string;
  /** Always false in Part 18 (deprecated book gimmick removed); retained for API shape compatibility */
  fullBookMode: boolean;
  /** Optional external `<script>` CDN tags to inject in `<head>` (only when optional 3D/video flags are passed) */
  headScripts: string;
  css: string;
  html: string;
  script: string;
  microDelightsCss: string;
  microDelightsScript: string;
  /** Complete architectural luxury standalone HTML5 document used by `--no-ai` offline previews */
  standaloneHtml: string;
}

export const MODEL_VIEWER_CDN =
  'https://ajax.googleapis.com/ajax/libs/model-viewer/4.4.0/model-viewer.min.js';
export const LENIS_CDN =
  'https://cdn.jsdelivr.net/npm/lenis@1.3.30/dist/lenis.min.js';

export const DEPRECATED_ENGINE_ALIASES: Record<string, SignatureEngineId> = {
  PAGE_FLIP_3D_BOOK: 'EDITORIAL_SPLIT_ATELIER',
  DIAGONAL_SPLIT_SCISSORS: 'EDITORIAL_SPLIT_ATELIER',
  STICKY_CURTAIN_ISOMETRIC_25D: 'CINEMATIC_DARK_MONOLITH',
  HORIZONTAL_CINEMA_REEL: 'HORIZONTAL_LOOKBOOK_RAIL',
  SPLIT_PARTS_MAGNETIC_ASSEMBLY: 'CINEMATIC_DARK_MONOLITH',
  PORTAL_IRIS_ORBIT_STAGE: 'WARM_IVORY_GALLERY',
};

export const SIGNATURE_ENGINES: SignatureEngineSpec[] = [
  {
    id: 'EDITORIAL_SPLIT_ATELIER',
    label: 'Editorial Split Atelier (50/50 Sticky Photo + Hairline Ledger)',
    category: 'Architectural 50/50 Split + Slide-Over Order Drawer',
    idealNiches: [
      'Fine Dining Restaurant',
      'Boutique Hotel',
      'Hospitality',
      'Luxury Salon & Spa',
      'Fashion Boutique',
      'Jewellery Atelier',
    ],
    description:
      'Michelin-star 50/50 architectural split pairing sticky full-bleed editorial photography on the left with a scrolling typographic ledger, hairline dividers, sharp 0px CTAs, and slide-over Order & WhatsApp checkout drawer.',
    mobile60fps: true,
  },
  {
    id: 'CINEMATIC_DARK_MONOLITH',
    label: 'Cinematic Dark Monolith (Twilight Hero + Obsidian Craft Bands)',
    category: 'Obsidian #0D0C0B Full-Viewport Editorial',
    idealNiches: [
      'Luxury Restaurant',
      'Real Estate & Architecture',
      'Design Studio',
      'MIDC CNC Manufacturing',
      'Strength & Performance Club',
    ],
    description:
      'Full-viewport moody twilight hero with bottom-left architectural serif headline, obsidian #0D0C0B craft sections, open hairline grid, sharp matte-ivory rectangles, and minimalist reservation/order drawer.',
    mobile60fps: true,
  },
  {
    id: 'WARM_IVORY_GALLERY',
    label: 'Warm Ivory Gallery (Sunlit #F7F4EE + Muted Brass Hairlines)',
    category: 'Museum-Grade Sunlit Ivory Exhibition',
    idealNiches: [
      'Specialty Cafe & Bakery',
      'Dental & Medical Clinic',
      'Wellness & Ayurveda',
      'Heritage Brand',
      'Coaching & Academy',
    ],
    description:
      'Sunlit architectural ivory (#F7F4EE) canvas with deep charcoal ink (#171513), museum-grade uncropped photography, understated muted-brass (#B08D57) hairlines, sharp 0px buttons, and calm slide-over enquiry drawer.',
    mobile60fps: true,
  },
  {
    id: 'HORIZONTAL_LOOKBOOK_RAIL',
    label: 'Horizontal Lookbook Rail (Pure CSS Scroll-Snap Editorial Strip)',
    category: 'Zero-Risk CSS Scroll-Snap Gallery',
    idealNiches: [
      'Signature Tasting Menu',
      'Luxury Real Estate Residences',
      'Bridal & Couture Collections',
      'Jewellery Showcase',
      'Industrial Precision Portfolio',
    ],
    description:
      'Pure CSS scroll-snap-type: x mandatory horizontal editorial lookbook with uncropped full-bleed plates, sharp 1px square ← / → controls, numerical plate index, and integrated Order / Private Viewing drawer.',
    mobile60fps: true,
  },
];

export function resolveSignatureEngineId(
  rawEffect?: string | null,
): SignatureEngineId | null {
  const key = String(rawEffect || '').trim().toUpperCase();
  if (!key) return null;
  if (key in DEPRECATED_ENGINE_ALIASES) {
    return DEPRECATED_ENGINE_ALIASES[key];
  }
  const exact = SIGNATURE_ENGINES.find((e) => e.id === key);
  return exact ? exact.id : null;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  const s = String(seed || 'corpos');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function sanitizeSafeMediaUrl(raw?: string | null): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^https:\/\//i.test(s) || /^\/(?!\/)/.test(s)) {
    return s;
  }
  return null;
}

function sanitizeSafeImageUri(raw?: string | null): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (
    /^data:image\/(?:png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i.test(s) ||
    /^https:\/\//i.test(s) ||
    /^\/(?!\/)/.test(s)
  ) {
    return s;
  }
  return null;
}

function sanitizeSafeSplineUrl(raw?: string | null): string | null {
  const s = String(raw || '').trim();
  if (!s) return null;
  if (/^https:\/\/(?:my|prod)\.spline\.design\/[^\s"'<>]+$/i.test(s)) {
    return s;
  }
  return null;
}

/**
 * Deduplicates identical `<script src="...">` tags in an HTML document (case-insensitive URL match)
 * so external libraries are never loaded twice.
 */
export function deduplicateExternalScripts(html: string): string {
  const seen = new Set<string>();
  return String(html || '').replace(
    /<script\b([^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*)>\s*<\/script>/gi,
    (fullMatch, _attrs, srcUrl) => {
      const norm = String(srcUrl || '').trim().toLowerCase();
      if (!norm) return fullMatch;
      if (seen.has(norm)) {
        return '';
      }
      seen.add(norm);
      return fullMatch;
    },
  );
}

interface NormalizedSignatureService {
  title: string;
  price: string;
  numericPrice: number | null;
  desc: string;
}

function normalizeServiceLabel(raw: string): {
  title: string;
  price: string;
  numericPrice: number | null;
} {
  const clean = String(raw || '').trim();
  if (!clean) return { title: 'Signature Offering', price: '', numericPrice: null };
  const priceMatch = clean.match(
    /(?:₹|Rs\.?\s*)([0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?(?:\s*[-–]\s*(?:₹|Rs\.?\s*)?[0-9,]+(?:\.[0-9]+)?(?:\s*(?:L|Cr|K))?)?(?:\s*\/\s*[A-Za-z]+)?)/i,
  );
  if (priceMatch) {
    const rawNum = priceMatch[1].replace(/,/g, '').match(/^([0-9]+(?:\.[0-9]+)?)/);
    const hasMultiplier = /(?:L|Cr|K)/i.test(priceMatch[1]);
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
          'Private Specialist Consultation',
          'Bespoke Curated Selection',
          'Priority Studio Appointment',
        ];

  while (rawList.length < 4) {
    rawList.push(`Curated Offering ${rawList.length + 1}`);
  }

  return rawList.map((item, idx) => {
    const parsed = normalizeServiceLabel(item);
    return {
      title: parsed.title || `Curated Offering ${idx + 1}`,
      price: parsed.price,
      numericPrice: parsed.numericPrice,
      desc: `Prepared in-house${brief.city ? ` in ${brief.city}` : ''} to exacting studio standards.`,
    };
  });
}

function resolveWhatsappDigits(brief: SignatureEngineBrief): string {
  const digits = String(brief.whatsapp || '').replace(/\D+/g, '');
  if (digits.length >= 10) {
    return digits.length === 10 ? `91${digits}` : digits;
  }
  return '';
}

function resolveWhatsappHref(brief: SignatureEngineBrief, label: string): string {
  const normalized = resolveWhatsappDigits(brief);
  if (normalized) {
    const msg = encodeURIComponent(
      `Hello ${brief.company}, I would like to enquire about ${label}.`,
    );
    return `https://wa.me/${normalized}?text=${msg}`;
  }
  return '#contact';
}

function isHospitalityNiche(niche: string): boolean {
  return /hotel|restaurant|cafe|bakery|food|dining|kitchen|thali|sweet|cater|bistro|bar/i.test(
    String(niche || ''),
  );
}

function getNicheShortlist(niche: string): SignatureEngineId[] {
  const n = String(niche || '').toLowerCase();
  if (/cafe|bakery|tea|coffee|wellness|ayurveda|dental|clinic|doctor|hospital|medical|skin|derma|eye|physio/i.test(n)) {
    return ['WARM_IVORY_GALLERY', 'EDITORIAL_SPLIT_ATELIER', 'HORIZONTAL_LOOKBOOK_RAIL'];
  }
  if (/hotel|restaurant|food|dining|kitchen|thali|sweet|cater|salon|spa|beauty|fashion|boutique/i.test(n)) {
    return ['EDITORIAL_SPLIT_ATELIER', 'CINEMATIC_DARK_MONOLITH', 'HORIZONTAL_LOOKBOOK_RAIL'];
  }
  if (/real estate|builder|property|architect|construction|tower|villa|housing|jewel|interior|decor/i.test(n)) {
    return ['HORIZONTAL_LOOKBOOK_RAIL', 'CINEMATIC_DARK_MONOLITH', 'EDITORIAL_SPLIT_ATELIER'];
  }
  if (/midc|factory|cnc|manufactur|engineering|automotive|electronics|hardware|industrial|machin|tech|saas|software|agency|gym|fitness/i.test(n)) {
    return ['CINEMATIC_DARK_MONOLITH', 'HORIZONTAL_LOOKBOOK_RAIL', 'EDITORIAL_SPLIT_ATELIER'];
  }
  return [
    'EDITORIAL_SPLIT_ATELIER',
    'CINEMATIC_DARK_MONOLITH',
    'WARM_IVORY_GALLERY',
    'HORIZONTAL_LOOKBOOK_RAIL',
  ];
}

export function selectSignatureEngineForBrief(
  brief: { company: string; niche: string; services?: string[] },
  explicitEffect?: string | null,
): SignatureEngineSpec {
  const resolved = resolveSignatureEngineId(explicitEffect);
  if (resolved) {
    const exact = SIGNATURE_ENGINES.find((e) => e.id === resolved);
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

interface ArchitecturalPalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  hairline: string;
  hairlineStrong: string;
  accent: string;
  ctaBg: string;
  ctaInk: string;
  ghostBorder: string;
  isLight: boolean;
  displayFont: string;
  bodyFont: string;
  dnaId: string;
}

function resolveArchitecturalPalette(
  engineId: SignatureEngineId,
  designDna?: Partial<DesignDnaStyle> | Record<string, any> | null,
  variant?: NicheStyleVariant | null,
): ArchitecturalPalette {
  const vp = variant?.palette;
  const p = (designDna && (designDna as any).palette) || {};
  const dnaId = variant?.skinId || (designDna as any)?.id || 'ARCHITECTURAL_LUXURY';

  // Enforce disciplined architectural palettes per engine
  if (engineId === 'WARM_IVORY_GALLERY') {
    return {
      bg: '#F7F4EE',
      surface: '#EFEAE0',
      ink: '#171513',
      muted: '#3F3A36',
      hairline: 'rgba(23, 21, 19, 0.14)',
      hairlineStrong: 'rgba(23, 21, 19, 0.34)',
      accent: '#B08D57',
      ctaBg: '#171513',
      ctaInk: '#F7F4EE',
      ghostBorder: 'rgba(23, 21, 19, 0.42)',
      isLight: true,
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      dnaId,
    };
  }

  if (engineId === 'CINEMATIC_DARK_MONOLITH') {
    return {
      bg: '#0D0C0B',
      surface: '#141210',
      ink: '#F4EFE6',
      muted: '#B5AEA4',
      hairline: 'rgba(244, 239, 230, 0.12)',
      hairlineStrong: 'rgba(244, 239, 230, 0.36)',
      accent: '#B08D57',
      ctaBg: '#F4EFE6',
      ctaInk: '#11100E',
      ghostBorder: 'rgba(244, 239, 230, 0.40)',
      isLight: false,
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      dnaId,
    };
  }

  // EDITORIAL_SPLIT_ATELIER & HORIZONTAL_LOOKBOOK_RAIL adapt cleanly to variant light/dark
  const rawBg = vp?.bg || p.bg || '#11100E';
  const isLight = vp
    ? vp.themeMode === 'light'
    : (designDna as any)?.themeMode === 'light' || isLightHexBg(rawBg);

  if (isLight) {
    return {
      bg: '#F7F4EE',
      surface: '#EFEAE0',
      ink: '#171513',
      muted: '#3F3A36',
      hairline: 'rgba(23, 21, 19, 0.14)',
      hairlineStrong: 'rgba(23, 21, 19, 0.36)',
      accent: '#B08D57',
      ctaBg: '#171513',
      ctaInk: '#F7F4EE',
      ghostBorder: 'rgba(23, 21, 19, 0.42)',
      isLight: true,
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      dnaId,
    };
  }

  return {
    bg: '#11100E',
    surface: '#171513',
    ink: '#F4EFE6',
    muted: '#B5AEA4',
    hairline: 'rgba(244, 239, 230, 0.10)',
    hairlineStrong: 'rgba(244, 239, 230, 0.34)',
    accent: '#B08D57',
    ctaBg: '#F4EFE6',
    ctaInk: '#11100E',
    ghostBorder: 'rgba(244, 239, 230, 0.40)',
    isLight: false,
    displayFont: 'Cormorant Garamond',
    bodyFont: 'Plus Jakarta Sans',
    dnaId,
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
 * Minimalist 1px-stroke hairline SVG architectural rule (ZERO circles, ZERO diamonds, ZERO monograms).
 */
function buildHairlineRuleSvg(width = 64): string {
  return `<svg class="sig-hairline-svg" width="${width}" height="2" viewBox="0 0 ${width} 2" fill="none" aria-hidden="true"><line x1="0" y1="1" x2="${width}" y2="1" stroke="currentColor" stroke-width="1" /></svg>`;
}

/**
 * Renders an editorial photography plate: full-bleed edge-to-edge `<img>` (or ambient `<video>`)
 * when media is available, or a quiet architectural tonal studio canvas (never a small boxed photo
 * floating in a brown CSS card).
 */
function renderEditorialPlate(options: {
  imageUri?: string | null;
  videoUrl?: string | null;
  alt: string;
  caption: string;
  plateNumber: string;
  isLight: boolean;
  extraClass?: string;
}): string {
  const safeImg = sanitizeSafeImageUri(options.imageUri);
  const safeVid = sanitizeSafeMediaUrl(options.videoUrl);
  const cls = ['sig-editorial-plate', options.extraClass || ''].filter(Boolean).join(' ');

  let mediaMarkup = '';
  if (safeVid) {
    const posterAttr = safeImg ? ` poster="${escapeHtml(safeImg)}"` : '';
    mediaMarkup = `<video class="sig-plate-media" src="${escapeHtml(safeVid)}"${posterAttr} autoplay muted loop playsinline preload="metadata" aria-label="${escapeHtml(options.alt)}"></video>`;
  } else if (safeImg) {
    mediaMarkup = `<img class="sig-plate-media" src="${escapeHtml(safeImg)}" alt="${escapeHtml(options.alt)}" loading="eager" />`;
  } else {
    // Tonal architectural daylight/twilight study when offline / --no-media
    mediaMarkup = `<div class="sig-plate-tonal ${options.isLight ? 'is-light' : 'is-dark'}" role="img" aria-label="${escapeHtml(options.alt)}">
      <div class="sig-tonal-grid" aria-hidden="true"></div>
      <div class="sig-tonal-index" aria-hidden="true">${escapeHtml(options.plateNumber)}</div>
    </div>`;
  }

  return `<figure class="${cls}">
    <div class="sig-plate-frame">
      ${mediaMarkup}
    </div>
    <figcaption class="sig-plate-caption">
      <span class="sig-plate-num">${escapeHtml(options.plateNumber)}</span>
      <span class="sig-plate-label">${escapeHtml(options.caption)}</span>
    </figcaption>
  </figure>`;
}

/**
 * Builds optional Real Interactive 3D `<model-viewer>` (.glb) and/or Spline 3D iframe block
 * styled with sharp architectural edges (zero chunky rounded boxes).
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
      max-width: 1360px;
      margin: 0 auto;
      padding: 64px clamp(20px, 4vw, 56px);
      display: grid;
      gap: 32px;
      border-top: 1px solid var(--corpos-hairline, rgba(244, 239, 230, 0.12));
    }
    .sig-3d-viewer-card {
      border-radius: 0px;
      overflow: hidden;
      background: var(--corpos-surface, #141210);
      border: 1px solid var(--corpos-hairline, rgba(244, 239, 230, 0.14));
    }
    .sig-3d-viewer-card model-viewer {
      width: 100%;
      height: min(560px, 70vh);
      display: block;
      background: var(--corpos-bg, #0D0C0B);
    }
    .sig-spline-frame {
      width: 100%;
      height: min(560px, 70vh);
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
 * Builds optional Scroll-Scrubbed `<video>` stage powered by Lenis (`lenis@1.3.30`)
 * with sharp architectural framing (ZERO pill badges).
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
      width: 100%;
      overflow: hidden;
      border-bottom: 1px solid var(--corpos-hairline, rgba(244, 239, 230, 0.12));
      background: #0D0C0B;
      min-height: 420px;
    }
    .sig-scroll-video-stage video,
    .sig-scroll-video-stage canvas {
      width: 100%;
      height: min(620px, 76vh);
      object-fit: cover;
      display: block;
    }
    .sig-scroll-video-caption {
      position: absolute;
      left: clamp(20px, 4vw, 56px);
      bottom: 24px;
      padding: 8px 14px;
      border-radius: 0px;
      border: 1px solid rgba(244, 239, 230, 0.32);
      background: rgba(13, 12, 11, 0.74);
      backdrop-filter: blur(8px);
      color: #F4EFE6;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.22em;
      text-transform: uppercase;
    }
  `;

  const html = `
    <div class="sig-scroll-video-stage" id="sig-scroll-video-stage" data-scroll-video-hero="lenis">
      <video id="sig-scroll-video" src="${escapeHtml(safeVideo)}" playsinline muted preload="auto"></video>
      <canvas id="sig-scroll-canvas" aria-hidden="true" style="display:none;"></canvas>
      <span class="sig-scroll-video-caption">${escapeHtml(options.company)} &middot; FILM STUDY</span>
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
      window.addEventListener('scroll', scrubVideoToScroll, { passive: true });
    })();
  `;

  return { headScripts, css, html, script };
}

/**
 * Shared Architectural Luxury foundation CSS + GPU-only IntersectionObserver motion + Order Drawer CSS.
 * Strictly ZERO `border-radius: 999px`, ZERO gold gradients, ZERO circle/diamond badges, ZERO capsule docks.
 */
function buildArchitecturalBaseCss(palette: ArchitecturalPalette): string {
  return `
    :root {
      --corpos-bg: ${palette.bg};
      --corpos-surface: ${palette.surface};
      --corpos-text: ${palette.ink};
      --corpos-muted: ${palette.muted};
      --corpos-accent: ${palette.accent};
      --corpos-hairline: ${palette.hairline};
      --corpos-hairline-strong: ${palette.hairlineStrong};
      --corpos-cta-bg: ${palette.ctaBg};
      --corpos-cta-ink: ${palette.ctaInk};
      --corpos-ghost-border: ${palette.ghostBorder};
      --corpos-font-serif: '${palette.displayFont}', 'Playfair Display', Georgia, serif;
      --corpos-font-sans: '${palette.bodyFont}', -apple-system, BlinkMacSystemFont, sans-serif;
    }

    .sig-arch-root,
    .sig-arch-root * {
      box-sizing: border-box;
    }

    .sig-arch-root {
      background: var(--corpos-bg);
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
      position: relative;
    }

    .sig-scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 2px;
      z-index: 90;
      background: var(--corpos-accent);
      transform-origin: left center;
      transform: scaleX(0);
      pointer-events: none;
    }

    /* Minimal Architectural Top Header — ZERO capsule navbars, ZERO pill buttons */
    .sig-arch-header {
      position: sticky;
      top: 0;
      z-index: 60;
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      padding: 20px clamp(20px, 4vw, 56px);
      background: ${palette.isLight ? 'rgba(247, 244, 238, 0.88)' : 'rgba(13, 12, 11, 0.84)'};
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--corpos-hairline);
      transition: background 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 320ms ease;
    }

    .sig-wordmark {
      display: inline-flex;
      flex-direction: column;
      gap: 4px;
      text-decoration: none;
      color: var(--corpos-text);
    }

    .sig-wordmark-name {
      font-family: var(--corpos-font-serif);
      font-weight: 500;
      font-size: clamp(18px, 2vw, 24px);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      line-height: 1.05;
    }

    .sig-wordmark-sub {
      font-family: var(--corpos-font-sans);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--corpos-muted);
      line-height: 1;
    }

    .sig-hairline-svg {
      display: block;
      color: var(--corpos-accent);
      opacity: 0.72;
    }

    .sig-arch-nav {
      display: flex;
      align-items: center;
      gap: clamp(18px, 2.8vw, 38px);
    }

    .sig-nav-link {
      position: relative;
      display: inline-flex;
      align-items: center;
      padding: 6px 0;
      border: 0;
      border-radius: 0px;
      background: transparent;
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
    }

    .sig-nav-link::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1px;
      background: var(--corpos-text);
      transform: scaleX(0);
      transform-origin: left center;
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-nav-link:hover::after,
    .sig-nav-link:focus-visible::after {
      transform: scaleX(1);
    }

    /* Sharp Architectural Buttons — border-radius: 0px, ZERO gradients */
    .sig-btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 14px 28px;
      border-radius: 0px;
      border: 1px solid var(--corpos-cta-bg);
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      font-family: var(--corpos-font-sans);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: background 280ms cubic-bezier(0.22, 1, 0.36, 1), color 280ms ease, border-color 280ms ease;
    }

    .sig-btn-primary:hover,
    .sig-btn-primary:focus-visible {
      background: transparent;
      color: var(--corpos-text);
      border-color: var(--corpos-ghost-border);
    }

    .sig-btn-ghost {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 14px 28px;
      border-radius: 0px;
      border: 1px solid var(--corpos-ghost-border);
      background: transparent;
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      text-decoration: none;
      cursor: pointer;
      transition: background 280ms cubic-bezier(0.22, 1, 0.36, 1), color 280ms ease, border-color 280ms ease;
    }

    .sig-btn-ghost:hover,
    .sig-btn-ghost:focus-visible {
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      border-color: var(--corpos-cta-bg);
    }

    .sig-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--corpos-muted);
    }

    .sig-display-serif {
      font-family: var(--corpos-font-serif);
      font-weight: 400;
      letter-spacing: 0.02em;
      line-height: 1.06;
      margin: 0;
    }

    /* Full-Bleed Uncropped Editorial Plates */
    .sig-editorial-plate {
      margin: 0;
      width: 100%;
    }

    .sig-plate-frame {
      position: relative;
      width: 100%;
      overflow: hidden;
      background: var(--corpos-surface);
    }

    .sig-plate-media {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-editorial-plate:hover .sig-plate-media {
      transform: scale(1.03);
    }

    .sig-plate-tonal {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 360px;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      padding: 28px;
      transition: transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-editorial-plate:hover .sig-plate-tonal {
      transform: scale(1.03);
    }

    .sig-plate-tonal.is-dark {
      background:
        linear-gradient(155deg, #1E1A16 0%, #12100E 55%, #0A0908 100%);
    }

    .sig-plate-tonal.is-light {
      background:
        linear-gradient(155deg, #EAE3D5 0%, #DFD6C5 55%, #D4C9B6 100%);
    }

    .sig-tonal-grid {
      position: absolute;
      inset: 0;
      background-image:
        linear-gradient(to right, var(--corpos-hairline) 1px, transparent 1px),
        linear-gradient(to bottom, var(--corpos-hairline) 1px, transparent 1px);
      background-size: 64px 64px;
      opacity: 0.45;
    }

    .sig-tonal-index {
      position: relative;
      font-family: var(--corpos-font-serif);
      font-size: clamp(64px, 9vw, 128px);
      font-weight: 400;
      line-height: 0.85;
      letter-spacing: -0.02em;
      color: var(--corpos-text);
      opacity: 0.14;
      user-select: none;
    }

    .sig-plate-caption {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 0;
      border-bottom: 1px solid var(--corpos-hairline);
      font-size: 10px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--corpos-muted);
    }

    /* Hairline Ledger Rows (Open editorial grid — ZERO boxed cards) */
    .sig-ledger-list {
      border-top: 1px solid var(--corpos-hairline);
    }

    .sig-ledger-row {
      display: grid;
      grid-template-columns: 36px 1fr auto;
      align-items: start;
      gap: 18px;
      padding: 24px 0;
      border-bottom: 1px solid var(--corpos-hairline);
      transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 320ms ease;
    }

    .sig-ledger-row:hover {
      transform: translateX(6px);
      border-bottom-color: var(--corpos-hairline-strong);
    }

    .sig-ledger-idx {
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.14em;
      color: var(--corpos-muted);
      padding-top: 5px;
    }

    .sig-ledger-title {
      font-family: var(--corpos-font-serif);
      font-size: clamp(20px, 2.2vw, 26px);
      font-weight: 400;
      line-height: 1.2;
      margin: 0 0 6px;
      color: var(--corpos-text);
    }

    .sig-ledger-desc {
      font-size: 13px;
      color: var(--corpos-muted);
      margin: 0;
      max-width: 52ch;
    }

    .sig-ledger-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 10px;
      text-align: right;
    }

    .sig-ledger-price {
      font-family: var(--corpos-font-sans);
      font-size: 14px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.06em;
      color: var(--corpos-text);
      min-height: 20px;
    }

    .sig-add-btn {
      padding: 8px 14px;
      border-radius: 0px;
      border: 1px solid var(--corpos-ghost-border);
      background: transparent;
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      cursor: pointer;
      transition: background 240ms ease, color 240ms ease, border-color 240ms ease;
    }

    .sig-add-btn:hover,
    .sig-add-btn:focus-visible {
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      border-color: var(--corpos-cta-bg);
    }

    /* Slide-Over Order & Reservation Drawer */
    .sig-drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 95;
      background: rgba(10, 9, 8, 0.56);
      opacity: 0;
      pointer-events: none;
      transition: opacity 360ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-drawer-backdrop.is-open {
      opacity: 1;
      pointer-events: auto;
    }

    .sig-order-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      z-index: 100;
      width: min(440px, 100vw);
      background: var(--corpos-bg);
      color: var(--corpos-text);
      border-left: 1px solid var(--corpos-hairline-strong);
      display: flex;
      flex-direction: column;
      transform: translateX(100%);
      transition: transform 420ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-order-drawer.is-open {
      transform: translateX(0);
    }

    .sig-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24px 28px;
      border-bottom: 1px solid var(--corpos-hairline);
    }

    .sig-drawer-title {
      font-family: var(--corpos-font-serif);
      font-size: 24px;
      font-weight: 400;
      letter-spacing: 0.06em;
      margin: 0;
    }

    .sig-drawer-close {
      width: 36px;
      height: 36px;
      border-radius: 0px;
      border: 1px solid var(--corpos-hairline-strong);
      background: transparent;
      color: var(--corpos-text);
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
    }

    .sig-drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 24px 28px;
    }

    .sig-drawer-empty {
      margin: 0;
      font-size: 13px;
      color: var(--corpos-muted);
      padding: 24px 0;
      border-bottom: 1px solid var(--corpos-hairline);
    }

    .sig-drawer-item {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 12px;
      align-items: center;
      padding: 16px 0;
      border-bottom: 1px solid var(--corpos-hairline);
    }

    .sig-drawer-item-title {
      font-family: var(--corpos-font-serif);
      font-size: 18px;
      margin: 0 0 2px;
    }

    .sig-drawer-item-meta {
      font-size: 12px;
      font-variant-numeric: tabular-nums;
      color: var(--corpos-muted);
    }

    .sig-qty-stepper {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--corpos-hairline-strong);
      border-radius: 0px;
    }

    .sig-qty-dec,
    .sig-qty-inc {
      width: 30px;
      height: 30px;
      border: 0;
      border-radius: 0px;
      background: transparent;
      color: var(--corpos-text);
      font-size: 14px;
      cursor: pointer;
    }

    .sig-qty-val {
      min-width: 28px;
      text-align: center;
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }

    .sig-drawer-foot {
      padding: 24px 28px;
      border-top: 1px solid var(--corpos-hairline);
      display: grid;
      gap: 14px;
    }

    .sig-drawer-total-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      font-size: 12px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }

    .sig-drawer-total-val {
      font-family: var(--corpos-font-serif);
      font-size: 24px;
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.02em;
    }

    .sig-drawer-input {
      width: 100%;
      padding: 12px 14px;
      border-radius: 0px;
      border: 1px solid var(--corpos-hairline-strong);
      background: transparent;
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      font-size: 13px;
    }

    /* GPU-only subtle reveal */
    .sig-reveal {
      opacity: 0;
      transform: translateY(14px);
      transition: opacity 600ms cubic-bezier(0.22, 1, 0.36, 1), transform 600ms cubic-bezier(0.22, 1, 0.36, 1);
    }

    .sig-reveal.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    @media (max-width: 860px) {
      .sig-arch-header {
        flex-wrap: wrap;
        gap: 12px;
      }
      .sig-ledger-row {
        grid-template-columns: 28px 1fr;
      }
      .sig-ledger-right {
        grid-column: 2;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        width: 100%;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .sig-reveal,
      .sig-reveal.is-visible {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }
      .sig-arch-root *,
      .sig-order-drawer,
      .sig-drawer-backdrop {
        transition: none !important;
        animation: none !important;
      }
    }
  `;
}

function renderOrderDrawerHtml(brief: SignatureEngineBrief): string {
  const isDining = isHospitalityNiche(brief.niche);
  const drawerHeading = isDining ? 'Order & Table Slip' : 'Selection & Enquiry';
  const ctaLabel = isDining ? 'Confirm via WhatsApp' : 'Send Enquiry via WhatsApp';
  return `
    <div class="sig-drawer-backdrop" id="sig-drawer-backdrop" aria-hidden="true"></div>
    <aside class="sig-order-drawer" id="sig-order-drawer" aria-label="${escapeHtml(drawerHeading)}" aria-hidden="true">
      <div class="sig-drawer-head">
        <div>
          <span class="sig-eyebrow">${escapeHtml(brief.company)}</span>
          <h2 class="sig-drawer-title">${escapeHtml(drawerHeading)}</h2>
        </div>
        <button type="button" class="sig-drawer-close" id="sig-drawer-close" aria-label="Close drawer">&times;</button>
      </div>
      <div class="sig-drawer-body" id="sig-drawer-items">
        <p class="sig-drawer-empty">Select items from the ledger to build your slip.</p>
      </div>
      <div class="sig-drawer-foot">
        <div class="sig-drawer-total-row">
          <span>Estimated Total</span>
          <span class="sig-drawer-total-val" id="sig-drawer-total">₹0</span>
        </div>
        <input type="text" class="sig-drawer-input" id="sig-drawer-guest" placeholder="Your Name" aria-label="Your Name" />
        <input type="text" class="sig-drawer-input" id="sig-drawer-note" placeholder="${isDining ? 'Table preference or delivery note' : 'Preferred date or project note'}" aria-label="Note" />
        <a class="sig-btn-primary" id="sig-drawer-whatsapp" href="${escapeHtml(resolveWhatsappHref(brief, 'Curated Selection'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(ctaLabel)}</a>
      </div>
    </aside>
  `;
}

function buildInteractiveOrderAndRevealScript(brief: SignatureEngineBrief): string {
  const waDigits = resolveWhatsappDigits(brief);
  const companyEsc = JSON.stringify(String(brief.company || 'Studio'));
  const cityEsc = JSON.stringify(String(brief.city || ''));
  const waEsc = JSON.stringify(waDigits);

  return `
    (function initArchitecturalLuxuryRuntime() {
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // 1. Hairline scroll progress (GPU scaleX only)
      var progressBar = document.querySelector('.sig-scroll-progress');
      if (!progressBar) {
        progressBar = document.createElement('div');
        progressBar.className = 'sig-scroll-progress';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.prepend(progressBar);
      }
      function updateScrollProgress() {
        var docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        var ratio = Math.min(1, Math.max(0, window.scrollY / docH));
        progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }
      window.addEventListener('scroll', updateScrollProgress, { passive: true });
      updateScrollProgress();

      // 2. Subtle IntersectionObserver fade-up reveals (opacity + translateY(14px))
      var reveals = Array.prototype.slice.call(document.querySelectorAll('.sig-reveal'));
      if (reduceMotion || typeof window.IntersectionObserver !== 'function') {
        reveals.forEach(function (el) { el.classList.add('is-visible'); });
      } else {
        var io = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });
        reveals.forEach(function (el) { io.observe(el); });
      }

      // 3. Slide-Over Order Drawer & WhatsApp Checkout (zero invented prices)
      var drawer = document.getElementById('sig-order-drawer');
      var backdrop = document.getElementById('sig-drawer-backdrop');
      var closeBtn = document.getElementById('sig-drawer-close');
      var itemsWrap = document.getElementById('sig-drawer-items');
      var totalEl = document.getElementById('sig-drawer-total');
      var guestInput = document.getElementById('sig-drawer-guest');
      var noteInput = document.getElementById('sig-drawer-note');
      var waLink = document.getElementById('sig-drawer-whatsapp');
      var navCounts = Array.prototype.slice.call(document.querySelectorAll('[data-sig-order-count]'));
      var openTriggers = Array.prototype.slice.call(document.querySelectorAll('[data-sig-open-drawer]'));

      var companyName = ${companyEsc};
      var cityName = ${cityEsc};
      var waNumber = ${waEsc};
      var cart = [];

      function openDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.add('is-open');
        backdrop.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        backdrop.setAttribute('aria-hidden', 'false');
      }

      function closeDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.remove('is-open');
        backdrop.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        backdrop.setAttribute('aria-hidden', 'true');
      }

      openTriggers.forEach(function (btn) {
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          openDrawer();
        });
      });
      if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
      if (backdrop) backdrop.addEventListener('click', closeDrawer);
      document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape') closeDrawer();
      });

      function updateWhatsappHref() {
        if (!waLink) return;
        var lines = cart.map(function (it) {
          var unit = it.priceText ? ' (' + it.priceText + ')' : '';
          return '- ' + it.title + ' x ' + it.qty + unit;
        });
        var numericTotal = cart.reduce(function (sum, it) {
          return sum + (it.numericPrice ? it.numericPrice * it.qty : 0);
        }, 0);
        var guest = guestInput && guestInput.value ? guestInput.value.trim() : '';
        var note = noteInput && noteInput.value ? noteInput.value.trim() : '';
        var msg = 'Hello ' + companyName + (cityName ? ' (' + cityName + ')' : '') + ',\\n';
        if (lines.length > 0) {
          msg += 'Selection:\\n' + lines.join('\\n');
          if (numericTotal > 0) msg += '\\nTotal: ₹' + numericTotal.toLocaleString('en-IN');
        } else {
          msg += 'I would like to make a private reservation / enquiry.';
        }
        if (guest) msg += '\\nGuest: ' + guest;
        if (note) msg += '\\nNote: ' + note;

        if (waNumber) {
          waLink.setAttribute('href', 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(msg));
        } else {
          waLink.setAttribute('href', '#contact');
          waLink.removeAttribute('target');
        }
      }

      function renderCart() {
        var totalQty = cart.reduce(function (sum, it) { return sum + it.qty; }, 0);
        var numericTotal = cart.reduce(function (sum, it) {
          return sum + (it.numericPrice ? it.numericPrice * it.qty : 0);
        }, 0);

        navCounts.forEach(function (el) {
          el.textContent = String(totalQty);
        });

        if (totalEl) {
          totalEl.textContent = '₹' + numericTotal.toLocaleString('en-IN');
        }

        if (itemsWrap) {
          if (cart.length === 0) {
            itemsWrap.innerHTML = '<p class="sig-drawer-empty">Select items from the ledger to build your slip.</p>';
          } else {
            itemsWrap.innerHTML = cart.map(function (it, idx) {
              var meta = it.priceText ? it.priceText : 'By request';
              return '<div class="sig-drawer-item">'
                + '<div>'
                + '<p class="sig-drawer-item-title">' + it.title.replace(/</g, '&lt;') + '</p>'
                + '<span class="sig-drawer-item-meta">' + meta.replace(/</g, '&lt;') + '</span>'
                + '</div>'
                + '<div class="sig-qty-stepper">'
                + '<button type="button" class="sig-qty-dec" data-cart-dec="' + idx + '" aria-label="Decrease quantity">&minus;</button>'
                + '<span class="sig-qty-val">' + it.qty + '</span>'
                + '<button type="button" class="sig-qty-inc" data-cart-inc="' + idx + '" aria-label="Increase quantity">+</button>'
                + '</div>'
                + '</div>';
            }).join('');

            Array.prototype.slice.call(itemsWrap.querySelectorAll('[data-cart-dec]')).forEach(function (b) {
              b.addEventListener('click', function () {
                var i = Number(b.getAttribute('data-cart-dec'));
                if (!cart[i]) return;
                cart[i].qty -= 1;
                if (cart[i].qty <= 0) cart.splice(i, 1);
                renderCart();
              });
            });
            Array.prototype.slice.call(itemsWrap.querySelectorAll('[data-cart-inc]')).forEach(function (b) {
              b.addEventListener('click', function () {
                var i = Number(b.getAttribute('data-cart-inc'));
                if (!cart[i]) return;
                cart[i].qty += 1;
                renderCart();
              });
            });
          }
        }
        updateWhatsappHref();
      }

      Array.prototype.slice.call(document.querySelectorAll('[data-add-title]')).forEach(function (btn) {
        btn.addEventListener('click', function () {
          var title = btn.getAttribute('data-add-title') || '';
          var priceText = btn.getAttribute('data-add-price') || '';
          var rawNum = Number(btn.getAttribute('data-add-num') || '0');
          var numericPrice = isFinite(rawNum) && rawNum > 0 ? rawNum : 0;
          if (!title) return;
          var existing = cart.find(function (it) { return it.title === title; });
          if (existing) {
            existing.qty += 1;
          } else {
            cart.push({ title: title, priceText: priceText, numericPrice: numericPrice, qty: 1 });
          }
          renderCart();
          openDrawer();
        });
      });

      if (guestInput) guestInput.addEventListener('input', updateWhatsappHref);
      if (noteInput) noteInput.addEventListener('input', updateWhatsappHref);
      renderCart();
    })();
  `;
}

function renderLedgerRowsHtml(
  services: NormalizedSignatureService[],
  isDining: boolean,
): string {
  return `
    <div class="sig-ledger-list">
      ${services
        .map((svc, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          const actionLabel = isDining ? '+ Add' : '+ Select';
          return `
            <article class="sig-ledger-row sig-reveal">
              <span class="sig-ledger-idx">${num}</span>
              <div>
                <h3 class="sig-ledger-title">${escapeHtml(svc.title)}</h3>
                <p class="sig-ledger-desc">${escapeHtml(svc.desc)}</p>
              </div>
              <div class="sig-ledger-right">
                <span class="sig-ledger-price">${svc.price ? escapeHtml(svc.price) : '&mdash;'}</span>
                <button
                  type="button"
                  class="sig-add-btn"
                  data-add-title="${escapeHtml(svc.title)}"
                  data-add-price="${escapeHtml(svc.price)}"
                  data-add-num="${svc.numericPrice ?? 0}"
                >${actionLabel}</button>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

// ============================================================================
// STYLE 1: EDITORIAL_SPLIT_ATELIER (50/50 Sticky Photo + Scrolling Ledger)
// ============================================================================
function buildEditorialSplitAtelier(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();

  const css = `
    .sig-split-atelier {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      min-height: calc(100vh - 76px);
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-split-media-col {
      position: sticky;
      top: 76px;
      height: calc(100vh - 76px);
      border-right: 1px solid var(--corpos-hairline);
      overflow: hidden;
    }
    .sig-split-media-col .sig-editorial-plate,
    .sig-split-media-col .sig-plate-frame {
      height: 100%;
    }
    .sig-split-media-col .sig-plate-caption {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      padding: 16px 28px;
      border-bottom: 0;
      border-top: 1px solid rgba(244, 239, 230, 0.16);
      background: ${palette.isLight ? 'rgba(247, 244, 238, 0.88)' : 'rgba(13, 12, 11, 0.72)'};
      backdrop-filter: blur(8px);
    }
    .sig-split-ledger-col {
      padding: clamp(40px, 6vw, 88px) clamp(24px, 5vw, 72px);
      display: flex;
      flex-direction: column;
      gap: 44px;
    }
    .sig-split-intro {
      display: flex;
      flex-direction: column;
      gap: 18px;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-split-headline {
      font-size: clamp(38px, 4.6vw, 64px);
    }
    .sig-split-copy {
      margin: 0;
      font-size: 15px;
      color: var(--corpos-muted);
      max-width: 48ch;
    }
    .sig-split-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      margin-top: 8px;
    }
    .sig-split-secondary-plate .sig-plate-frame {
      aspect-ratio: 16 / 10;
    }
    @media (max-width: 960px) {
      .sig-split-atelier {
        grid-template-columns: 1fr;
      }
      .sig-split-media-col {
        position: relative;
        top: 0;
        height: min(56vh, 460px);
        border-right: 0;
        border-bottom: 1px solid var(--corpos-hairline);
      }
    }
  `;

  const html = `
    <div class="sig-arch-root" data-arch-style="EDITORIAL_SPLIT_ATELIER">
      <div class="sig-split-atelier" id="sig-ledger">
        <div class="sig-split-media-col">
          ${renderEditorialPlate({
            imageUri: media.coverImageUri || media.featureImageUri,
            videoUrl: media.backgroundVideoUrl,
            alt: `${brief.company} — ${brief.niche} editorial study`,
            caption: `${brief.company} · ${brief.city || 'Private Atelier'}`,
            plateNumber: 'PLATE I',
            isLight: palette.isLight,
          })}
        </div>
        <div class="sig-split-ledger-col">
          <div class="sig-split-intro sig-reveal">
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            ${buildHairlineRuleSvg(56)}
            <h2 class="sig-display-serif sig-split-headline">${escapeHtml(brief.company)}</h2>
            <p class="sig-split-copy">
              Curated ${escapeHtml(brief.niche.toLowerCase())}${brief.owner ? ` directed by ${escapeHtml(brief.owner)}` : ''}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}. Unhurried craft, architectural restraint, and transparent offerings.
            </p>
            <div class="sig-split-actions">
              <button type="button" class="sig-btn-primary" data-sig-open-drawer="true">${isDining ? 'Open Order Slip' : 'Open Selection'}</button>
              <a class="sig-btn-ghost" href="${escapeHtml(resolveWhatsappHref(brief, isDining ? 'Table Reservation' : 'Private Consultation'))}">${isDining ? 'Reserve a Table' : 'Private Enquiry'}</a>
            </div>
          </div>

          <div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px;">
              <span class="sig-eyebrow">${isDining ? 'Tasting & Menu Ledger' : 'Curated Offerings Ledger'}</span>
              <span class="sig-eyebrow">01 &mdash; ${String(services.length).padStart(2, '0')}</span>
            </div>
            ${renderLedgerRowsHtml(services, isDining)}
          </div>

          ${
            media.featureImageUri || media.ambianceImageUri
              ? `<div class="sig-split-secondary-plate sig-reveal">
                  ${renderEditorialPlate({
                    imageUri: media.ambianceImageUri || media.featureImageUri,
                    alt: `${brief.company} interior craft study`,
                    caption: 'House Craft & Materiality',
                    plateNumber: 'PLATE II',
                    isLight: palette.isLight,
                  })}
                </div>`
              : ''
          }
        </div>
      </div>
      ${renderOrderDrawerHtml(brief)}
    </div>
  `;

  return {
    css,
    html,
    script: buildInteractiveOrderAndRevealScript(brief),
  };
}

// ============================================================================
// STYLE 2: CINEMATIC_DARK_MONOLITH (Twilight Hero + Obsidian #0D0C0B Bands)
// ============================================================================
function buildCinematicDarkMonolith(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();
  const heroMedia = media.coverImageUri || media.featureImageUri;

  const css = `
    .sig-monolith-hero {
      position: relative;
      min-height: min(88vh, 840px);
      display: flex;
      align-items: flex-end;
      overflow: hidden;
      background: #0D0C0B;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-monolith-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    .sig-monolith-hero:hover .sig-monolith-bg {
      transform: scale(1.03);
    }
    .sig-monolith-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(13, 12, 11, 0.16) 0%, rgba(13, 12, 11, 0.48) 54%, rgba(13, 12, 11, 0.92) 100%);
    }
    .sig-monolith-hero-content {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(48px, 8vw, 96px) clamp(20px, 4vw, 56px);
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
      gap: 32px;
      align-items: end;
    }
    .sig-monolith-headline {
      font-size: clamp(42px, 6.2vw, 84px);
      color: #F4EFE6;
      margin-top: 14px;
    }
    .sig-monolith-meta {
      display: flex;
      flex-direction: column;
      gap: 20px;
      align-items: flex-start;
      border-left: 1px solid rgba(244, 239, 230, 0.18);
      padding-left: 28px;
    }
    .sig-monolith-band {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(56px, 7vw, 104px) clamp(20px, 4vw, 56px);
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-monolith-split {
      display: grid;
      grid-template-columns: minmax(0, 0.42fr) minmax(0, 0.58fr);
      gap: clamp(28px, 5vw, 72px);
      align-items: start;
    }
    .sig-monolith-sticky {
      position: sticky;
      top: 108px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .sig-monolith-wide-plate .sig-plate-frame {
      aspect-ratio: 21 / 9;
    }
    @media (max-width: 900px) {
      .sig-monolith-hero-content,
      .sig-monolith-split {
        grid-template-columns: 1fr;
      }
      .sig-monolith-meta {
        border-left: 0;
        border-top: 1px solid rgba(244, 239, 230, 0.18);
        padding-left: 0;
        padding-top: 20px;
      }
      .sig-monolith-sticky {
        position: static;
      }
    }
  `;

  const heroBgMarkup = media.backgroundVideoUrl
    ? `<video class="sig-monolith-bg" src="${escapeHtml(media.backgroundVideoUrl)}" autoplay muted loop playsinline preload="metadata"></video>`
    : heroMedia
      ? `<img class="sig-monolith-bg" src="${escapeHtml(heroMedia)}" alt="${escapeHtml(brief.company)} twilight architectural atmosphere" />`
      : `<div class="sig-monolith-bg sig-plate-tonal is-dark" aria-hidden="true"><div class="sig-tonal-grid"></div></div>`;

  const html = `
    <div class="sig-arch-root" data-arch-style="CINEMATIC_DARK_MONOLITH">
      <div class="sig-monolith-hero">
        ${heroBgMarkup}
        <div class="sig-monolith-scrim" aria-hidden="true"></div>
        <div class="sig-monolith-hero-content">
          <div class="sig-reveal">
            <span class="sig-eyebrow" style="color:#B5AEA4;">${escapeHtml(subLabel)}</span>
            <h2 class="sig-display-serif sig-monolith-headline">${escapeHtml(brief.company)}</h2>
          </div>
          <div class="sig-monolith-meta sig-reveal">
            ${buildHairlineRuleSvg(48)}
            <p style="margin:0;font-size:14px;color:#B5AEA4;">
              Architectural precision in ${escapeHtml(brief.niche.toLowerCase())}${brief.city ? ` — ${escapeHtml(brief.city)}` : ''}. Private appointments and curated house selections.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <button type="button" class="sig-btn-primary" data-sig-open-drawer="true">${isDining ? 'Order Slip' : 'Begin Enquiry'}</button>
              <a class="sig-btn-ghost" href="#sig-ledger">Explore Ledger</a>
            </div>
          </div>
        </div>
      </div>

      <div class="sig-monolith-band" id="sig-ledger">
        <div class="sig-monolith-split">
          <div class="sig-monolith-sticky sig-reveal">
            <span class="sig-eyebrow">01 / CURATED LEDGER</span>
            ${buildHairlineRuleSvg(56)}
            <h3 class="sig-display-serif" style="font-size:clamp(30px,3.6vw,48px);">House Specifications &amp; Offerings</h3>
            <p style="margin:0;font-size:14px;color:var(--corpos-muted);">
              Every commission and tasting is prepared directly by ${escapeHtml(brief.owner || brief.company)} with verified material provenance.
            </p>
          </div>
          <div>
            ${renderLedgerRowsHtml(services, isDining)}
          </div>
        </div>
      </div>

      <div class="sig-monolith-band sig-monolith-wide-plate sig-reveal">
        ${renderEditorialPlate({
          imageUri: media.ambianceImageUri || media.featureImageUri || media.coverImageUri,
          alt: `${brief.company} craft detail`,
          caption: `${brief.company} · Architectural Study`,
          plateNumber: 'PLATE II',
          isLight: false,
        })}
      </div>

      ${renderOrderDrawerHtml(brief)}
    </div>
  `;

  return {
    css,
    html,
    script: buildInteractiveOrderAndRevealScript(brief),
  };
}

// ============================================================================
// STYLE 3: WARM_IVORY_GALLERY (Sunlit #F7F4EE + Charcoal #171513 + Brass Hairlines)
// ============================================================================
function buildWarmIvoryGallery(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();

  const css = `
    .sig-ivory-wrap {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(48px, 7vw, 96px) clamp(20px, 4vw, 56px);
    }
    .sig-ivory-masthead {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
      gap: clamp(28px, 5vw, 72px);
      align-items: end;
      padding-bottom: 48px;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-ivory-headline {
      font-size: clamp(40px, 5.4vw, 76px);
      margin-top: 16px;
    }
    .sig-ivory-gallery-grid {
      display: grid;
      grid-template-columns: 1.35fr 0.65fr;
      gap: 28px;
      padding: 48px 0;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-ivory-gallery-grid .sig-plate-frame {
      aspect-ratio: 16 / 10;
    }
    .sig-ivory-tall .sig-plate-frame {
      aspect-ratio: 4 / 5;
      height: 100%;
    }
    .sig-ivory-ledger-section {
      padding-top: 56px;
      display: grid;
      grid-template-columns: minmax(0, 0.36fr) minmax(0, 0.64fr);
      gap: clamp(28px, 5vw, 72px);
    }
    .sig-ivory-aside {
      position: sticky;
      top: 108px;
      align-self: start;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    @media (max-width: 900px) {
      .sig-ivory-masthead,
      .sig-ivory-gallery-grid,
      .sig-ivory-ledger-section {
        grid-template-columns: 1fr;
      }
      .sig-ivory-aside {
        position: static;
      }
    }
  `;

  const html = `
    <div class="sig-arch-root" data-arch-style="WARM_IVORY_GALLERY">
      <div class="sig-ivory-wrap">
        <div class="sig-ivory-masthead sig-reveal">
          <div>
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            <h2 class="sig-display-serif sig-ivory-headline">${escapeHtml(brief.company)}</h2>
          </div>
          <div style="display:flex;flex-direction:column;gap:20px;align-items:flex-start;">
            ${buildHairlineRuleSvg(64)}
            <p style="margin:0;font-size:15px;color:var(--corpos-muted);">
              Sunlit stillness and deliberate ${escapeHtml(brief.niche.toLowerCase())} craft${brief.owner ? ` curated by ${escapeHtml(brief.owner)}` : ''}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <button type="button" class="sig-btn-primary" data-sig-open-drawer="true">${isDining ? 'Build Order Slip' : 'Request Appointment'}</button>
              <a class="sig-btn-ghost" href="#sig-ledger">View Index</a>
            </div>
          </div>
        </div>

        <div class="sig-ivory-gallery-grid sig-reveal">
          ${renderEditorialPlate({
            imageUri: media.coverImageUri || media.featureImageUri,
            videoUrl: media.backgroundVideoUrl,
            alt: `${brief.company} primary gallery plate`,
            caption: `${brief.company} · Daylight Exhibition`,
            plateNumber: 'FIG. 01',
            isLight: true,
          })}
          ${renderEditorialPlate({
            imageUri: media.ambianceImageUri || media.featureImageUri,
            alt: `${brief.company} detail study`,
            caption: `${brief.city || 'Atelier'} · Material Study`,
            plateNumber: 'FIG. 02',
            isLight: true,
            extraClass: 'sig-ivory-tall',
          })}
        </div>

        <div class="sig-ivory-ledger-section" id="sig-ledger">
          <div class="sig-ivory-aside sig-reveal">
            <span class="sig-eyebrow">EXHIBITION INDEX</span>
            ${buildHairlineRuleSvg(48)}
            <h3 class="sig-display-serif" style="font-size:clamp(28px,3.2vw,42px);">${isDining ? 'House Menu' : 'Services & Tariffs'}</h3>
            <p style="margin:0;font-size:13px;color:var(--corpos-muted);">
              Select any offering to assemble a direct WhatsApp slip with zero hidden charges.
            </p>
          </div>
          <div>
            ${renderLedgerRowsHtml(services, isDining)}
          </div>
        </div>
      </div>
      ${renderOrderDrawerHtml(brief)}
    </div>
  `;

  return {
    css,
    html,
    script: buildInteractiveOrderAndRevealScript(brief),
  };
}

// ============================================================================
// STYLE 4: HORIZONTAL_LOOKBOOK_RAIL (Pure CSS Scroll-Snap + 1px Square Controls)
// ============================================================================
function buildHorizontalLookbookRail(
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();
  const platePool = [
    media.coverImageUri,
    media.featureImageUri,
    media.ambianceImageUri,
  ];

  const css = `
    .sig-lookbook-wrap {
      padding: clamp(44px, 6vw, 84px) 0;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-lookbook-head {
      max-width: 1360px;
      margin: 0 auto 36px;
      padding: 0 clamp(20px, 4vw, 56px);
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 24px;
    }
    .sig-lookbook-controls {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .sig-rail-arrow {
      width: 44px;
      height: 44px;
      border-radius: 0px;
      border: 1px solid var(--corpos-hairline-strong);
      background: transparent;
      color: var(--corpos-text);
      font-size: 16px;
      line-height: 1;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background 240ms ease, color 240ms ease, border-color 240ms ease;
    }
    .sig-rail-arrow:hover,
    .sig-rail-arrow:focus-visible {
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      border-color: var(--corpos-cta-bg);
    }
    .sig-lookbook-track {
      display: flex;
      gap: 28px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      scroll-behavior: smooth;
      padding: 0 clamp(20px, 4vw, 56px) 24px;
      scrollbar-width: none;
    }
    .sig-lookbook-track::-webkit-scrollbar {
      display: none;
    }
    .sig-lookbook-slide {
      flex: 0 0 min(74vw, 540px);
      scroll-snap-align: start;
      display: flex;
      flex-direction: column;
      gap: 18px;
      border-top: 1px solid var(--corpos-hairline);
      padding-top: 18px;
    }
    .sig-lookbook-slide .sig-plate-frame {
      aspect-ratio: 4 / 3;
    }
    .sig-slide-meta {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
    }
    .sig-slide-title {
      font-family: var(--corpos-font-serif);
      font-size: clamp(22px, 2.4vw, 30px);
      font-weight: 400;
      margin: 0;
    }
    .sig-slide-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding-top: 14px;
      border-top: 1px solid var(--corpos-hairline);
    }
  `;

  const slidesHtml = services
    .map((svc, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const total = String(services.length).padStart(2, '0');
      const img = platePool[idx % platePool.length] || null;
      return `
        <article class="sig-lookbook-slide sig-reveal">
          ${renderEditorialPlate({
            imageUri: img,
            videoUrl: idx === 0 ? media.backgroundVideoUrl : null,
            alt: `${svc.title} — ${brief.company}`,
            caption: `${brief.company} · Collection ${num}`,
            plateNumber: `${num} / ${total}`,
            isLight: palette.isLight,
          })}
          <div class="sig-slide-meta">
            <h3 class="sig-slide-title">${escapeHtml(svc.title)}</h3>
            <span class="sig-ledger-price">${svc.price ? escapeHtml(svc.price) : '&mdash;'}</span>
          </div>
          <p class="sig-ledger-desc">${escapeHtml(svc.desc)}</p>
          <div class="sig-slide-foot">
            <span class="sig-eyebrow">PLATE ${num}</span>
            <button
              type="button"
              class="sig-add-btn"
              data-add-title="${escapeHtml(svc.title)}"
              data-add-price="${escapeHtml(svc.price)}"
              data-add-num="${svc.numericPrice ?? 0}"
            >${isDining ? '+ Add to Slip' : '+ Add to Enquiry'}</button>
          </div>
        </article>
      `;
    })
    .join('');

  const html = `
    <div class="sig-arch-root" data-arch-style="HORIZONTAL_LOOKBOOK_RAIL">
      <div class="sig-lookbook-wrap" id="sig-ledger">
        <div class="sig-lookbook-head sig-reveal">
          <div>
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            ${buildHairlineRuleSvg(56)}
            <h2 class="sig-display-serif" style="font-size:clamp(36px,4.8vw,64px);margin-top:12px;">${escapeHtml(brief.company)}</h2>
          </div>
          <div class="sig-lookbook-controls" aria-label="Lookbook navigation">
            <button type="button" class="sig-rail-arrow" id="sig-rail-prev" aria-label="Previous plate">&larr;</button>
            <button type="button" class="sig-rail-arrow" id="sig-rail-next" aria-label="Next plate">&rarr;</button>
            <button type="button" class="sig-btn-primary" data-sig-open-drawer="true">${isDining ? 'Order Slip' : 'Enquiry Slip'}</button>
          </div>
        </div>
        <div class="sig-lookbook-track" id="sig-lookbook-track" tabindex="0" aria-label="Horizontal editorial lookbook">
          ${slidesHtml}
        </div>
      </div>
      ${renderOrderDrawerHtml(brief)}
    </div>
  `;

  const railScript = `
    (function initLookbookRail() {
      var track = document.getElementById('sig-lookbook-track');
      var prev = document.getElementById('sig-rail-prev');
      var next = document.getElementById('sig-rail-next');
      if (!track) return;
      function stepBy(dir) {
        var delta = Math.max(320, Math.round(track.clientWidth * 0.65));
        track.scrollBy({ left: dir * delta, behavior: 'smooth' });
      }
      if (prev) prev.addEventListener('click', function () { stepBy(-1); });
      if (next) next.addEventListener('click', function () { stepBy(1); });
    })();
  `;

  return {
    css,
    html,
    script: `${buildInteractiveOrderAndRevealScript(brief)}\n${railScript}`,
  };
}

/**
 * Builds a complete, standalone Architectural Luxury HTML5 page (used in `--no-ai` offline mode)
 * with a single minimal top header, pure serif wordmark, borderless tracked nav links,
 * sharp 0px CTAs, subtle reservation form, and zero redundant chrome.
 */
function buildStandaloneArchitecturalDocument(
  spec: SignatureEngineSpec,
  brief: SignatureEngineBrief,
  services: NormalizedSignatureService[],
  palette: ArchitecturalPalette,
): string {
  const isDining = isHospitalityNiche(brief.niche);
  const locationSub = brief.city
    ? brief.city.toUpperCase()
    : brief.niche.toUpperCase();
  const waHref = resolveWhatsappHref(
    brief,
    isDining ? 'Table Reservation' : 'Private Consultation',
  );

  return `<!DOCTYPE html>
<html lang="en" data-design-dna="${escapeHtml(palette.dnaId)}" data-arch-engine="${spec.id}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(brief.company)} — ${escapeHtml(brief.niche)}${brief.city ? `, ${escapeHtml(brief.city)}` : ''}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --corpos-bg: ${palette.bg};
      --corpos-surface: ${palette.surface};
      --corpos-accent: ${palette.accent};
      --corpos-text: ${palette.ink};
      --corpos-muted: ${palette.muted};
    }
    html, body {
      margin: 0;
      padding: 0;
      background: ${palette.bg};
      color: ${palette.ink};
      font-family: '${palette.bodyFont}', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .sig-contact-band {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(56px, 7vw, 96px) clamp(20px, 4vw, 56px);
      display: grid;
      grid-template-columns: minmax(0, 0.45fr) minmax(0, 0.55fr);
      gap: clamp(28px, 5vw, 72px);
      border-bottom: 1px solid ${palette.hairline};
    }
    .sig-contact-form {
      display: grid;
      gap: 16px;
    }
    .sig-contact-form input,
    .sig-contact-form select {
      width: 100%;
      padding: 14px 16px;
      border-radius: 0px;
      border: 1px solid ${palette.hairlineStrong};
      background: transparent;
      color: ${palette.ink};
      font-family: inherit;
      font-size: 13px;
    }
    .sig-arch-footer {
      max-width: 1360px;
      margin: 0 auto;
      padding: 32px clamp(20px, 4vw, 56px) 56px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      font-size: 11px;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: ${palette.muted};
    }
    @media (max-width: 860px) {
      .sig-contact-band {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <header class="sig-arch-header" id="top">
    <a class="sig-wordmark" href="#top" aria-label="${escapeHtml(brief.company)}">
      <span class="sig-wordmark-name">${escapeHtml(brief.company)}</span>
      <span class="sig-wordmark-sub">${escapeHtml(locationSub)}</span>
    </a>
    <nav class="sig-arch-nav" aria-label="Primary navigation">
      <a class="sig-nav-link" href="#sig-ledger">${isDining ? 'Menu' : 'Offerings'}</a>
      <a class="sig-nav-link" href="#contact">${isDining ? 'Reserve' : 'Enquire'}</a>
      <button type="button" class="sig-nav-link" data-sig-open-drawer="true">Order (<span data-sig-order-count>0</span>)</button>
    </nav>
  </header>

  <main>
    <div id="corpos-signature-mount"></div>

    <section class="sig-contact-band" id="contact">
      <div class="sig-reveal">
        <span class="sig-eyebrow">${isDining ? 'PRIVATE RESERVATIONS' : 'PRIVATE APPOINTMENTS'}</span>
        <h2 class="sig-display-serif" style="font-size:clamp(30px,3.8vw,48px);margin:14px 0 16px;">${isDining ? 'Reserve Your Table' : 'Arrange a Consultation'}</h2>
        <p style="margin:0 0 24px;font-size:14px;color:${palette.muted};max-width:44ch;">
          Direct confirmation with ${escapeHtml(brief.owner || brief.company)}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}.
        </p>
        <a class="sig-btn-ghost" href="${escapeHtml(waHref)}">Direct WhatsApp Desk</a>
      </div>
      <form class="sig-contact-form sig-reveal" id="sig-reservation-form">
        <input type="text" name="name" placeholder="Full Name" required />
        <input type="tel" name="phone" placeholder="WhatsApp / Telephone" required />
        <select name="service" aria-label="Select offering">
          ${services.map((s) => `<option value="${escapeHtml(s.title)}">${escapeHtml(s.title)}${s.price ? ` (${escapeHtml(s.price)})` : ''}</option>`).join('')}
        </select>
        <button type="submit" class="sig-btn-primary">${isDining ? 'Confirm Table Request' : 'Request Private Slot'}</button>
        <p id="sig-reservation-status" style="margin:0;font-size:12px;letter-spacing:0.1em;color:${palette.accent};" aria-live="polite"></p>
      </form>
    </section>
  </main>

  <footer class="sig-arch-footer">
    <span>&copy; ${new Date().getFullYear()} ${escapeHtml(brief.company)}</span>
    <span>${escapeHtml(brief.city || brief.niche)}</span>
  </footer>

  <script>
    (function () {
      var form = document.getElementById('sig-reservation-form');
      var status = document.getElementById('sig-reservation-status');
      if (form && status) {
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          status.textContent = 'REQUEST RECEIVED — OUR CONCIERGE WILL CONFIRM SHORTLY.';
        });
      }
    })();
  </script>
</body>
</html>`;
}

export function buildSignatureEngineBundle(
  engineIdOrSpec: SignatureEngineId | LegacySignatureEngineId | SignatureEngineSpec | string,
  brief: SignatureEngineBrief,
  designDna?: Partial<DesignDnaStyle> | Record<string, any> | null,
  extras?: {
    variant?: NicheStyleVariant | null;
    mediaPack?: Partial<AutoMediaPack> | null;
  },
): SignatureEngineBundle {
  const rawId =
    typeof engineIdOrSpec === 'string' ? engineIdOrSpec : engineIdOrSpec.id;
  const resolvedId = resolveSignatureEngineId(rawId) || 'EDITORIAL_SPLIT_ATELIER';
  const spec =
    SIGNATURE_ENGINES.find((e) => e.id === resolvedId) || SIGNATURE_ENGINES[0];

  const variant = extras?.variant || brief.variant || null;
  const palette = resolveArchitecturalPalette(spec.id, designDna, variant);
  const media = resolveMediaAssets(brief, extras?.mediaPack);
  const services = buildNormalizedServices(brief);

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

  let core: { css: string; html: string; script: string };
  switch (spec.id) {
    case 'CINEMATIC_DARK_MONOLITH':
      core = buildCinematicDarkMonolith(brief, services, palette, media);
      break;
    case 'WARM_IVORY_GALLERY':
      core = buildWarmIvoryGallery(brief, services, palette, media);
      break;
    case 'HORIZONTAL_LOOKBOOK_RAIL':
      core = buildHorizontalLookbookRail(brief, services, palette, media);
      break;
    case 'EDITORIAL_SPLIT_ATELIER':
    default:
      core = buildEditorialSplitAtelier(brief, services, palette, media);
      break;
  }

  const microDelightsCss = buildArchitecturalBaseCss(palette);
  const microDelightsScript = '';

  const combinedHeadScripts = [model3dPart.headScripts, videoPart.headScripts]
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

  const standaloneHtml = buildStandaloneArchitecturalDocument(
    spec,
    brief,
    services,
    palette,
  );

  return {
    engineId: spec.id,
    label: spec.label,
    fullBookMode: false,
    headScripts: combinedHeadScripts,
    css: combinedCss,
    html: combinedHtml,
    script: combinedScript,
    microDelightsCss,
    microDelightsScript,
    standaloneHtml,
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
 *  - Injects optional `headScripts` (model-viewer / Lenis) + `css` + `microDelightsCss` before `</head>`.
 *  - Replaces ANY `<div ... id="corpos-signature-mount" ...>...</div>` (even with classes/inner content).
 *  - Deduplicates any pre-existing `data-signature-engine` stages AND duplicate external `<script src="...">` tags.
 *  - Injects `script` + `microDelightsScript` cleanly before `</body>`.
 */
export function injectSignatureEngineIntoHtml(
  rawHtml: string,
  bundle: SignatureEngineBundle,
): string {
  let html = String(rawHtml || '');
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
    `<style data-signature-engine-css="${bundle.engineId}">\n${bundle.microDelightsCss}\n${bundle.css}\n</style>`,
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
