/**
 * CorpOS Part 19 (v4.23.0) — Architectural Luxury Editorial Engines (`src/agency/signatureEngines.ts`)
 *
 * Pure Node.js ESM, ZERO external npm dependencies, ZERO third-party flipbook/gimmick scripts,
 * ZERO pill buttons (`border-radius: 999px`), ZERO circular/diamond monogram badges, ZERO gold gradients,
 * ZERO empty media boxes, ZERO duplicate menus, and ZERO auto-hijacking cart drawers.
 *
 * Ships 4 reliable, museum-grade Architectural Luxury styles:
 *   1. `EDITORIAL_SPLIT_ATELIER`   — Desktop 50/50 sticky full-bleed editorial photography (collapses cleanly when no photo) + hairline ledger + non-hijacking inline steppers
 *   2. `CINEMATIC_DARK_MONOLITH`   — Full-viewport twilight hero with bottom-left serif headline + obsidian #0D0C0B craft bands + Order Drawer
 *   3. `WARM_IVORY_GALLERY`        — Sunlit architectural ivory #F7F4EE + charcoal #171513 + muted-brass #B08D57 hairlines + uncropped gallery
 *   4. `HORIZONTAL_LOOKBOOK_RAIL`  — Pure CSS `scroll-snap-type: x mandatory` editorial lookbook strip with sharp 1px square ← / → controls
 *
 * Legacy compatibility:
 *   - `PAGE_FLIP_3D_BOOK` (and legacy Part 15–17 IDs) silently route to `EDITORIAL_SPLIT_ATELIER`
 *     (or their nearest architectural successor) so older CLI flags and callers never break.
 */

import type { DesignDnaStyle } from './designDnaCatalog.ts';
import type { NicheStyleVariant } from './nicheCraftPlaybooks.ts';
import type { AutoMediaPack } from './autoMediaEngine.ts';
import {
  partitionServicesByPricing,
  stripDuplicateMenuSectionsBeforeMount,
  type FeatureHighlightItem,
  type PricedServiceItem,
} from './websiteQualityContract.ts';
import {
  WEB3FORMS_SUBMIT_ENDPOINT,
  buildWeb3FormsHiddenFieldsHtml,
  sanitizeWeb3FormsAccessKey,
} from './r2MediaHosting.ts';
import { CRAFT_SKILLS_SHARED_CSS } from './craftDesignSkills.ts';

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
  /** Optional public-safe Web3Forms access key for live static form delivery */
  formAccessKey?: string | null;
}

export interface SignatureEngineBundle {
  engineId: SignatureEngineId;
  label: string;
  /** Always false in Part 18+ (deprecated book gimmick removed); retained for API shape compatibility */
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
    category: 'Architectural 50/50 Split + Inline Stepper & Order Drawer',
    idealNiches: [
      'Fine Dining Restaurant',
      'Boutique Hotel',
      'Hospitality',
      'Luxury Salon & Spa',
      'Fashion Boutique',
      'Jewellery Atelier',
    ],
    description:
      'Michelin-star 50/50 architectural split pairing sticky full-bleed editorial photography on the left with a scrolling typographic ledger, hairline dividers, sharp 0px CTAs, non-hijacking inline steppers, and slide-over Order & WhatsApp checkout drawer.',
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

function buildHairlineRuleSvg(width = 64): string {
  return `<svg class="sig-hairline-svg" width="${width}" height="2" viewBox="0 0 ${width} 2" fill="none" aria-hidden="true"><line x1="0" y1="1" x2="${width}" y2="1" stroke="currentColor" stroke-width="1" /></svg>`;
}

/**
 * Renders an editorial photography plate ONLY when a verified `<img>` (`src` non-empty)
 * or `<video>` actually exists. Collapses cleanly to `""` when no media exists —
 * ZERO empty dark rectangles or placeholder boxes!
 */
function renderEditorialPlate(options: {
  imageUri?: string | null;
  videoUrl?: string | null;
  alt: string;
  caption: string;
  plateNumber: string;
  extraClass?: string;
}): string {
  const safeImg = sanitizeSafeImageUri(options.imageUri);
  const safeVid = sanitizeSafeMediaUrl(options.videoUrl);
  if (!safeImg && !safeVid) {
    return '';
  }

  const cls = ['sig-editorial-plate', options.extraClass || ''].filter(Boolean).join(' ');
  const mediaMarkup = safeVid
    ? `<video class="sig-plate-media" src="${escapeHtml(safeVid)}"${safeImg ? ` poster="${escapeHtml(safeImg)}"` : ''} autoplay muted loop playsinline preload="metadata" aria-label="${escapeHtml(options.alt)}"></video>`
    : `<img class="sig-plate-media" src="${escapeHtml(safeImg!)}" alt="${escapeHtml(options.alt)}" loading="eager" />`;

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
 * Shared Architectural Luxury CSS + Part 19 Mobile-First Discipline:
 *  - Compact single-row sticky header (<= 64px on mobile, `flex-wrap: nowrap`) + mobile nav drawer
 *  - `scroll-margin-top: 84px` on all `section[id], [id]`
 *  - `overflow-x: clip` for zero horizontal overflow on 360px–430px viewports
 *  - Inline `− 1 +` stepper & slim bottom summary bar (`#sig-order-bar`)
 *  - ZERO `border-radius: 999px`, ZERO gold gradients, ZERO circle/diamond badges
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

    html, body {
      overflow-x: clip;
    }

    section[id],
    div[id],
    [id] {
      scroll-margin-top: 84px;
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
      overflow-x: clip;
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

    /* Compact Single-Row Architectural Sticky Header */
    .sig-arch-header {
      position: sticky;
      top: 0;
      z-index: 60;
      width: 100%;
      min-height: 64px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: nowrap;
      gap: 20px;
      padding: 14px clamp(16px, 4vw, 56px);
      background: ${palette.isLight ? 'rgba(247, 244, 238, 0.92)' : 'rgba(13, 12, 11, 0.90)'};
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--corpos-hairline);
    }

    .sig-wordmark {
      display: inline-flex;
      flex-direction: column;
      gap: 3px;
      min-width: 0;
      text-decoration: none;
      color: var(--corpos-text);
    }

    .sig-wordmark-name {
      font-family: var(--corpos-font-serif);
      font-weight: 500;
      font-size: clamp(16px, 2vw, 23px);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      line-height: 1.05;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .sig-wordmark-sub {
      font-family: var(--corpos-font-sans);
      font-size: 10px;
      font-weight: 500;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: var(--corpos-muted);
      line-height: 1;
      white-space: nowrap;
    }

    .sig-hairline-svg {
      display: block;
      color: var(--corpos-accent);
      opacity: 0.72;
    }

    .sig-header-actions {
      display: flex;
      align-items: center;
      gap: clamp(14px, 2.4vw, 32px);
      flex-shrink: 0;
    }

    .sig-arch-nav {
      display: flex;
      align-items: center;
      gap: clamp(16px, 2.4vw, 34px);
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
      white-space: nowrap;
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
      transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-nav-link:hover::after,
    .sig-nav-link:focus-visible::after {
      transform: scaleX(1);
    }

    .sig-mobile-nav-toggle {
      display: none;
      align-items: center;
      justify-content: center;
      padding: 6px 10px;
      min-height: 36px;
      border-radius: 0px;
      border: 1px solid var(--corpos-hairline-strong);
      background: transparent;
      color: var(--corpos-text);
      font-family: var(--corpos-font-sans);
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      cursor: pointer;
    }

    .sig-mobile-nav-drawer {
      position: fixed;
      top: 60px;
      left: 0;
      right: 0;
      z-index: 59;
      background: var(--corpos-bg);
      border-bottom: 1px solid var(--corpos-hairline-strong);
      padding: 18px 20px 24px;
      display: none;
      flex-direction: column;
      gap: 14px;
    }

    .sig-mobile-nav-drawer.is-open {
      display: flex;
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
      transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1), color 180ms cubic-bezier(0.23, 1, 0.32, 1), border-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-btn-primary:hover,
    .sig-btn-primary:focus-visible {
      background: transparent;
      color: var(--corpos-text);
      border-color: var(--corpos-ghost-border);
    }

    .sig-btn-primary:active {
      transform: scale(0.97);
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
      transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1), color 180ms cubic-bezier(0.23, 1, 0.32, 1), border-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-btn-ghost:active {
      transform: scale(0.97);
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

    /* Full-Bleed Uncropped Editorial Plates (rendered ONLY when real media exists) */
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
      transition: transform 420ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-editorial-plate:hover .sig-plate-media {
      transform: scale(1.03);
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

    /* Hairline Ledger Rows (Priced Orderable Items Only) */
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
      transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1), border-color 200ms cubic-bezier(0.23, 1, 0.32, 1);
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
      max-width: 54ch;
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
    }

    .sig-item-action {
      display: inline-flex;
      align-items: center;
      justify-content: flex-end;
      min-height: 34px;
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
      transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1), color 180ms cubic-bezier(0.23, 1, 0.32, 1), border-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-add-btn:hover,
    .sig-add-btn:focus-visible {
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      border-color: var(--corpos-cta-bg);
    }

    .sig-add-btn:active,
    .sig-inline-dec:active,
    .sig-inline-inc:active {
      transform: scale(0.97);
    }

    /* Inline Non-Hijacking Quantity Stepper (− 1 +) */
    .sig-inline-stepper {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--corpos-cta-bg);
      border-radius: 0px;
      background: var(--corpos-surface);
    }

    .sig-inline-dec,
    .sig-inline-inc {
      width: 32px;
      height: 32px;
      border: 0;
      border-radius: 0px;
      background: transparent;
      color: var(--corpos-text);
      font-size: 15px;
      line-height: 1;
      cursor: pointer;
      transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), background-color 160ms cubic-bezier(0.23, 1, 0.32, 1), color 160ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-inline-dec:hover,
    .sig-inline-inc:hover {
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
    }

    .sig-inline-qty {
      min-width: 30px;
      text-align: center;
      font-size: 12px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--corpos-text);
    }

    /* Non-Priced Experience Highlights & Quick Actions Band */
    .sig-highlights-band {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(44px, 6vw, 76px) clamp(20px, 4vw, 56px);
      border-top: 1px solid var(--corpos-hairline);
    }

    .sig-highlights-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 28px;
      margin-top: 28px;
      border-top: 1px solid var(--corpos-hairline);
      padding-top: 28px;
    }

    .sig-highlight-item {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      padding-right: 16px;
      border-right: 1px solid var(--corpos-hairline);
    }

    .sig-highlight-item:last-child {
      border-right: 0;
    }

    .sig-highlight-title {
      font-family: var(--corpos-font-serif);
      font-size: clamp(20px, 2.1vw, 24px);
      font-weight: 400;
      margin: 0 0 6px;
      color: var(--corpos-text);
    }

    .sig-highlight-desc {
      font-size: 13px;
      color: var(--corpos-muted);
      margin: 0;
    }

    /* Slim Unobtrusive Bottom Order Summary Bar (visible ONLY when totalItems > 0) */
    .sig-order-bar {
      position: fixed;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 80;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px clamp(16px, 4vw, 56px);
      background: var(--corpos-cta-bg);
      color: var(--corpos-cta-ink);
      border-top: 1px solid var(--corpos-hairline-strong);
      transform: translateY(110%);
      transition: transform 300ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-order-bar.is-visible {
      transform: translateY(0);
    }

    .sig-order-bar-summary {
      font-size: 12px;
      font-weight: 600;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-variant-numeric: tabular-nums;
    }

    .sig-order-bar-cta {
      padding: 8px 18px;
      border-radius: 0px;
      border: 1px solid var(--corpos-cta-ink);
      background: transparent;
      color: var(--corpos-cta-ink);
      font-family: var(--corpos-font-sans);
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      cursor: pointer;
    }

    /* Slide-Over Order & Reservation Drawer (opens ONLY on explicit click) */
    .sig-drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 95;
      background: rgba(10, 9, 8, 0.56);
      opacity: 0;
      pointer-events: none;
      transition: opacity 280ms cubic-bezier(0.23, 1, 0.32, 1);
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
      transition: transform 340ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-order-drawer.is-open {
      transform: translateX(0);
    }

    .sig-drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 22px 26px;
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
      padding: 22px 26px;
    }

    .sig-drawer-empty {
      margin: 0;
      font-size: 13px;
      color: var(--corpos-muted);
      padding: 20px 0;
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
      padding: 22px 26px;
      border-top: 1px solid var(--corpos-hairline);
      display: grid;
      gap: 12px;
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

    .sig-drawer-status {
      margin: 0;
      font-size: 12px;
      letter-spacing: 0.08em;
      color: var(--corpos-accent);
      min-height: 16px;
    }

    /* GPU-only subtle reveal */
    .sig-reveal {
      opacity: 0;
      transform: translateY(14px);
      transition: opacity 380ms cubic-bezier(0.23, 1, 0.32, 1), transform 380ms cubic-bezier(0.23, 1, 0.32, 1);
    }

    .sig-reveal.is-visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* Mobile-First Compact Single-Row Sticky Header (<= 64px) */
    @media (max-width: 768px) {
      .sig-arch-header {
        height: 60px;
        max-height: 64px;
        min-height: 60px;
        padding: 0 16px;
        flex-wrap: nowrap;
        gap: 12px;
      }
      .sig-wordmark-sub {
        display: none;
      }
      .sig-arch-nav {
        display: none;
      }
      .sig-mobile-nav-toggle {
        display: inline-flex;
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
      .sig-highlight-item {
        border-right: 0;
        border-bottom: 1px solid var(--corpos-hairline);
        padding-right: 0;
        padding-bottom: 18px;
      }
    }
${CRAFT_SKILLS_SHARED_CSS}
    @media (prefers-reduced-motion: reduce) {
      .sig-reveal,
      .sig-reveal.is-visible {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }
      .sig-arch-root *,
      .sig-order-drawer,
      .sig-drawer-backdrop,
      .sig-order-bar {
        transition: none !important;
        animation: none !important;
      }
    }
  `;
}

function renderOrderDrawerAndBarHtml(
  brief: SignatureEngineBrief,
  hasPricedItems: boolean,
): string {
  const isDining = isHospitalityNiche(brief.niche);
  const drawerHeading = isDining ? 'Order & Table Slip' : 'Selection & Enquiry';
  const hasWhatsapp = resolveWhatsappDigits(brief).length >= 10;
  const ctaLabel = hasWhatsapp
    ? isDining
      ? 'Confirm via WhatsApp'
      : 'Send Enquiry via WhatsApp'
    : 'Confirm Selection Slip';

  const summaryBar = hasPricedItems
    ? `
    <div class="sig-order-bar" id="sig-order-bar" role="region" aria-label="Order summary" aria-hidden="true">
      <span class="sig-order-bar-summary" id="sig-order-bar-summary">0 items &middot; ₹0</span>
      <button type="button" class="sig-order-bar-cta" data-sig-open-drawer="true">View Order &rarr;</button>
    </div>`
    : '';

  const actionButton = hasWhatsapp
    ? `<a class="sig-btn-primary" id="sig-drawer-whatsapp" href="${escapeHtml(resolveWhatsappHref(brief, 'Curated Selection'))}" target="_blank" rel="noopener noreferrer">${escapeHtml(ctaLabel)}</a>`
    : `<button type="button" class="sig-btn-primary" id="sig-drawer-confirm">${escapeHtml(ctaLabel)}</button>`;

  return `
    ${summaryBar}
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
        <p class="sig-drawer-empty">Add items from the ledger to build your slip.</p>
      </div>
      <div class="sig-drawer-foot">
        <div class="sig-drawer-total-row">
          <span>Estimated Total</span>
          <span class="sig-drawer-total-val" id="sig-drawer-total">₹0</span>
        </div>
        <input type="text" class="sig-drawer-input" id="sig-drawer-guest" placeholder="Your Name" aria-label="Your Name" />
        <input type="text" class="sig-drawer-input" id="sig-drawer-note" placeholder="${isDining ? 'Table preference or delivery note' : 'Preferred date or project note'}" aria-label="Note" />
        ${actionButton}
        <p class="sig-drawer-status" id="sig-drawer-status" aria-live="polite"></p>
      </div>
    </aside>
  `;
}

/**
 * Single canonical runtime state machine (`cart`), non-hijacking inline steppers (`+ ADD` <-> `− N +`),
 * slim bottom bar (`N items · ₹Total — View Order →`), explicit Order Drawer toggle, mobile nav drawer,
 * and subtle GPU `IntersectionObserver` fade-up reveals. Zero `alert()` / `confirm()` popups.
 */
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

      // 2. Subtle IntersectionObserver fade-up reveals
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

      // 3. Mobile Single-Row Header Navigation Drawer Toggle
      var navToggle = document.getElementById('sig-mobile-nav-toggle');
      var mobileDrawer = document.getElementById('sig-mobile-nav-drawer');
      if (navToggle && mobileDrawer) {
        navToggle.addEventListener('click', function () {
          var isOpen = mobileDrawer.classList.toggle('is-open');
          navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
        Array.prototype.slice.call(mobileDrawer.querySelectorAll('a')).forEach(function (link) {
          link.addEventListener('click', function () {
            mobileDrawer.classList.remove('is-open');
            navToggle.setAttribute('aria-expanded', 'false');
          });
        });
      }

      // 4. Single Canonical Cart State Machine + Non-Hijacking Inline Steppers + Explicit Slide-Over Order Drawer
      var drawer = document.getElementById('sig-order-drawer');
      var backdrop = document.getElementById('sig-drawer-backdrop');
      var closeBtn = document.getElementById('sig-drawer-close');
      var itemsWrap = document.getElementById('sig-drawer-items');
      var totalEl = document.getElementById('sig-drawer-total');
      var guestInput = document.getElementById('sig-drawer-guest');
      var noteInput = document.getElementById('sig-drawer-note');
      var waLink = document.getElementById('sig-drawer-whatsapp');
      var confirmBtn = document.getElementById('sig-drawer-confirm');
      var statusEl = document.getElementById('sig-drawer-status');
      var bottomBar = document.getElementById('sig-order-bar');
      var bottomBarSummary = document.getElementById('sig-order-bar-summary');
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

      function escapeInline(str) {
        return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      }

      function setItemQty(title, priceText, numericPrice, delta) {
        var idx = cart.findIndex(function (it) { return it.title === title; });
        if (idx === -1) {
          if (delta > 0) {
            cart.push({ title: title, priceText: priceText, numericPrice: numericPrice, qty: delta });
          }
        } else {
          cart[idx].qty += delta;
          if (cart[idx].qty <= 0) {
            cart.splice(idx, 1);
          }
        }
        renderCart();
      }

      function buildOrderMessage() {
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
          msg += 'Order Selection:\\n' + lines.join('\\n');
          if (numericTotal > 0) msg += '\\nTotal: ₹' + numericTotal.toLocaleString('en-IN');
        } else {
          msg += 'I would like to make a private reservation / enquiry.';
        }
        if (guest) msg += '\\nGuest: ' + guest;
        if (note) msg += '\\nNote: ' + note;
        return msg;
      }

      function updateWhatsappHref() {
        if (!waLink) return;
        var msg = buildOrderMessage();
        if (waNumber) {
          waLink.setAttribute('href', 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(msg));
        }
      }

      function syncInlineActionSlots() {
        var slots = Array.prototype.slice.call(document.querySelectorAll('[data-item-action-title]'));
        slots.forEach(function (slot) {
          var title = slot.getAttribute('data-item-action-title') || '';
          var priceText = slot.getAttribute('data-item-action-price') || '';
          var rawNum = Number(slot.getAttribute('data-item-action-num') || '0');
          var numericPrice = isFinite(rawNum) && rawNum > 0 ? rawNum : 0;
          var found = cart.find(function (it) { return it.title === title; });
          var qty = found ? found.qty : 0;

          if (qty <= 0) {
            slot.innerHTML =
              '<button type="button" class="sig-add-btn" data-add-title="' + escapeInline(title) + '" data-add-price="' + escapeInline(priceText) + '" data-add-num="' + numericPrice + '">+ ADD</button>';
          } else {
            slot.innerHTML =
              '<div class="sig-inline-stepper" data-stepper-for="' + escapeInline(title) + '">'
              + '<button type="button" class="sig-inline-dec" data-inline-dec="' + escapeInline(title) + '" aria-label="Decrease quantity">&minus;</button>'
              + '<span class="sig-inline-qty">' + qty + '</span>'
              + '<button type="button" class="sig-inline-inc" data-inline-inc="' + escapeInline(title) + '" aria-label="Increase quantity">+</button>'
              + '</div>';
          }
        });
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

        if (bottomBar && bottomBarSummary) {
          var itemWord = totalQty === 1 ? 'item' : 'items';
          var summaryText = numericTotal > 0
            ? totalQty + ' ' + itemWord + ' · ₹' + numericTotal.toLocaleString('en-IN')
            : totalQty + ' ' + itemWord + ' selected';
          bottomBarSummary.textContent = summaryText;
          if (totalQty > 0) {
            bottomBar.classList.add('is-visible');
            bottomBar.setAttribute('aria-hidden', 'false');
          } else {
            bottomBar.classList.remove('is-visible');
            bottomBar.setAttribute('aria-hidden', 'true');
          }
        }

        syncInlineActionSlots();

        if (itemsWrap) {
          if (cart.length === 0) {
            itemsWrap.innerHTML = '<p class="sig-drawer-empty">Add items from the ledger to build your slip.</p>';
          } else {
            itemsWrap.innerHTML = cart.map(function (it, idx) {
              var lineTotal = it.numericPrice ? ' · ₹' + (it.numericPrice * it.qty).toLocaleString('en-IN') : '';
              return '<div class="sig-drawer-item">'
                + '<div>'
                + '<p class="sig-drawer-item-title">' + escapeInline(it.title) + '</p>'
                + '<span class="sig-drawer-item-meta">' + escapeInline(it.priceText) + lineTotal + '</span>'
                + '</div>'
                + '<div class="sig-qty-stepper">'
                + '<button type="button" class="sig-qty-dec" data-cart-dec="' + idx + '" aria-label="Decrease quantity">&minus;</button>'
                + '<span class="sig-qty-val">' + it.qty + '</span>'
                + '<button type="button" class="sig-qty-inc" data-cart-inc="' + idx + '" aria-label="Increase quantity">+</button>'
                + '</div>'
                + '</div>';
            }).join('');
          }
        }
        updateWhatsappHref();
      }

      // Single delegated click listener handles + ADD, inline − / +, and drawer − / + cleanly
      document.addEventListener('click', function (ev) {
        var target = ev.target;
        if (!target || typeof target.closest !== 'function') return;

        var addBtn = target.closest('[data-add-title]');
        if (addBtn) {
          var t = addBtn.getAttribute('data-add-title') || '';
          var p = addBtn.getAttribute('data-add-price') || '';
          var n = Number(addBtn.getAttribute('data-add-num') || '0');
          // Non-hijacking: update inline stepper & ORDER (N) WITHOUT opening Order Drawer!
          if (t) setItemQty(t, p, isFinite(n) && n > 0 ? n : 0, 1);
          return;
        }

        var incBtn = target.closest('[data-inline-inc]');
        if (incBtn) {
          var tInc = incBtn.getAttribute('data-inline-inc') || '';
          var slotInc = incBtn.closest('[data-item-action-title]');
          var pInc = slotInc ? slotInc.getAttribute('data-item-action-price') || '' : '';
          var nInc = slotInc ? Number(slotInc.getAttribute('data-item-action-num') || '0') : 0;
          if (tInc) setItemQty(tInc, pInc, isFinite(nInc) && nInc > 0 ? nInc : 0, 1);
          return;
        }

        var decBtn = target.closest('[data-inline-dec]');
        if (decBtn) {
          var tDec = decBtn.getAttribute('data-inline-dec') || '';
          if (tDec) setItemQty(tDec, '', 0, -1);
          return;
        }

        var drawerDec = target.closest('[data-cart-dec]');
        if (drawerDec) {
          var iDec = Number(drawerDec.getAttribute('data-cart-dec'));
          if (cart[iDec]) setItemQty(cart[iDec].title, cart[iDec].priceText, cart[iDec].numericPrice, -1);
          return;
        }

        var drawerInc = target.closest('[data-cart-inc]');
        if (drawerInc) {
          var iInc = Number(drawerInc.getAttribute('data-cart-inc'));
          if (cart[iInc]) setItemQty(cart[iInc].title, cart[iInc].priceText, cart[iInc].numericPrice, 1);
        }
      });

      if (confirmBtn && statusEl) {
        confirmBtn.addEventListener('click', function () {
          var summary = buildOrderMessage();
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(summary).catch(function () {});
          }
          statusEl.textContent = cart.length > 0
            ? 'ORDER SLIP CONFIRMED & COPIED — PRESENT AT FRONT DESK OR SUBMIT BELOW.'
            : 'PLEASE ADD ITEMS OR USE THE RESERVATION FORM BELOW.';
        });
      }

      if (guestInput) guestInput.addEventListener('input', updateWhatsappHref);
      if (noteInput) noteInput.addEventListener('input', updateWhatsappHref);
      renderCart();
    })();
  `;
}

/**
 * Renders ONLY explicitly priced items in the canonical Orderable Ledger (`+ ADD` -> inline `− 1 +` stepper).
 */
function renderPricedLedgerRowsHtml(pricedItems: PricedServiceItem[]): string {
  if (pricedItems.length === 0) return '';
  return `
    <div class="sig-ledger-list" data-canonical-menu="true">
      ${pricedItems
        .map((svc, idx) => {
          const num = String(idx + 1).padStart(2, '0');
          return `
            <article class="sig-ledger-row sig-reveal">
              <span class="sig-ledger-idx">${num}</span>
              <div>
                <h3 class="sig-ledger-title">${escapeHtml(svc.title)}</h3>
                <p class="sig-ledger-desc">${escapeHtml(svc.description)}</p>
              </div>
              <div class="sig-ledger-right">
                <span class="sig-ledger-price">${escapeHtml(svc.price)}</span>
                <div
                  class="sig-item-action"
                  data-item-action-title="${escapeHtml(svc.title)}"
                  data-item-action-price="${escapeHtml(svc.price)}"
                  data-item-action-num="${svc.numericPrice ?? 0}"
                >
                  <button
                    type="button"
                    class="sig-add-btn"
                    data-add-title="${escapeHtml(svc.title)}"
                    data-add-price="${escapeHtml(svc.price)}"
                    data-add-num="${svc.numericPrice ?? 0}"
                  >+ ADD</button>
                </div>
              </div>
            </article>
          `;
        })
        .join('')}
    </div>
  `;
}

/**
 * Renders NON-PRICED service features (`Table Booking`, `Instant WhatsApp Order`, `Free Home Delivery`, etc.)
 * as Experience Highlights & Direct CTAs — NEVER with `—` prices or `+ ADD` cart buttons!
 */
function renderFeatureHighlightsBandHtml(
  highlights: FeatureHighlightItem[],
  brief: SignatureEngineBrief,
  isDining: boolean,
): string {
  if (highlights.length === 0) return '';
  return `
    <div class="sig-highlights-band" id="sig-highlights">
      <span class="sig-eyebrow">${isDining ? 'HOUSE EXPERIENCES & SERVICES' : 'CAPABILITIES & CLIENT SERVICES'}</span>
      <h3 class="sig-display-serif" style="font-size:clamp(28px,3.4vw,42px);margin-top:12px;">
        ${isDining ? 'Dining Highlights & Direct Access' : 'Signature Highlights & Concierge'}
      </h3>
      <div class="sig-highlights-grid">
        ${highlights
          .map((item) => {
            const href =
              item.category === 'whatsapp' && resolveWhatsappDigits(brief)
                ? resolveWhatsappHref(brief, item.title)
                : '#contact';
            const targetAttr = href.startsWith('https://')
              ? ' target="_blank" rel="noopener noreferrer"'
              : '';
            return `
              <article class="sig-highlight-item sig-reveal">
                <div>
                  <h4 class="sig-highlight-title">${escapeHtml(item.title)}</h4>
                  <p class="sig-highlight-desc">${escapeHtml(item.description)}</p>
                </div>
                <div>
                  <a class="sig-nav-link" href="${escapeHtml(href)}"${targetAttr}>${escapeHtml(item.ctaLabel)} &rarr;</a>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// STYLE 1: EDITORIAL_SPLIT_ATELIER (50/50 Sticky Photo + Hairline Ledger)
// ============================================================================
function buildEditorialSplitAtelier(
  brief: SignatureEngineBrief,
  pricedItems: PricedServiceItem[],
  featureHighlights: FeatureHighlightItem[],
  palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();

  const primaryPlate = renderEditorialPlate({
    imageUri: media.coverImageUri || media.featureImageUri,
    videoUrl: media.backgroundVideoUrl,
    alt: `${brief.company} — ${brief.niche} editorial study`,
    caption: `${brief.company} · ${brief.city || 'Private Atelier'}`,
    plateNumber: 'PLATE I',
  });
  const secondaryPlate = renderEditorialPlate({
    imageUri: media.ambianceImageUri || (media.coverImageUri ? media.featureImageUri : null),
    alt: `${brief.company} interior craft study`,
    caption: 'House Craft & Materiality',
    plateNumber: 'PLATE II',
  });
  const hasPrimaryMedia = primaryPlate.length > 0;

  const css = `
    .sig-split-atelier {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
      min-height: calc(100vh - 64px);
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-split-atelier[data-layout="typographic"] {
      grid-template-columns: 1fr;
      min-height: auto;
      max-width: 1120px;
      margin: 0 auto;
    }
    .sig-split-media-col {
      position: sticky;
      top: 64px;
      height: calc(100vh - 64px);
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
      padding: clamp(36px, 6vw, 84px) clamp(20px, 5vw, 72px);
      display: flex;
      flex-direction: column;
      gap: 40px;
    }
    .sig-split-intro {
      display: flex;
      flex-direction: column;
      gap: 18px;
      padding-bottom: 32px;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-split-headline {
      font-size: clamp(34px, 4.6vw, 64px);
    }
    .sig-split-copy {
      margin: 0;
      font-size: 15px;
      color: var(--corpos-muted);
      max-width: 52ch;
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
        height: min(52vh, 420px);
        border-right: 0;
        border-bottom: 1px solid var(--corpos-hairline);
      }
    }
  `;

  const ledgerBlock =
    pricedItems.length > 0
      ? `
          <div id="sig-ledger">
            <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px;">
              <span class="sig-eyebrow">${isDining ? 'Tasting & Menu Ledger' : 'Curated Offerings Ledger'}</span>
              <span class="sig-eyebrow">01 &mdash; ${String(pricedItems.length).padStart(2, '0')}</span>
            </div>
            ${renderPricedLedgerRowsHtml(pricedItems)}
          </div>`
      : '';

  const html = `
    <div class="sig-arch-root" data-arch-style="EDITORIAL_SPLIT_ATELIER">
      <div class="sig-split-atelier"${hasPrimaryMedia ? '' : ' data-layout="typographic"'}${pricedItems.length === 0 ? ' id="sig-ledger"' : ''}>
        ${hasPrimaryMedia ? `<div class="sig-split-media-col">${primaryPlate}</div>` : ''}
        <div class="sig-split-ledger-col">
          <div class="sig-split-intro sig-reveal">
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            ${buildHairlineRuleSvg(56)}
            <h1 class="sig-display-serif sig-split-headline">${escapeHtml(brief.company)}</h1>
            <p class="sig-split-copy">
              Curated ${escapeHtml(brief.niche.toLowerCase())}${brief.owner ? ` led by ${escapeHtml(brief.owner)}` : ''}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}. Unhurried hospitality, transparent pricing, and direct table coordination.
            </p>
            <div class="sig-split-actions">
              <a class="sig-btn-primary" href="${pricedItems.length > 0 ? '#sig-ledger' : '#contact'}">${isDining ? 'Explore Menu' : 'View Offerings'}</a>
              <a class="sig-btn-ghost" href="${escapeHtml(resolveWhatsappHref(brief, isDining ? 'Table Reservation' : 'Private Consultation'))}">${isDining ? 'Reserve a Table' : 'Private Enquiry'}</a>
            </div>
          </div>

          ${ledgerBlock}

          ${secondaryPlate ? `<div class="sig-split-secondary-plate sig-reveal">${secondaryPlate}</div>` : ''}
        </div>
      </div>
      ${renderFeatureHighlightsBandHtml(featureHighlights, brief, isDining)}
      ${renderOrderDrawerAndBarHtml(brief, pricedItems.length > 0)}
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
  pricedItems: PricedServiceItem[],
  featureHighlights: FeatureHighlightItem[],
  _palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();
  const heroMedia = media.coverImageUri || media.featureImageUri;
  const secondaryPlate = renderEditorialPlate({
    imageUri: media.ambianceImageUri || (media.coverImageUri ? media.featureImageUri : null),
    alt: `${brief.company} architectural craft study`,
    caption: `${brief.company} · Architectural Study`,
    plateNumber: 'PLATE II',
  });

  const css = `
    .sig-monolith-hero {
      position: relative;
      min-height: ${heroMedia || media.backgroundVideoUrl ? 'min(86vh, 800px)' : 'auto'};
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
      transition: transform 450ms cubic-bezier(0.23, 1, 0.32, 1);
    }
    .sig-monolith-hero:hover .sig-monolith-bg {
      transform: scale(1.03);
    }
    .sig-monolith-scrim {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(13, 12, 11, 0.16) 0%, rgba(13, 12, 11, 0.52) 55%, rgba(13, 12, 11, 0.92) 100%);
    }
    .sig-monolith-hero-content {
      position: relative;
      z-index: 2;
      width: 100%;
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(44px, 7vw, 92px) clamp(20px, 4vw, 56px);
      display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
      gap: 32px;
      align-items: end;
    }
    .sig-monolith-headline {
      font-size: clamp(38px, 6vw, 82px);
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
      padding: clamp(52px, 7vw, 96px) clamp(20px, 4vw, 56px);
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-monolith-split {
      display: grid;
      grid-template-columns: minmax(0, 0.40fr) minmax(0, 0.60fr);
      gap: clamp(28px, 5vw, 72px);
      align-items: start;
    }
    .sig-monolith-sticky {
      position: sticky;
      top: 96px;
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
    ? `<video class="sig-monolith-bg" src="${escapeHtml(media.backgroundVideoUrl)}"${heroMedia ? ` poster="${escapeHtml(heroMedia)}"` : ''} autoplay muted loop playsinline preload="metadata"></video><div class="sig-monolith-scrim" aria-hidden="true"></div>`
    : heroMedia
      ? `<img class="sig-monolith-bg" src="${escapeHtml(heroMedia)}" alt="${escapeHtml(brief.company)} architectural atmosphere" /><div class="sig-monolith-scrim" aria-hidden="true"></div>`
      : '';

  const ledgerBand =
    pricedItems.length > 0
      ? `
      <div class="sig-monolith-band" id="sig-ledger">
        <div class="sig-monolith-split">
          <div class="sig-monolith-sticky sig-reveal">
            <span class="sig-eyebrow">01 / CURATED LEDGER</span>
            ${buildHairlineRuleSvg(56)}
            <h2 class="sig-display-serif" style="font-size:clamp(30px,3.6vw,48px);">House Specifications &amp; Offerings</h2>
            <p style="margin:0;font-size:14px;color:var(--corpos-muted);">
              Prepared directly by ${escapeHtml(brief.owner || brief.company)} with verified local craftsmanship and transparent pricing.
            </p>
          </div>
          <div>
            ${renderPricedLedgerRowsHtml(pricedItems)}
          </div>
        </div>
      </div>`
      : '';

  const html = `
    <div class="sig-arch-root" data-arch-style="CINEMATIC_DARK_MONOLITH">
      <div class="sig-monolith-hero"${pricedItems.length === 0 ? ' id="sig-ledger"' : ''}>
        ${heroBgMarkup}
        <div class="sig-monolith-hero-content">
          <div class="sig-reveal">
            <span class="sig-eyebrow" style="color:#B5AEA4;">${escapeHtml(subLabel)}</span>
            <h1 class="sig-display-serif sig-monolith-headline">${escapeHtml(brief.company)}</h1>
          </div>
          <div class="sig-monolith-meta sig-reveal">
            ${buildHairlineRuleSvg(48)}
            <p style="margin:0;font-size:14px;color:#B5AEA4;">
              Architectural discipline in ${escapeHtml(brief.niche.toLowerCase())}${brief.city ? ` — ${escapeHtml(brief.city)}` : ''}. Private appointments and curated house selections.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <a class="sig-btn-primary" href="${pricedItems.length > 0 ? '#sig-ledger' : '#contact'}">${isDining ? 'Explore Menu' : 'Explore Offerings'}</a>
              <a class="sig-btn-ghost" href="#contact">${isDining ? 'Reserve Table' : 'Book Consultation'}</a>
            </div>
          </div>
        </div>
      </div>

      ${ledgerBand}
      ${secondaryPlate ? `<div class="sig-monolith-band sig-monolith-wide-plate sig-reveal">${secondaryPlate}</div>` : ''}
      ${renderFeatureHighlightsBandHtml(featureHighlights, brief, isDining)}
      ${renderOrderDrawerAndBarHtml(brief, pricedItems.length > 0)}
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
  pricedItems: PricedServiceItem[],
  featureHighlights: FeatureHighlightItem[],
  _palette: ArchitecturalPalette,
  media: ResolvedMediaAssets,
): { css: string; html: string; script: string } {
  const isDining = isHospitalityNiche(brief.niche);
  const subLabel = brief.city
    ? `${brief.city.toUpperCase()} · ${brief.niche.toUpperCase()}`
    : brief.niche.toUpperCase();

  const plate1 = renderEditorialPlate({
    imageUri: media.coverImageUri || media.featureImageUri,
    videoUrl: media.backgroundVideoUrl,
    alt: `${brief.company} primary gallery plate`,
    caption: `${brief.company} · Daylight Exhibition`,
    plateNumber: 'FIG. 01',
  });
  const plate2 = renderEditorialPlate({
    imageUri: media.ambianceImageUri || (media.coverImageUri ? media.featureImageUri : null),
    alt: `${brief.company} detail study`,
    caption: `${brief.city || 'Atelier'} · Material Study`,
    plateNumber: 'FIG. 02',
    extraClass: 'sig-ivory-tall',
  });
  const hasGalleryPlates = Boolean(plate1 || plate2);

  const css = `
    .sig-ivory-wrap {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(44px, 7vw, 88px) clamp(20px, 4vw, 56px);
    }
    .sig-ivory-masthead {
      display: grid;
      grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
      gap: clamp(28px, 5vw, 72px);
      align-items: end;
      padding-bottom: 44px;
      border-bottom: 1px solid var(--corpos-hairline);
    }
    .sig-ivory-headline {
      font-size: clamp(36px, 5.2vw, 74px);
      margin-top: 16px;
    }
    .sig-ivory-gallery-grid {
      display: grid;
      grid-template-columns: ${plate1 && plate2 ? '1.35fr 0.65fr' : '1fr'};
      gap: 28px;
      padding: 44px 0;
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
      padding-top: 52px;
      display: grid;
      grid-template-columns: minmax(0, 0.36fr) minmax(0, 0.64fr);
      gap: clamp(28px, 5vw, 72px);
    }
    .sig-ivory-aside {
      position: sticky;
      top: 96px;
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

  const ledgerSection =
    pricedItems.length > 0
      ? `
        <div class="sig-ivory-ledger-section" id="sig-ledger">
          <div class="sig-ivory-aside sig-reveal">
            <span class="sig-eyebrow">EXHIBITION INDEX</span>
            ${buildHairlineRuleSvg(48)}
            <h2 class="sig-display-serif" style="font-size:clamp(28px,3.2vw,42px);">${isDining ? 'House Menu' : 'Services & Tariffs'}</h2>
            <p style="margin:0;font-size:13px;color:var(--corpos-muted);">
              Add items in place and review your complete slip whenever you are ready.
            </p>
          </div>
          <div>
            ${renderPricedLedgerRowsHtml(pricedItems)}
          </div>
        </div>`
      : '';

  const html = `
    <div class="sig-arch-root" data-arch-style="WARM_IVORY_GALLERY">
      <div class="sig-ivory-wrap"${pricedItems.length === 0 ? ' id="sig-ledger"' : ''}>
        <div class="sig-ivory-masthead sig-reveal">
          <div>
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            <h1 class="sig-display-serif sig-ivory-headline">${escapeHtml(brief.company)}</h1>
          </div>
          <div style="display:flex;flex-direction:column;gap:20px;align-items:flex-start;">
            ${buildHairlineRuleSvg(64)}
            <p style="margin:0;font-size:15px;color:var(--corpos-muted);">
              Sunlit calm and deliberate ${escapeHtml(brief.niche.toLowerCase())} craft${brief.owner ? ` curated by ${escapeHtml(brief.owner)}` : ''}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}.
            </p>
            <div style="display:flex;flex-wrap:wrap;gap:12px;">
              <a class="sig-btn-primary" href="${pricedItems.length > 0 ? '#sig-ledger' : '#contact'}">${isDining ? 'Explore Menu' : 'View Tariffs'}</a>
              <a class="sig-btn-ghost" href="#contact">${isDining ? 'Reserve Table' : 'Book Appointment'}</a>
            </div>
          </div>
        </div>

        ${hasGalleryPlates ? `<div class="sig-ivory-gallery-grid sig-reveal">${plate1}${plate2}</div>` : ''}
        ${ledgerSection}
      </div>
      ${renderFeatureHighlightsBandHtml(featureHighlights, brief, isDining)}
      ${renderOrderDrawerAndBarHtml(brief, pricedItems.length > 0)}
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
  pricedItems: PricedServiceItem[],
  featureHighlights: FeatureHighlightItem[],
  _palette: ArchitecturalPalette,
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
  ].filter(Boolean) as string[];

  const css = `
    .sig-lookbook-wrap {
      padding: clamp(40px, 6vw, 80px) 0;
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
      flex: 0 0 min(78vw, 480px);
      scroll-snap-align: start;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 18px;
      border-top: 1px solid var(--corpos-hairline-strong);
      border-bottom: 1px solid var(--corpos-hairline);
      padding: 22px 0;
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

  const slidesHtml =
    pricedItems.length > 0
      ? pricedItems
          .map((svc, idx) => {
            const num = String(idx + 1).padStart(2, '0');
            const total = String(pricedItems.length).padStart(2, '0');
            const img = platePool.length > 0 ? platePool[idx % platePool.length] : null;
            const plateHtml = renderEditorialPlate({
              imageUri: img,
              videoUrl: idx === 0 ? media.backgroundVideoUrl : null,
              alt: `${svc.title} — ${brief.company}`,
              caption: `${brief.company} · Collection ${num}`,
              plateNumber: `${num} / ${total}`,
            });
            return `
              <article class="sig-lookbook-slide sig-reveal">
                ${plateHtml}
                <div>
                  <span class="sig-eyebrow" style="margin-bottom:10px;">PLATE ${num} / ${total}</span>
                  <div class="sig-slide-meta">
                    <h3 class="sig-slide-title">${escapeHtml(svc.title)}</h3>
                    <span class="sig-ledger-price">${escapeHtml(svc.price)}</span>
                  </div>
                  <p class="sig-ledger-desc" style="margin-top:8px;">${escapeHtml(svc.description)}</p>
                </div>
                <div class="sig-slide-foot">
                  <span class="sig-eyebrow">${isDining ? 'ORDERABLE' : 'AVAILABLE'}</span>
                  <div
                    class="sig-item-action"
                    data-item-action-title="${escapeHtml(svc.title)}"
                    data-item-action-price="${escapeHtml(svc.price)}"
                    data-item-action-num="${svc.numericPrice ?? 0}"
                  >
                    <button
                      type="button"
                      class="sig-add-btn"
                      data-add-title="${escapeHtml(svc.title)}"
                      data-add-price="${escapeHtml(svc.price)}"
                      data-add-num="${svc.numericPrice ?? 0}"
                    >+ ADD</button>
                  </div>
                </div>
              </article>
            `;
          })
          .join('')
      : '';

  const html = `
    <div class="sig-arch-root" data-arch-style="HORIZONTAL_LOOKBOOK_RAIL">
      <div class="sig-lookbook-wrap" id="sig-ledger">
        <div class="sig-lookbook-head sig-reveal">
          <div>
            <span class="sig-eyebrow">${escapeHtml(subLabel)}</span>
            ${buildHairlineRuleSvg(56)}
            <h1 class="sig-display-serif" style="font-size:clamp(34px,4.8vw,64px);margin-top:12px;">${escapeHtml(brief.company)}</h1>
          </div>
          <div class="sig-lookbook-controls" aria-label="Lookbook navigation">
            ${
              pricedItems.length > 0
                ? `<button type="button" class="sig-rail-arrow" id="sig-rail-prev" aria-label="Previous plate">&larr;</button>
                   <button type="button" class="sig-rail-arrow" id="sig-rail-next" aria-label="Next plate">&rarr;</button>`
                : ''
            }
            <a class="sig-btn-primary" href="#contact">${isDining ? 'Reserve Table' : 'Private Viewing'}</a>
          </div>
        </div>
        ${
          slidesHtml
            ? `<div class="sig-lookbook-track" id="sig-lookbook-track" data-canonical-menu="true" tabindex="0" aria-label="Horizontal editorial lookbook">${slidesHtml}</div>`
            : ''
        }
      </div>
      ${renderFeatureHighlightsBandHtml(featureHighlights, brief, isDining)}
      ${renderOrderDrawerAndBarHtml(brief, pricedItems.length > 0)}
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
 * with a compact single-row mobile sticky header (<= 64px), pure serif wordmark, borderless nav links,
 * mobile nav drawer, sharp 0px CTAs, subtle reservation form, and zero redundant chrome.
 */
function buildStandaloneArchitecturalDocument(
  spec: SignatureEngineSpec,
  brief: SignatureEngineBrief,
  pricedItems: PricedServiceItem[],
  featureHighlights: FeatureHighlightItem[],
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
  const selectOptions = [
    ...pricedItems.map((s) => `${s.title} (${s.price})`),
    ...featureHighlights.map((h) => h.title),
  ];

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
      overflow-x: clip;
      background: ${palette.bg};
      color: ${palette.ink};
      font-family: '${palette.bodyFont}', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .sig-contact-band {
      max-width: 1360px;
      margin: 0 auto;
      padding: clamp(52px, 7vw, 92px) clamp(20px, 4vw, 56px);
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
      padding: 32px clamp(20px, 4vw, 56px) 84px;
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
    <div class="sig-header-actions">
      <nav class="sig-arch-nav" aria-label="Primary navigation">
        <a class="sig-nav-link" href="#sig-ledger">${isDining ? 'Menu' : 'Offerings'}</a>
        ${featureHighlights.length > 0 ? '<a class="sig-nav-link" href="#sig-highlights">Highlights</a>' : ''}
        <a class="sig-nav-link" href="#contact">${isDining ? 'Reserve' : 'Enquire'}</a>
      </nav>
      <button type="button" class="sig-nav-link" data-sig-open-drawer="true">Order (<span data-sig-order-count>0</span>)</button>
      <button type="button" class="sig-mobile-nav-toggle" id="sig-mobile-nav-toggle" aria-expanded="false" aria-controls="sig-mobile-nav-drawer">Menu</button>
    </div>
  </header>

  <nav class="sig-mobile-nav-drawer" id="sig-mobile-nav-drawer" aria-label="Mobile navigation">
    <a class="sig-nav-link" href="#sig-ledger">${isDining ? 'Menu' : 'Offerings'}</a>
    ${featureHighlights.length > 0 ? '<a class="sig-nav-link" href="#sig-highlights">Highlights</a>' : ''}
    <a class="sig-nav-link" href="#contact">${isDining ? 'Reserve' : 'Enquire'}</a>
  </nav>

  <main>
    <div id="corpos-signature-mount"></div>

    <section class="sig-contact-band" id="contact">
      <div class="sig-reveal">
        <span class="sig-eyebrow">${isDining ? 'PRIVATE RESERVATIONS' : 'PRIVATE APPOINTMENTS'}</span>
        <h2 class="sig-display-serif" style="font-size:clamp(30px,3.8vw,48px);margin:14px 0 16px;">${isDining ? 'Reserve Your Table' : 'Arrange a Consultation'}</h2>
        <p style="margin:0 0 24px;font-size:14px;color:${palette.muted};max-width:44ch;">
          Direct confirmation with ${escapeHtml(brief.owner || brief.company)}${brief.city ? ` in ${escapeHtml(brief.city)}` : ''}.
        </p>
        ${
          resolveWhatsappDigits(brief)
            ? `<a class="sig-btn-ghost" href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer">Direct WhatsApp Desk</a>`
            : ''
        }
      </div>
      <form class="sig-contact-form sig-reveal" id="sig-reservation-form"${
        sanitizeWeb3FormsAccessKey(brief.formAccessKey)
          ? ` action="${WEB3FORMS_SUBMIT_ENDPOINT}" method="POST"`
          : ''
      }>
        ${
          sanitizeWeb3FormsAccessKey(brief.formAccessKey)
            ? buildWeb3FormsHiddenFieldsHtml(
                sanitizeWeb3FormsAccessKey(brief.formAccessKey)!,
                `${brief.company} — ${isDining ? 'Table Reservation' : 'Private Enquiry'}`,
              )
            : ''
        }
        <input type="text" name="name" placeholder="Full Name" required />
        <input type="tel" name="phone" placeholder="WhatsApp / Telephone" required />
        <select name="service" aria-label="Select offering">
          ${selectOptions.map((opt) => `<option value="${escapeHtml(opt)}">${escapeHtml(opt)}</option>`).join('')}
        </select>
        <button type="submit" class="sig-btn-primary">${isDining ? 'Confirm Table Request' : 'Request Private Slot'}</button>
        <p id="sig-reservation-status" style="margin:0;font-size:12px;letter-spacing:0.1em;color:${palette.accent};" aria-live="polite"></p>
      </form>
    </section>
  </main>

  <footer class="sig-arch-footer">
    <span>&copy; ${new Date().getFullYear()} ${escapeHtml(brief.company)}</span>
    <span>${escapeHtml(brief.city || brief.niche)}</span>
    <a class="sig-nav-link" href="#sig-ledger">${isDining ? 'Menu' : 'Offerings'}</a>
  </footer>

  <script>
    (function () {
      var form = document.getElementById('sig-reservation-form');
      var status = document.getElementById('sig-reservation-status');
      if (form && status) {
        form.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var actionUrl = form.getAttribute('action') || '';
          if (actionUrl && actionUrl.indexOf('web3forms.com') !== -1 && typeof window.fetch === 'function') {
            status.textContent = 'SENDING REQUEST...';
            window.fetch(actionUrl, {
              method: 'POST',
              body: new FormData(form),
              headers: { Accept: 'application/json' }
            })
              .then(function (r) { return r.ok ? r.json() : Promise.reject(new Error('HTTP_' + r.status)); })
              .then(function () {
                form.reset();
                status.textContent = 'REQUEST SENT — OUR FRONT DESK WILL CONFIRM SHORTLY.';
              })
              .catch(function () {
                status.textContent = 'REQUEST RECORDED — PLEASE CONFIRM DIRECTLY VIA WHATSAPP IF URGENT.';
              });
            return;
          }
          status.textContent = 'REQUEST RECEIVED — OUR FRONT DESK WILL CONFIRM SHORTLY.';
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
  const { pricedItems, featureHighlights } = partitionServicesByPricing(
    brief.services,
    { company: brief.company, niche: brief.niche, city: brief.city },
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

  let core: { css: string; html: string; script: string };
  switch (spec.id) {
    case 'CINEMATIC_DARK_MONOLITH':
      core = buildCinematicDarkMonolith(
        brief,
        pricedItems,
        featureHighlights,
        palette,
        media,
      );
      break;
    case 'WARM_IVORY_GALLERY':
      core = buildWarmIvoryGallery(
        brief,
        pricedItems,
        featureHighlights,
        palette,
        media,
      );
      break;
    case 'HORIZONTAL_LOOKBOOK_RAIL':
      core = buildHorizontalLookbookRail(
        brief,
        pricedItems,
        featureHighlights,
        palette,
        media,
      );
      break;
    case 'EDITORIAL_SPLIT_ATELIER':
    default:
      core = buildEditorialSplitAtelier(
        brief,
        pricedItems,
        featureHighlights,
        palette,
        media,
      );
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
    pricedItems,
    featureHighlights,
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
 *  - Strips any duplicate AI-generated `#menu`/`#services`/`#offerings`/`#pricing` sections so
 *    there is strictly ONE canonical menu/services ledger synced with one JS `cart` state.
 *  - Injects optional `headScripts` + `microDelightsCss` + `css` before `</head>`.
 *  - Replaces ANY `<div ... id="corpos-signature-mount" ...>...</div>`.
 *  - Deduplicates any pre-existing `data-signature-engine` stages AND duplicate external `<script src="...">` tags.
 *  - Injects `script` cleanly before `</body>`.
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

  // Part 19: Single Source of Truth — strip duplicate AI-generated menu/service sections
  const hasCanonicalLedger = /\bid\s*=\s*["']sig-ledger["']/i.test(bundle.html);
  html = stripDuplicateMenuSectionsBeforeMount(html, hasCanonicalLedger);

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

// ============================================================================
// CorpOS Part 32 — ₹0 WebGL GLSL Shader Presets, Micro-Components & ScrollFrameScrubber
// ============================================================================

export type WebglShaderPresetId =
  | 'aurora'
  | 'liquid_metal'
  | 'warm_grain_orbs'
  | 'caustics'
  | 'silk_mesh'
  | 'obsidian_grid';

export interface WebglShaderPresetSpec {
  readonly id: WebglShaderPresetId;
  readonly label: string;
  readonly description: string;
  readonly vertexShader: string;
  readonly fragmentShader: string;
  readonly fallbackCss: string;
}

export interface MicroComponentBundle {
  readonly componentId: string;
  readonly css: string;
  readonly html: string;
  readonly script: string;
}

const FULLSCREEN_VERTEX_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`.trim();

export const WEBGL_SHADER_PRESETS: Readonly<Record<WebglShaderPresetId, WebglShaderPresetSpec>> =
  Object.freeze({
    aurora: Object.freeze({
      id: 'aurora',
      label: 'Architectural Aurora',
      description: 'Slow obsidian-and-champagne atmospheric light ribbons for luxury hero stages.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
void main() {
  vec2 uv = v_uv;
  float wave1 = sin(uv.x * 3.2 + u_time * 0.25) * 0.14;
  float wave2 = cos(uv.x * 5.0 - u_time * 0.18 + uv.y * 2.0) * 0.10;
  float band = smoothstep(0.45, 0.0, abs(uv.y - (0.58 + wave1 + wave2)));
  vec3 base = vec3(0.031, 0.031, 0.039);
  vec3 brass = vec3(0.831, 0.706, 0.486) * band * 0.28;
  vec3 slate = vec3(0.220, 0.360, 0.410) * smoothstep(0.65, 0.0, abs(uv.y - 0.32 - wave2)) * 0.18;
  gl_FragColor = vec4(base + brass + slate, 1.0);
}`.trim(),
      fallbackCss:
        'radial-gradient(ellipse 80% 55% at 18% 12%, rgba(212, 180, 124, 0.18), transparent 62%), radial-gradient(ellipse 70% 50% at 82% 76%, rgba(56, 92, 105, 0.18), transparent 60%), #08080A',
    }),
    liquid_metal: Object.freeze({
      id: 'liquid_metal',
      label: 'Liquid Titanium Metal',
      description: 'Brushed liquid-titanium specular waves for high-craft architectural canvases.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
void main() {
  vec2 p = v_uv * 2.0 - 1.0;
  float r = length(p);
  float sheen = 0.5 + 0.5 * sin(p.x * 4.0 + sin(p.y * 3.0 + u_time * 0.35) + r * 2.4);
  vec3 dark = vec3(0.031, 0.031, 0.039);
  vec3 titanium = vec3(0.22, 0.21, 0.20) * pow(sheen, 3.0) * 0.45;
  vec3 rim = vec3(0.831, 0.706, 0.486) * pow(sheen, 7.0) * 0.24;
  gl_FragColor = vec4(dark + titanium + rim, 1.0);
}`.trim(),
      fallbackCss:
        'radial-gradient(circle at 26% 24%, rgba(245, 241, 232, 0.10), transparent 52%), linear-gradient(142deg, #08080A 0%, #15161C 48%, #0B0B0E 100%)',
    }),
    warm_grain_orbs: Object.freeze({
      id: 'warm_grain_orbs',
      label: 'Warm Champagne Orbs',
      description: 'Warm champagne-brass tonal spheres with fine analog editorial film grain.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main() {
  vec2 c1 = vec2(0.76 + sin(u_time * 0.17) * 0.05, 0.26 + cos(u_time * 0.14) * 0.04);
  vec2 c2 = vec2(0.22 + cos(u_time * 0.13) * 0.05, 0.74 + sin(u_time * 0.15) * 0.05);
  float orb1 = smoothstep(0.55, 0.0, distance(v_uv, c1));
  float orb2 = smoothstep(0.58, 0.0, distance(v_uv, c2));
  float grain = (hash(v_uv * u_res + fract(u_time)) - 0.5) * 0.035;
  vec3 col = vec3(0.031, 0.031, 0.039)
    + vec3(0.831, 0.706, 0.486) * orb1 * 0.22
    + vec3(0.58, 0.44, 0.28) * orb2 * 0.16
    + grain;
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`.trim(),
      fallbackCss:
        'radial-gradient(circle at 76% 26%, rgba(212, 180, 124, 0.20), transparent 48%), radial-gradient(circle at 22% 74%, rgba(154, 118, 72, 0.14), transparent 52%), #08080A',
    }),
    caustics: Object.freeze({
      id: 'caustics',
      label: 'Refractive Caustics',
      description: 'Subtle refractive light interference ideal for hospitality, wellness, and clinics.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
void main() {
  vec2 p = v_uv * 5.0;
  float v = sin(p.x + sin(p.y + u_time * 0.3)) + cos(p.y * 1.15 - cos(p.x - u_time * 0.22));
  float caustic = smoothstep(1.35, 1.98, abs(v));
  vec3 base = vec3(0.031, 0.035, 0.043);
  vec3 light = vec3(0.78, 0.84, 0.85) * caustic * 0.14 + vec3(0.831, 0.706, 0.486) * caustic * 0.12;
  gl_FragColor = vec4(base + light, 1.0);
}`.trim(),
      fallbackCss:
        'radial-gradient(ellipse 65% 45% at 62% 24%, rgba(190, 208, 212, 0.13), transparent 58%), radial-gradient(ellipse 55% 40% at 28% 72%, rgba(212, 180, 124, 0.12), transparent 55%), #08080A',
    }),
    silk_mesh: Object.freeze({
      id: 'silk_mesh',
      label: 'Silk Contour Mesh',
      description: 'Draped low-contrast silk folds tuned for editorial sections and pricing bands.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
void main() {
  float fold = sin(v_uv.x * 4.5 + v_uv.y * 2.2 + u_time * 0.22) * 0.5 + 0.5;
  float fold2 = cos(v_uv.y * 3.8 - v_uv.x * 1.9 - u_time * 0.16) * 0.5 + 0.5;
  float silk = smoothstep(0.25, 0.95, fold * fold2);
  vec3 base = vec3(0.031, 0.031, 0.039);
  vec3 warm = vec3(0.14, 0.125, 0.11) * silk + vec3(0.831, 0.706, 0.486) * pow(silk, 4.0) * 0.18;
  gl_FragColor = vec4(base + warm, 1.0);
}`.trim(),
      fallbackCss:
        'linear-gradient(128deg, #08080A 0%, #13131A 45%, #191611 72%, #08080A 100%)',
    }),
    obsidian_grid: Object.freeze({
      id: 'obsidian_grid',
      label: 'Obsidian Architectural Grid',
      description: 'Fine blueprint coordinate grid with warm brass focal falloff.',
      vertexShader: FULLSCREEN_VERTEX_SHADER,
      fragmentShader: `
precision mediump float;
uniform float u_time;
uniform vec2 u_res;
varying vec2 v_uv;
void main() {
  vec2 grid = abs(fract(v_uv * 16.0 - 0.5) - 0.5) / 0.035;
  float line = 1.0 - min(min(grid.x, grid.y), 1.0);
  float pulse = 0.65 + 0.35 * sin(u_time * 0.4 + v_uv.x * 3.0);
  float center = smoothstep(0.85, 0.15, distance(v_uv, vec2(0.5, 0.45)));
  vec3 base = vec3(0.031, 0.031, 0.039);
  vec3 gridCol = vec3(0.96, 0.945, 0.91) * line * 0.045 * center
    + vec3(0.831, 0.706, 0.486) * line * 0.06 * pulse * center;
  gl_FragColor = vec4(base + gridCol, 1.0);
}`.trim(),
      fallbackCss:
        'linear-gradient(rgba(245, 241, 232, 0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(245, 241, 232, 0.04) 1px, transparent 1px), #08080A',
    }),
  });

export function buildWebglShaderBackdrop(
  presetId: WebglShaderPresetId = 'warm_grain_orbs',
  options?: { containerId?: string; ariaLabel?: string },
): {
  presetId: WebglShaderPresetId;
  preset: WebglShaderPresetSpec;
  css: string;
  html: string;
  script: string;
  fallbackCss: string;
} {
  const preset = WEBGL_SHADER_PRESETS[presetId] ?? WEBGL_SHADER_PRESETS.warm_grain_orbs;
  const cid = escapeHtml(options?.containerId || `corpos-shader-${preset.id}`);
  const label = escapeHtml(options?.ariaLabel || preset.label);

  const css = `
.corpos-shader-stage {
  position: relative;
  overflow: hidden;
  background: ${preset.fallbackCss};
  background-size: ${preset.id === 'obsidian_grid' ? '36px 36px, 36px 36px, auto' : 'cover'};
}
.corpos-shader-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
  opacity: 0.95;
}
@media (prefers-reduced-motion: reduce) {
  .corpos-shader-canvas { display: none !important; }
}`.trim();

  const html = `<div id="${cid}" class="corpos-shader-stage" data-webgl-preset="${preset.id}" aria-label="${label}">
  <canvas class="corpos-shader-canvas" data-webgl-canvas="${preset.id}" aria-hidden="true"></canvas>
</div>`;

  const script = `(function(){
  var root = document.getElementById(${JSON.stringify(cid)});
  if (!root) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) { root.setAttribute('data-shader-mode', 'css-reduced-motion'); return; }
  var canvas = root.querySelector('canvas[data-webgl-canvas]');
  if (!canvas) return;
  var gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) { root.setAttribute('data-shader-mode', 'css-fallback'); canvas.style.display = 'none'; return; }
  function compile(type, src){
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  }
  var vs = compile(gl.VERTEX_SHADER, ${JSON.stringify(preset.vertexShader)});
  var fs = compile(gl.FRAGMENT_SHADER, ${JSON.stringify(preset.fragmentShader)});
  if (!vs || !fs) { root.setAttribute('data-shader-mode', 'css-fallback'); canvas.style.display = 'none'; return; }
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { root.setAttribute('data-shader-mode', 'css-fallback'); canvas.style.display = 'none'; return; }
  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'a_pos');
  var uTime = gl.getUniformLocation(prog, 'u_time');
  var uRes = gl.getUniformLocation(prog, 'u_res');
  var start = performance.now();
  function resize(){
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.floor((root.clientWidth || 640) * dpr));
    var h = Math.max(1, Math.floor((root.clientHeight || 360) * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
  }
  resize();
  window.addEventListener('resize', resize);
  root.setAttribute('data-shader-mode', 'webgl-active');
  function frame(now){
    if (!document.hidden) {
      gl.useProgram(prog);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
})();`;

  return {
    presetId: preset.id,
    preset,
    css,
    html,
    script,
    fallbackCss: preset.fallbackCss,
  };
}

/**
 * Micro-Component 1: Tactile Slide-to-Confirm CTA (WhatsApp / Booking Confirmation).
 * Zero external dependencies, pointer + touch + keyboard accessible, Minimal Ivory Dark.
 */
export function SlideToConfirmCTA(options?: {
  id?: string;
  label?: string;
  confirmedLabel?: string;
  actionHref?: string;
}): MicroComponentBundle {
  const id = escapeHtml(options?.id || 'corpos-slide-cta');
  const label = escapeHtml(options?.label || 'Slide to Confirm Booking');
  const confirmedLabel = escapeHtml(options?.confirmedLabel || 'Confirmed — Ready');
  const href = escapeHtml(options?.actionHref || '#inquiry');

  const css = `
.corpos-slide-cta {
  position: relative;
  display: flex;
  align-items: center;
  min-height: 52px;
  padding: 4px;
  border: 1px solid rgba(212, 180, 124, 0.36);
  border-radius: 2px;
  background: #111116;
  color: #F5F1E8;
  user-select: none;
  touch-action: pan-y;
  overflow: hidden;
}
.corpos-slide-cta__fill {
  position: absolute;
  inset: 0;
  background: rgba(212, 180, 124, 0.16);
  transform-origin: left center;
  transform: scaleX(0);
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
  pointer-events: none;
}
.corpos-slide-cta__thumb {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  min-height: 44px;
  padding: 0 12px;
  border: 0;
  border-radius: 2px;
  background: #D4B47C;
  color: #08080A;
  font-weight: 700;
  cursor: grab;
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
}
.corpos-slide-cta__thumb:active { transform: scale(0.97); cursor: grabbing; }
.corpos-slide-cta__label {
  position: relative;
  z-index: 1;
  flex: 1;
  text-align: center;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0 12px;
}
@media (prefers-reduced-motion: reduce) {
  .corpos-slide-cta__fill, .corpos-slide-cta__thumb { transition-duration: 0.01ms !important; }
}`.trim();

  const html = `<div id="${id}" class="corpos-slide-cta" data-micro-component="SlideToConfirmCTA" data-confirmed="false" data-action-href="${href}" role="group" aria-label="${label}">
  <div class="corpos-slide-cta__fill" aria-hidden="true"></div>
  <button type="button" class="corpos-slide-cta__thumb" aria-label="${label} (press Enter or drag right)">&rarr;</button>
  <span class="corpos-slide-cta__label" data-default-label="${label}" data-confirmed-label="${confirmedLabel}">${label}</span>
</div>`;

  const script = `(function(){
  var root = document.getElementById(${JSON.stringify(id)});
  if (!root) return;
  var thumb = root.querySelector('.corpos-slide-cta__thumb');
  var fill = root.querySelector('.corpos-slide-cta__fill');
  var labelEl = root.querySelector('.corpos-slide-cta__label');
  if (!thumb || !fill || !labelEl) return;
  var dragging = false, startX = 0, progress = 0;
  function complete(){
    root.setAttribute('data-confirmed', 'true');
    fill.style.transform = 'scaleX(1)';
    thumb.style.transform = 'translateX(0px)';
    labelEl.textContent = labelEl.getAttribute('data-confirmed-label') || 'Confirmed';
    root.dispatchEvent(new CustomEvent('corpos:slide-confirmed', { detail: { href: root.getAttribute('data-action-href') } }));
  }
  thumb.addEventListener('pointerdown', function(ev){
    if (root.getAttribute('data-confirmed') === 'true') return;
    dragging = true; startX = ev.clientX;
    if (thumb.setPointerCapture) thumb.setPointerCapture(ev.pointerId);
  });
  thumb.addEventListener('pointermove', function(ev){
    if (!dragging) return;
    var maxDist = Math.max(1, root.clientWidth - thumb.offsetWidth - 8);
    var dx = Math.max(0, Math.min(maxDist, ev.clientX - startX));
    progress = dx / maxDist;
    thumb.style.transform = 'translateX(' + dx.toFixed(1) + 'px)';
    fill.style.transform = 'scaleX(' + progress.toFixed(3) + ')';
  });
  function release(){
    if (!dragging) return;
    dragging = false;
    if (progress >= 0.78) { complete(); }
    else { thumb.style.transform = 'translateX(0px)'; fill.style.transform = 'scaleX(0)'; progress = 0; }
  }
  thumb.addEventListener('pointerup', release);
  thumb.addEventListener('pointercancel', release);
  thumb.addEventListener('keydown', function(ev){
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); complete(); }
  });
})();`;

  return { componentId: 'SlideToConfirmCTA', css, html, script };
}

/**
 * Micro-Component 2: Split-Flap Counter (animated stats / ₹ price flip counter).
 * Uses `font-variant-numeric: tabular-nums` and respects `prefers-reduced-motion`.
 */
export function SplitFlapCounter(options?: {
  id?: string;
  label?: string;
  prefix?: string;
  targetValue?: number;
  suffix?: string;
}): MicroComponentBundle {
  const id = escapeHtml(options?.id || 'corpos-split-flap');
  const label = escapeHtml(options?.label || 'Monthly Inquiries Recovered');
  const prefix = escapeHtml(options?.prefix ?? '₹');
  const target = Math.max(0, Math.round(Number(options?.targetValue ?? 48500)));
  const suffix = escapeHtml(options?.suffix ?? '');
  const formattedTarget = target.toLocaleString('en-IN');

  const css = `
.corpos-split-flap {
  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 20px;
  border: 1px solid rgba(245, 241, 232, 0.12);
  border-radius: 2px;
  background: #111116;
  color: #F5F1E8;
}
.corpos-split-flap__label {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: rgba(245, 241, 232, 0.68);
}
.corpos-split-flap__digits {
  display: inline-flex;
  align-items: baseline;
  gap: 4px;
  font-variant-numeric: tabular-nums;
  font-size: clamp(1.6rem, 3vw, 2.5rem);
  font-weight: 600;
  color: #D4B47C;
}
.corpos-split-flap__cell {
  display: inline-block;
  padding: 2px 6px;
  border: 1px solid rgba(212, 180, 124, 0.24);
  background: #08080A;
  transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1), opacity 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
@media (prefers-reduced-motion: reduce) {
  .corpos-split-flap__cell { transition-duration: 0.01ms !important; }
}`.trim();

  const html = `<div id="${id}" class="corpos-split-flap" data-micro-component="SplitFlapCounter" data-target="${target}" data-prefix="${prefix}" data-suffix="${suffix}">
  <span class="corpos-split-flap__label">${label}</span>
  <div class="corpos-split-flap__digits" aria-live="polite">
    <span class="corpos-split-flap__cell" data-flap-value>${prefix}${formattedTarget}${suffix}</span>
  </div>
</div>`;

  const script = `(function(){
  var el = document.getElementById(${JSON.stringify(id)});
  if (!el) return;
  var out = el.querySelector('[data-flap-value]');
  if (!out) return;
  var target = Number(el.getAttribute('data-target') || 0);
  var prefix = el.getAttribute('data-prefix') || '';
  var suffix = el.getAttribute('data-suffix') || '';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof window.requestAnimationFrame !== 'function') {
    out.textContent = prefix + target.toLocaleString('en-IN') + suffix;
    return;
  }
  var start = performance.now();
  var duration = 420;
  function tick(now){
    var p = Math.min(1, (now - start) / duration);
    var eased = 1 - Math.pow(1 - p, 3);
    var val = Math.round(target * eased);
    out.textContent = prefix + val.toLocaleString('en-IN') + suffix;
    if (p < 1) window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
})();`;

  return { componentId: 'SplitFlapCounter', css, html, script };
}

/**
 * Micro-Component 3: Asymmetric Luxury Service Bento Grid.
 * Zero fake AI photography — typographic editorial cards with tabular ₹ pricing.
 */
export function ServiceBentoGrid(options?: {
  id?: string;
  items?: Array<{
    code?: string;
    title: string;
    description: string;
    priceInr?: string;
    featured?: boolean;
  }>;
}): MicroComponentBundle {
  const id = escapeHtml(options?.id || 'corpos-service-bento');
  const items =
    options?.items && options.items.length > 0
      ? options.items
      : [
          {
            code: '01',
            title: 'Architectural Flagship Site',
            description: 'Mobile-first editorial presence built around your real photography and instant WhatsApp conversion.',
            priceInr: '₹499 setup',
            featured: true,
          },
          {
            code: '02',
            title: 'Tamper-Proof QR Micro-App',
            description: 'Signed table menus, reception passes, or catalog carts engineered for zero-friction phone use.',
            priceInr: '₹599 – ₹799',
          },
          {
            code: '03',
            title: 'Local Speed & SEO Hardening',
            description: 'Sub-2s mobile load times, schema markup, and Google Maps visibility without agency retainers.',
            priceInr: '₹299 one-time',
          },
        ];

  const css = `
.corpos-bento-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 16px;
}
.corpos-bento-card {
  grid-column: span 5;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  border: 1px solid rgba(245, 241, 232, 0.10);
  border-radius: 2px;
  background: #111116;
  color: #F5F1E8;
  transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1), border-color 220ms cubic-bezier(0.23, 1, 0.32, 1);
}
.corpos-bento-card--featured {
  grid-column: span 7;
  border-color: rgba(212, 180, 124, 0.34);
  background: linear-gradient(155deg, #161512 0%, #111116 68%);
}
.corpos-bento-card:hover { transform: translateY(-2px); border-color: rgba(212, 180, 124, 0.45); }
.corpos-bento-card__top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #D4B47C;
  font-variant-numeric: tabular-nums;
}
.corpos-bento-card h3 { margin: 0; font-size: clamp(1.15rem, 2vw, 1.5rem); letter-spacing: -0.02em; }
.corpos-bento-card p { margin: 0; font-size: 15px; line-height: 1.6; max-width: 60ch; color: rgba(245, 241, 232, 0.74); }
@media (max-width: 768px) {
  .corpos-bento-card, .corpos-bento-card--featured { grid-column: span 12; }
}
@media (prefers-reduced-motion: reduce) {
  .corpos-bento-card { transition-duration: 0.01ms !important; }
  .corpos-bento-card:hover { transform: none !important; }
}`.trim();

  const cardsHtml = items
    .map((item, idx) => {
      const code = escapeHtml(item.code || String(idx + 1).padStart(2, '0'));
      const featuredClass = item.featured || idx === 0 ? ' corpos-bento-card--featured' : '';
      return `<article class="corpos-bento-card${featuredClass}" data-media-source="typographic_card_or_client_slot">
    <div class="corpos-bento-card__top"><span>${code}</span>${item.priceInr ? `<span>${escapeHtml(item.priceInr)}</span>` : ''}</div>
    <h3>${escapeHtml(item.title)}</h3>
    <p>${escapeHtml(item.description)}</p>
  </article>`;
    })
    .join('\n  ');

  const html = `<div id="${id}" class="corpos-bento-grid" data-micro-component="ServiceBentoGrid">
  ${cardsHtml}
</div>`;

  return { componentId: 'ServiceBentoGrid', css, html, script: '' };
}

/**
 * Micro-Component 4: Clean 3-Tier Comparison Cards.
 * Restrained 1px hairline luxury ledger with `tabular-nums` INR pricing.
 */
export function TierPricingCards(options?: {
  id?: string;
  tiers?: Array<{
    name: string;
    priceInr: string;
    cadence: string;
    summary: string;
    highlights: string[];
    recommended?: boolean;
    ctaLabel?: string;
    ctaHref?: string;
  }>;
}): MicroComponentBundle {
  const id = escapeHtml(options?.id || 'corpos-tier-pricing');
  const tiers =
    options?.tiers && options.tiers.length === 3
      ? options.tiers
      : [
          {
            name: 'Launch',
            priceInr: '₹499',
            cadence: '+ ₹299/mo Managed Live',
            summary: 'Single-page architectural site + Counter QR Standee.',
            highlights: ['Live preview before payment', 'HTTPS + Security Shield', 'Zero fake AI stock photos'],
            ctaLabel: 'Select Launch',
            ctaHref: '#inquiry',
          },
          {
            name: 'Signature QR',
            priceInr: '₹799',
            cadence: '+ ₹299/mo Managed Live',
            summary: 'Custom website + tamper-proof QR menu, booking, or catalog.',
            highlights: ['All Launch features included', 'Interactive WhatsApp conversion cart', '7-day guided rollout'],
            recommended: true,
            ctaLabel: 'Select Signature QR',
            ctaHref: '#inquiry',
          },
          {
            name: 'Code Handoff',
            priceInr: '₹1,499',
            cadence: 'one-time (₹0/mo)',
            summary: 'Full standalone HTML/CSS/JS bundle for self-hosting.',
            highlights: ['Complete source ownership', 'Zero recurring platform fees', 'Ready for Cloudflare Pages / Netlify'],
            ctaLabel: 'Select Handoff',
            ctaHref: '#inquiry',
          },
        ];

  const css = `
.corpos-tier-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.corpos-tier-card {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  border: 1px solid rgba(245, 241, 232, 0.12);
  border-radius: 2px;
  background: #111116;
  color: #F5F1E8;
}
.corpos-tier-card--recommended {
  border-color: rgba(212, 180, 124, 0.50);
  background: #151411;
}
.corpos-tier-card__kicker {
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #D4B47C;
}
.corpos-tier-card__price {
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.02em;
}
.corpos-tier-card__cadence {
  font-size: 13px;
  color: rgba(245, 241, 232, 0.68);
  font-variant-numeric: tabular-nums;
}
.corpos-tier-card ul {
  margin: 0;
  padding: 16px 0 0;
  list-style: none;
  border-top: 1px solid rgba(245, 241, 232, 0.10);
  display: grid;
  gap: 8px;
  font-size: 14px;
  color: rgba(245, 241, 232, 0.82);
}
.corpos-tier-card__cta {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 10px 16px;
  border-radius: 2px;
  border: 1px solid rgba(212, 180, 124, 0.45);
  background: transparent;
  color: #F5F1E8;
  text-decoration: none;
  font-size: 13px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1);
}
.corpos-tier-card--recommended .corpos-tier-card__cta {
  background: #D4B47C;
  color: #08080A;
  font-weight: 600;
}
.corpos-tier-card__cta:active { transform: scale(0.97); }
@media (max-width: 900px) { .corpos-tier-grid { grid-template-columns: 1fr; } }
@media (prefers-reduced-motion: reduce) {
  .corpos-tier-card__cta { transition-duration: 0.01ms !important; }
  .corpos-tier-card__cta:active { transform: none !important; }
}`.trim();

  const cardsHtml = tiers
    .map((tier) => {
      const recClass = tier.recommended ? ' corpos-tier-card--recommended' : '';
      const highlightsHtml = tier.highlights
        .map((h) => `<li>&mdash; ${escapeHtml(h)}</li>`)
        .join('');
      return `<article class="corpos-tier-card${recClass}">
    <div class="corpos-tier-card__kicker">${escapeHtml(tier.name)}${tier.recommended ? ' &middot; Recommended' : ''}</div>
    <div>
      <div class="corpos-tier-card__price">${escapeHtml(tier.priceInr)}</div>
      <div class="corpos-tier-card__cadence">${escapeHtml(tier.cadence)}</div>
    </div>
    <p>${escapeHtml(tier.summary)}</p>
    <ul>${highlightsHtml}</ul>
    <a class="corpos-tier-card__cta" href="${escapeHtml(tier.ctaHref || '#inquiry')}">${escapeHtml(tier.ctaLabel || 'Choose Plan')}</a>
  </article>`;
    })
    .join('\n  ');

  const html = `<div id="${id}" class="corpos-tier-grid" data-micro-component="TierPricingCards">
  ${cardsHtml}
</div>`;

  return { componentId: 'TierPricingCards', css, html, script: '' };
}

export interface ScrollFrameScrubberOptions {
  id?: string;
  manifestUrl?: string | null;
  frames?: string[];
  fallbackShader?: WebglShaderPresetId;
  heightVh?: number;
  heading?: string;
  subheading?: string;
  ariaLabel?: string;
}

export interface ScrollFrameScrubberBundle {
  readonly componentId: 'ScrollFrameScrubber';
  readonly mode: 'scroll_frames' | 'parallax_25d_backdrop_shader';
  readonly fallbackUsed: boolean;
  readonly fallbackShader: WebglShaderPresetId;
  readonly manifestUrl: string | null;
  readonly css: string;
  readonly html: string;
  readonly script: string;
}

/**
 * Apple-style Scroll-Scrubbed HTML5 <canvas> Video Frame Engine (`ScrollFrameScrubber`).
 *
 * - Accepts a `frames.json` manifest URL (or inline ordered `.webp` frame URLs) and
 *   smoothly scrubs frames forward/reverse via `requestAnimationFrame` bound to scroll progress.
 * - When no frames manifest exists (or when manifest loading fails at runtime), automatically
 *   falls back to a `2.5D Parallax + Backdrop Shader` stage so standard client sites never break.
 */
export function ScrollFrameScrubber(
  options?: ScrollFrameScrubberOptions,
): ScrollFrameScrubberBundle {
  const id = escapeHtml(options?.id || 'corpos-scroll-scrubber');
  const fallbackShader: WebglShaderPresetId = options?.fallbackShader ?? 'obsidian_grid';
  const manifestUrl = options?.manifestUrl?.trim() || null;
  const inlineFrames = Array.isArray(options?.frames)
    ? options.frames.map((u) => String(u || '').trim()).filter(Boolean)
    : [];
  const hasFrameSource = Boolean(manifestUrl || inlineFrames.length > 0);
  const mode: 'scroll_frames' | 'parallax_25d_backdrop_shader' = hasFrameSource
    ? 'scroll_frames'
    : 'parallax_25d_backdrop_shader';
  const heightVh = Math.max(120, Math.min(360, Number(options?.heightVh) || 220));
  const heading = escapeHtml(options?.heading || 'Engineered for Instant Mobile Clarity');
  const subheading = escapeHtml(
    options?.subheading ||
      'Scroll to inspect our architectural motion stage — zero paid video CDN required.',
  );
  const ariaLabel = escapeHtml(options?.ariaLabel || 'Interactive scroll-scrubbed showcase');

  const shaderBackdrop = buildWebglShaderBackdrop(fallbackShader, {
    containerId: `${id}-shader`,
    ariaLabel: `${ariaLabel} backdrop`,
  });

  const css = `
${shaderBackdrop.css}
.corpos-scrubber {
  position: relative;
  min-height: ${hasFrameSource ? `${heightVh}vh` : '68vh'};
  background: #08080A;
  color: #F5F1E8;
  border-top: 1px solid rgba(245, 241, 232, 0.10);
  border-bottom: 1px solid rgba(245, 241, 232, 0.10);
}
.corpos-scrubber__sticky {
  position: sticky;
  top: 0;
  height: ${hasFrameSource ? '100vh' : '68vh'};
  overflow: hidden;
  display: grid;
  place-items: center;
}
.corpos-scrubber__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: ${hasFrameSource ? 'block' : 'none'};
}
.corpos-scrubber__fallback {
  position: absolute;
  inset: 0;
  display: ${hasFrameSource ? 'none' : 'block'};
  perspective: 900px;
}
.corpos-scrubber[data-scrubber-mode="parallax_25d_backdrop_shader"] .corpos-scrubber__canvas {
  display: none;
}
.corpos-scrubber[data-scrubber-mode="parallax_25d_backdrop_shader"] .corpos-scrubber__fallback {
  display: block;
}
.corpos-scrubber__parallax-plane {
  position: absolute;
  inset: 10%;
  border: 1px solid rgba(212, 180, 124, 0.28);
  background: rgba(17, 17, 22, 0.56);
  transform: translate3d(0, 0, 0);
  transition: transform 220ms cubic-bezier(0.23, 1, 0.32, 1);
  pointer-events: none;
}
.corpos-scrubber__copy {
  position: relative;
  z-index: 2;
  max-width: 56ch;
  padding: 24px;
  text-align: center;
}
.corpos-scrubber__copy h2 {
  margin: 0 0 12px;
  font-size: clamp(1.6rem, 3.2vw, 2.8rem);
  letter-spacing: -0.02em;
}
.corpos-scrubber__copy p {
  margin: 0 auto;
  font-size: 15px;
  line-height: 1.6;
  color: rgba(245, 241, 232, 0.78);
}
@media (prefers-reduced-motion: reduce) {
  .corpos-scrubber { min-height: 60vh; }
  .corpos-scrubber__sticky { position: relative; height: 60vh; }
  .corpos-scrubber__parallax-plane { transform: none !important; transition-duration: 0.01ms !important; }
}`.trim();

  const html = `<section id="${id}" class="corpos-scrubber" data-micro-component="ScrollFrameScrubber" data-scrubber-mode="${mode}" data-fallback-shader="${fallbackShader}"${manifestUrl ? ` data-manifest-url="${escapeHtml(manifestUrl)}"` : ''} aria-label="${ariaLabel}">
  <div class="corpos-scrubber__sticky">
    <canvas class="corpos-scrubber__canvas" data-scrubber-canvas aria-hidden="true"></canvas>
    <div class="corpos-scrubber__fallback" data-scrubber-fallback>
      ${shaderBackdrop.html}
      <div class="corpos-scrubber__parallax-plane" data-parallax-plane aria-hidden="true"></div>
    </div>
    <div class="corpos-scrubber__copy">
      <h2>${heading}</h2>
      <p>${subheading}</p>
    </div>
  </div>
</section>`;

  const script = `(function(){
  var section = document.getElementById(${JSON.stringify(id)});
  if (!section) return;
  var canvas = section.querySelector('[data-scrubber-canvas]');
  var plane = section.querySelector('[data-parallax-plane]');
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var manifestUrl = ${JSON.stringify(manifestUrl)};
  var inlineFrames = ${JSON.stringify(inlineFrames)};
  function activateParallaxFallback(){
    section.setAttribute('data-scrubber-mode', 'parallax_25d_backdrop_shader');
    if (reduced || !plane) return;
    var rafPending = false;
    function updateParallax(){
      rafPending = false;
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
      var shiftY = (progress - 0.5) * -28;
      var tiltX = (progress - 0.5) * 6;
      plane.style.transform = 'translate3d(0, ' + shiftY.toFixed(1) + 'px, 0) rotateX(' + tiltX.toFixed(2) + 'deg)';
    }
    window.addEventListener('scroll', function(){
      if (!rafPending) { rafPending = true; window.requestAnimationFrame(updateParallax); }
    }, { passive: true });
    updateParallax();
  }
  function startFrameScrub(urls){
    if (!canvas || !urls || !urls.length) { activateParallaxFallback(); return; }
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) { activateParallaxFallback(); return; }
    section.setAttribute('data-scrubber-mode', 'scroll_frames');
    var images = urls.map(function(src){ var img = new Image(); img.decoding = 'async'; img.src = src; return img; });
    var currentIdx = -1;
    var rafPending = false;
    function drawIndex(idx){
      var safeIdx = Math.max(0, Math.min(images.length - 1, idx));
      if (safeIdx === currentIdx) return;
      var img = images[safeIdx];
      if (!img || !img.complete || !img.naturalWidth) return;
      currentIdx = safeIdx;
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var cw = Math.max(1, Math.floor((rect.width || 960) * dpr));
      var ch = Math.max(1, Math.floor((rect.height || 540) * dpr));
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      ctx.clearRect(0, 0, cw, ch);
      var scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      var dw = img.naturalWidth * scale;
      var dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }
    function syncScroll(){
      rafPending = false;
      var rect = section.getBoundingClientRect();
      var scrollable = Math.max(1, section.offsetHeight - (window.innerHeight || 800));
      var progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      var idx = reduced ? 0 : Math.round(progress * (images.length - 1));
      drawIndex(idx);
    }
    if (images[0]) { images[0].addEventListener('load', function(){ drawIndex(0); }); }
    window.addEventListener('scroll', function(){
      if (!rafPending) { rafPending = true; window.requestAnimationFrame(syncScroll); }
    }, { passive: true });
    window.addEventListener('resize', function(){ currentIdx = -1; syncScroll(); });
    syncScroll();
  }
  if (inlineFrames.length > 0) {
    startFrameScrub(inlineFrames);
  } else if (manifestUrl && typeof fetch === 'function') {
    fetch(manifestUrl).then(function(r){ return r.ok ? r.json() : Promise.reject(new Error('manifest-http-' + r.status)); })
      .then(function(data){
        var list = Array.isArray(data) ? data : (data && Array.isArray(data.frames) ? data.frames : []);
        if (list.length > 0) startFrameScrub(list);
        else activateParallaxFallback();
      })
      .catch(function(){ activateParallaxFallback(); });
  } else {
    activateParallaxFallback();
  }
})();
${shaderBackdrop.script}`;

  return {
    componentId: 'ScrollFrameScrubber',
    mode,
    fallbackUsed: !hasFrameSource,
    fallbackShader,
    manifestUrl,
    css,
    html,
    script,
  };
}

// ============================================================================
// CorpOS Master Upgrade — Named Motion Recipes, GlassDockNav & Unified Toolbox
// ============================================================================

export type MotionRecipeId =
  | 'kinetic_reveal'
  | 'magnetic_hover'
  | 'split_curtain'
  | 'stagger_bento'
  | 'parallax_depth';

export interface MotionRecipeSpec {
  readonly id: MotionRecipeId;
  readonly label: string;
  readonly description: string;
  readonly gpuOnlyProperties: readonly ('transform' | 'opacity')[];
  readonly css: string;
  readonly script: string;
}

export const MOTION_RECIPES: Readonly<Record<MotionRecipeId, MotionRecipeSpec>> = Object.freeze({
  kinetic_reveal: Object.freeze({
    id: 'kinetic_reveal',
    label: 'Kinetic Scroll Reveal',
    description: 'GPU-only translateY + opacity entrance triggered via IntersectionObserver.',
    gpuOnlyProperties: Object.freeze(['transform', 'opacity'] as const),
    css: `
[data-motion-recipe="kinetic_reveal"] {
  opacity: 0;
  transform: translate3d(0, 18px, 0);
  transition: transform 360ms cubic-bezier(0.23, 1, 0.32, 1), opacity 360ms cubic-bezier(0.23, 1, 0.32, 1);
}
[data-motion-recipe="kinetic_reveal"].is-visible {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
@media (prefers-reduced-motion: reduce) {
  [data-motion-recipe="kinetic_reveal"] { opacity: 1; transform: none; transition: none; }
}`.trim(),
    script: `(function(){
  var nodes = document.querySelectorAll('[data-motion-recipe="kinetic_reveal"]');
  if (!nodes.length) return;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || typeof window.IntersectionObserver !== 'function') {
    nodes.forEach(function(n){ n.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  nodes.forEach(function(n){ io.observe(n); });
})();`,
  }),
  magnetic_hover: Object.freeze({
    id: 'magnetic_hover',
    label: 'Magnetic Pointer Hover',
    description: 'Subtle GPU pointer-following offset on primary buttons and focal cards.',
    gpuOnlyProperties: Object.freeze(['transform'] as const),
    css: `
[data-motion-recipe="magnetic_hover"] {
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1);
  will-change: transform;
}
[data-motion-recipe="magnetic_hover"]:active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) {
  [data-motion-recipe="magnetic_hover"] { transform: none !important; transition-duration: 0.01ms !important; }
}`.trim(),
    script: `(function(){
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  document.querySelectorAll('[data-motion-recipe="magnetic_hover"]').forEach(function(el){
    el.addEventListener('pointermove', function(ev){
      if (ev.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var dx = ((ev.clientX - r.left) / Math.max(1, r.width) - 0.5) * 8;
      var dy = ((ev.clientY - r.top) / Math.max(1, r.height) - 0.5) * 6;
      el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
    });
    el.addEventListener('pointerleave', function(){ el.style.transform = 'translate3d(0,0,0)'; });
  });
})();`,
  }),
  split_curtain: Object.freeze({
    id: 'split_curtain',
    label: 'Architectural Split Curtain',
    description: 'Opposing dual-panel curtain unveil powered strictly by transform scaleX.',
    gpuOnlyProperties: Object.freeze(['transform', 'opacity'] as const),
    css: `
[data-motion-recipe="split_curtain"] {
  position: relative;
  overflow: hidden;
}
[data-motion-recipe="split_curtain"]::after {
  content: '';
  position: absolute;
  inset: 0;
  background: #08080A;
  transform-origin: right center;
  transform: scaleX(1);
  transition: transform 420ms cubic-bezier(0.23, 1, 0.32, 1);
  pointer-events: none;
}
[data-motion-recipe="split_curtain"].is-unveiled::after {
  transform: scaleX(0);
}
@media (prefers-reduced-motion: reduce) {
  [data-motion-recipe="split_curtain"]::after { transform: scaleX(0); transition: none; }
}`.trim(),
    script: `(function(){
  var items = document.querySelectorAll('[data-motion-recipe="split_curtain"]');
  items.forEach(function(el){ el.classList.add('is-unveiled'); });
})();`,
  }),
  stagger_bento: Object.freeze({
    id: 'stagger_bento',
    label: 'Staggered Bento Entrance',
    description: 'Crisp index-staggered reveal for asymmetric service bento grids.',
    gpuOnlyProperties: Object.freeze(['transform', 'opacity'] as const),
    css: `
[data-motion-recipe="stagger_bento"] > * {
  opacity: 0;
  transform: translate3d(0, 14px, 0);
  transition: transform 320ms cubic-bezier(0.23, 1, 0.32, 1) var(--stagger-delay, 0ms), opacity 320ms cubic-bezier(0.23, 1, 0.32, 1) var(--stagger-delay, 0ms);
}
[data-motion-recipe="stagger_bento"].is-visible > * {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}
@media (prefers-reduced-motion: reduce) {
  [data-motion-recipe="stagger_bento"] > * { opacity: 1; transform: none; transition: none; }
}`.trim(),
    script: `(function(){
  document.querySelectorAll('[data-motion-recipe="stagger_bento"]').forEach(function(grid){
    Array.prototype.forEach.call(grid.children, function(child, i){
      child.style.setProperty('--stagger-delay', Math.min(i, 6) * 55 + 'ms');
    });
    grid.classList.add('is-visible');
  });
})();`,
  }),
  parallax_depth: Object.freeze({
    id: 'parallax_depth',
    label: '2.5D Scroll Parallax Depth',
    description: 'Passive scroll-linked translate3d depth separation with automatic reduced-motion neutralization.',
    gpuOnlyProperties: Object.freeze(['transform'] as const),
    css: `
[data-motion-recipe="parallax_depth"] {
  transform: translate3d(0, 0, 0);
  will-change: transform;
}
@media (prefers-reduced-motion: reduce) {
  [data-motion-recipe="parallax_depth"] { transform: none !important; }
}`.trim(),
    script: `(function(){
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('[data-motion-recipe="parallax_depth"]');
  if (reduced || !targets.length) return;
  var ticking = false;
  function update(){
    ticking = false;
    var vh = window.innerHeight || 800;
    targets.forEach(function(el){
      var depth = Number(el.getAttribute('data-parallax-depth') || 18);
      var rect = el.getBoundingClientRect();
      var p = Math.max(-1, Math.min(1, (rect.top + rect.height * 0.5 - vh * 0.5) / vh));
      el.style.transform = 'translate3d(0,' + (p * depth).toFixed(1) + 'px,0)';
    });
  }
  window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  update();
})();`,
  }),
});

export function getMotionRecipe(recipeId: MotionRecipeId): MotionRecipeSpec {
  return MOTION_RECIPES[recipeId] ?? MOTION_RECIPES.kinetic_reveal;
}

/**
 * Micro-Component 5: Architectural Glass Dock Navigation (`GlassDockNav`).
 * Smoked obsidian dock bar with IntersectionObserver scroll-spy, sharp 2px geometry,
 * tactile `:active { transform: scale(0.97) }` feedback, and `prefers-reduced-motion` safety.
 */
export function GlassDockNav(options?: {
  id?: string;
  items?: Array<{ label: string; href: string; targetId?: string }>;
}): MicroComponentBundle {
  const id = escapeHtml(options?.id || 'corpos-glass-dock');
  const items =
    options?.items && options.items.length > 0
      ? options.items
      : [
          { label: 'Overview', href: '#top', targetId: 'top' },
          { label: 'Showcase', href: '#demos', targetId: 'demos' },
          { label: 'Pricing', href: '#rate-card', targetId: 'rate-card' },
          { label: 'Contact', href: '#inquiry', targetId: 'inquiry' },
        ];

  const css = `
.corpos-glass-dock {
  position: fixed;
  left: 50%;
  bottom: max(12px, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 60;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border: 1px solid rgba(212, 180, 124, 0.28);
  border-radius: 2px;
  background: rgba(12, 12, 18, 0.84);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.45);
}
.corpos-glass-dock__link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 2px;
  color: rgba(245, 241, 232, 0.78);
  text-decoration: none;
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transition: transform 180ms cubic-bezier(0.23, 1, 0.32, 1), background-color 180ms cubic-bezier(0.23, 1, 0.32, 1), color 180ms cubic-bezier(0.23, 1, 0.32, 1);
}
.corpos-glass-dock__link.is-active {
  background: #D4B47C;
  color: #08080A;
  font-weight: 700;
}
.corpos-glass-dock__link:active { transform: scale(0.97); }
@media (prefers-reduced-motion: reduce) {
  .corpos-glass-dock__link { transition-duration: 0.01ms !important; }
  .corpos-glass-dock__link:active { transform: none !important; }
}`.trim();

  const linksHtml = items
    .map((item, idx) => {
      const targetAttr = item.targetId ? ` data-dock-target="${escapeHtml(item.targetId)}"` : '';
      return `<a class="corpos-glass-dock__link${idx === 0 ? ' is-active' : ''}" href="${escapeHtml(item.href)}"${targetAttr}>${escapeHtml(item.label)}</a>`;
    })
    .join('\n  ');

  const html = `<nav id="${id}" class="corpos-glass-dock" data-micro-component="GlassDockNav" aria-label="Section dock navigation">
  ${linksHtml}
</nav>`;

  const script = `(function(){
  var nav = document.getElementById(${JSON.stringify(id)});
  if (!nav || typeof window.IntersectionObserver !== 'function') return;
  var links = nav.querySelectorAll('[data-dock-target]');
  var byId = {};
  links.forEach(function(a){ byId[a.getAttribute('data-dock-target')] = a; });
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (!e.isIntersecting) return;
      var activeLink = byId[e.target.id];
      if (!activeLink) return;
      links.forEach(function(l){ l.classList.toggle('is-active', l === activeLink); });
    });
  }, { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 });
  Object.keys(byId).forEach(function(secId){
    var sec = document.getElementById(secId);
    if (sec) io.observe(sec);
  });
})();`;

  return { componentId: 'GlassDockNav', css, html, script };
}

/**
 * Unified ₹0 Shader, Motion & Micro-Component Toolbox Registry.
 * Pulled by the AI Delegation Loop (`nicheCraftPlaybooks.ts` + `designDnaCatalog.ts` + `web-studio.mjs`).
 */
export const CORPOS_TOOLBOX = Object.freeze({
  version: '33.0.0',
  shaders: WEBGL_SHADER_PRESETS,
  motionRecipes: MOTION_RECIPES,
  microComponents: Object.freeze({
    SlideToConfirmCTA,
    SplitFlapCounter,
    GlassDockNav,
    ServiceBentoGrid,
    TierPricingCards,
    ScrollFrameScrubber,
  }),
  shaderIds: Object.freeze(Object.keys(WEBGL_SHADER_PRESETS) as WebglShaderPresetId[]),
  motionRecipeIds: Object.freeze(Object.keys(MOTION_RECIPES) as MotionRecipeId[]),
  microComponentNames: Object.freeze([
    'SlideToConfirmCTA',
    'SplitFlapCounter',
    'GlassDockNav',
    'ServiceBentoGrid',
    'TierPricingCards',
    'ScrollFrameScrubber',
  ] as const),
});


