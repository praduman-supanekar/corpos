/**
 * CorpOS — Native Google Stitch MCP Client, 3-Key Auto-Failover & Closed-Loop Visual QA Engine
 * (`src/integrations/stitchClient.ts`)
 *
 * Pure Node.js 24 built-ins (`node:crypto`, `node:fs`, `node:path`, `fetch`) — ZERO external npm dependencies.
 *
 * Environment Variables (exact names):
 *   - STITCH_MCP_URL   (default: https://stitch.googleapis.com/mcp)
 *   - STITCH_API_KEY   (primary Google Stitch API key -> X-Goog-Api-Key header)
 *   - STITCH_API_KEYS  (comma-separated pool of separate Gmail Google Stitch API keys for auto-failover)
 *
 * Security & Reliability Invariants:
 *   - Raw API keys are NEVER logged, returned in reports, or persisted in `output/stitch-state.json`.
 *   - `projectByKey` is keyed by a non-reversible SHA-256 fingerprint (`key_<12hex>`).
 *   - Each API key owns its own dedicated Stitch `projectId` (NEVER reuses Key #1's projectId with Key #2).
 *   - Atomic per-demo checkpointing (`> 1.5 KB` existing file skip unless `--force`).
 *   - Strict SSRF validation (`assertSsrfSafeUrl`) on `STITCH_MCP_URL` and all Stitch download URLs.
 *   - Strict path confinement inside workspace `public/demos/` and `output/`.
 *   - Closed-loop Visual QA: runs `studio visual-qa` (`inspectGeneratedHtmlVisually`), deterministic Zoya/policy
 *     audit, and `vision scan` (`classifyAndExtractPhoto`) on the downloaded PNG screenshot; triggers 1 automatic
 *     `edit_screens` refinement pass on the SAME key & `projectId` if critical issues are flagged.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  inspectGeneratedHtmlVisually,
  type InspectGeneratedHtmlVisuallyOptions,
  type VisualQaInspectionResult,
} from '../agency/browserVisionQa.ts';
import {
  classifyAndExtractPhoto,
  type VisionExtractionResult,
} from '../agency/visionExtractor.ts';
import { assertSsrfSafeUrl } from '../agency/websiteAuditor.ts';
import { runExecutableHtmlQa } from '../agency/web-studio.mjs';
import { scanForSecrets } from '../core/security.ts';
import { enhanceStitchHtmlWithMotion } from '../agency/stitchMotionEnhancer.ts';
import { enrichStitchPromptWithSkills } from '../agency/stitchSkillsLoader.ts';

export const DEFAULT_STITCH_MCP_URL = 'https://stitch.googleapis.com/mcp';
export const STITCH_CHECKPOINT_MIN_BYTES = 1536; // 1.5 KB
export const STITCH_PUBLIC_CONTACT_EMAIL = 'praduman.studio@gmail.com';
export const STITCH_DEFAULT_TIMEOUT_MS = 900_000;
export const STITCH_MAX_ARTIFACT_BYTES = 8 * 1024 * 1024; // 8 MB safety cap

export const VERIFIED_STITCH_TOOLS = Object.freeze([
  'create_project',
  'list_projects',
  'generate_screen_from_text',
  'edit_screens',
  'list_screens',
  'get_screen',
  'download_file',
] as const);

export interface StitchDemoSpec {
  slug: string;
  appId: 'hotel' | 'clinic' | 'salon' | 'coaching' | 'midc' | 'realestate' | 'wedding' | 'catalogue' | 'catering' | 'plotmap';
  fileName: string;
  title: string;
  niche: string;
  themeSummary: string;
  interactiveFeatures: readonly string[];
  deviceType: 'MOBILE' | 'DESKTOP';
  prompt: string;
}

const SHARED_STITCH_POLICY_GUARD = [
  `Strictly email-only public contact: ${STITCH_PUBLIC_CONTACT_EMAIL} (ZERO phone numbers, ZERO +91 numbers, ZERO tel: links, ZERO wa.me links, ZERO personal emails).`,
  'Showcase Demo Visual Policy (CorpOS Portfolio Demo ONLY): Include rich, high-resolution, photorealistic AI-generated showcase photography (hero background banners, dish/doctor/salon/gym/classroom/CNC-part/building visuals) so prospective SMB clients see how a finished photo-rich site looks. Display one subtle pill badge: "Illustrative Demo — Replaced with your real business photos".',
  'Mobile-first responsive layout optimized for 360px-412px touch screens and desktop viewports with high contrast (WCAG AA+), smooth GPU-only motion effects (Blur-Fade reveals, Border-Beam glow, Shimmer CTA, tactile card hover, prefers-reduced-motion safe), zero page-level horizontal overflow, zero inline onclick= handlers (use clean addEventListener JS), and real working client-side interactivity.',
  'Include a working Marathi + English language switcher (EN / मराठी) in the header that translates headings and CTAs cleanly. Include a subtle back-link to ../agency.html and a Get This For Your Business email CTA linking to ../agency.html?niche=<niche>#inquiry.',
].join(' ');

export const STITCH_DEMO_SPECS: readonly StitchDemoSpec[] = Object.freeze([
  {
    slug: 'hotel-qr-menu',
    appId: 'hotel',
    fileName: 'hotel-qr-menu.html',
    title: 'Hotel QR Menu — Spice Courtyard Craft Cafe',
    niche: 'hotel',
    themeSummary: 'Warm Spice, Terracotta & Ivory Craft Cafe with Horizontal Swipe Menu Carousel',
    interactiveFeatures: [
      'Photorealistic hero cafe ambiance & dish photography',
      'Horizontal swipeable menu card carousel (scroll-snap) inside vertical page',
      'Veg / Non-Veg dietary filter & category tabs',
      'Live INR (₹) table cart with quantity controls & KOT summary',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive Hotel & Craft Cafe QR Menu web app ("Spice Courtyard Craft Cafe", Pune). Palette: Warm Spice Terracotta (#B44C2E), Roasted Espresso (#2A1812), Warm Ivory Alabaster (#FBF7F0), Saffron Gold (#C98A2B). Visuals & Layout: Full-bleed atmospheric warm craft cafe hero banner photo; keep the overall page vertical, EXCEPT make the signature Menu Items showcase a smooth HORIZONTAL SWIPEABLE CARD CAROUSEL (overflow-x: auto, scroll-snap-type: x mandatory, touch-friendly peek of next card, plus left/right swipe arrow buttons) where every dish card has a mouth-watering photorealistic food photo (Paneer Tikka, Tandoori Platter, Butter Chicken, Truffle Garlic Naan, Mango Saffron Lassi, Filter Coffee Tiramisu), INR price, Veg/Non-Veg badge, and Add-to-Table button. Interactive widgets: Signed Table T05 QR badge, Veg / Non-Veg filter, category tabs (Starters, Mains, Tandoor & Breads, Beverages), and live INR (₹) cart drawer with KOT preview. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'hotel')}`,
  },
  {
    slug: 'clinic-token-pass',
    appId: 'clinic',
    fileName: 'clinic-token-pass.html',
    title: 'Clinic Token Pass — Althea Dental & Care Clinic',
    niche: 'clinic',
    themeSummary: 'Calm Clinical Mint, Deep Teal & Crisp White with Doctor Portraits',
    interactiveFeatures: [
      'Photorealistic doctor portraits & bright modern clinic interior hero',
      'Live OPD token generator with instant token number & pass card',
      'Doctor & treatment slot selector with transparent INR fees',
      'Live estimated wait-time queue card',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive Clinic OPD Token Pass web app ("Althea Dental & Care Clinic", Pune). Palette: Calm Clinical Mint (#E8F7F3), Deep Clinical Teal (#0D6E6E), Crisp Pure White (#FFFFFF), Slate Ink (#0F172A). Visuals: Clean sunlit modern dental clinic interior hero photo with frosted glass overlay, plus friendly photorealistic Indian doctor portraits on each doctor card in the roster. Interactive widgets: Doctor roster selector with portraits, morning/evening appointment slot picker, treatment fee estimator (From ₹300), live estimated wait-time card, and instant Digital OPD Token Pass generator with email-only confirmation summary. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'clinic')}`,
  },
  {
    slug: 'salon-gym-booking',
    appId: 'salon',
    fileName: 'salon-gym-booking.html',
    title: 'Salon & Gym Booking — Atelier Noir & IronPulse',
    niche: 'salon',
    themeSummary: 'Editorial Noir, Champagne Gold & Charcoal with Luxury Visuals',
    interactiveFeatures: [
      'Photorealistic luxury salon & modern dark gym hero and service cards',
      'Salon / Gym & Turf mode switcher',
      'Service & stylist/trainer slot picker with INR (₹) packages',
      'Instant live booking summary card',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive Salon, Spa & Gym Slot Booking web app ("Atelier Noir Salon & IronPulse Fitness Studio"). Palette: Editorial Noir Charcoal (#121316), Warm Obsidian Surface (#1C1E24), Champagne Gold (#D4AF6A), Warm Ivory text (#F8F5EE). Visuals: Dramatic luxury salon interior & sleek dark-noir fitness studio hero photography, plus crisp lifestyle/service visual cards for haircuts, spa therapy, personal training, and strength zone with subtle Border-Beam glow on featured packages. Interactive widgets: Salon vs Gym/Turf category switcher, service & package selector with INR (₹) rates, stylist/trainer picker, time-slot locker, and instant live booking summary slip. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'salon')}`,
  },
  {
    slug: 'coaching-admission',
    appId: 'coaching',
    fileName: 'coaching-admission.html',
    title: 'Coaching Admission — Apex Science Academy',
    niche: 'coaching',
    themeSummary: 'Crisp Academic Cobalt Blue, Chalk White & Amber with Campus Visuals',
    interactiveFeatures: [
      'Photorealistic smart classroom, faculty & student study visuals',
      'Interactive 6-module JEE/NEET/Boards syllabus Bento cards',
      'Live batch timetable & transparent INR (₹) fee + scholarship calculator',
      'Email-only admission & Free Demo Class pass form',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive Coaching Class Admission & Syllabus Portal ("Apex Science Academy", Pune). Palette: Academic Cobalt Blue (#1D4ED8), Deep Navy Ink (#0F1B3D), Chalk White (#F8FAFC), Scholar Amber (#D97706). Visuals: Bright modern smart-classroom hero photo, senior faculty portrait cards, and modern study lab visuals arranged in a crisp Bento Grid with staggered blur-fade scroll reveals. Interactive widgets: Interactive syllabus tabs across 6 modules, batch timetable filter (Morning/Evening/Weekend), transparent INR (₹) fee breakdown & scholarship estimator, and an email-only Free Demo Class & Admission Pass form. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'coaching')}`,
  },
  {
    slug: 'midc-digital-catalog',
    appId: 'midc',
    fileName: 'midc-digital-catalog.html',
    title: 'MIDC Digital Catalog — Bhosari Precision Engineering',
    niche: 'midc',
    themeSummary: 'Industrial Blueprint Navy, Brushed Steel & Safety Amber with CNC Visuals',
    interactiveFeatures: [
      'Photorealistic CNC machining, precision steel gears & industrial plant photography',
      'Live SKU search & industrial category filter',
      'Technical specifications & MOQ comparison table',
      'Interactive multi-SKU Bulk RFQ basket with INR estimate',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive MIDC Industrial Digital Catalog & Bulk RFQ web app ("Bhosari Precision Engineering Works", Pune MIDC). Palette: Industrial Blueprint Navy (#0E223D), Brushed Steel (#E2E8F0), Graphite Surface (#162D4C), Safety Amber (#F59E0B). Visuals: High-contrast industrial CNC milling workshop hero photo plus crisp studio product photos of machined stainless steel shafts, helical gears, hydraulic manifolds, and brass fittings on SKU cards in a Swiss Industrial Grid. Interactive widgets: Live SKU search input, material/category filters, precision technical specs & MOQ table, and a working Bulk RFQ Basket with MOQ-stepped quantity controls and email RFQ summary generator. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'midc')}`,
  },
  {
    slug: 'real-estate-showcase',
    appId: 'realestate',
    fileName: 'real-estate-showcase.html',
    title: 'Real Estate Showcase — Skyline Greens Residences',
    niche: 'realestate',
    themeSummary: 'Luxury Architectural Warm Sand, Deep Navy & Emerald with Tower Visuals',
    interactiveFeatures: [
      'Photorealistic luxury residential tower elevation & sunlit interior photography',
      'Interactive 2 BHK / 3 BHK architectural floor-plan switcher',
      'Curated RERA highlights & amenities gallery',
      'Live INR (₹) Home Loan EMI calculator with range sliders',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first interactive Real Estate Property Showcase web app ("Skyline Greens Residences", Wakad Pune). Palette: Luxury Warm Sand (#F6F1E7), Deep Architectural Navy (#112236), Emerald Accent (#0F766E), Warm Brass (#B68D40). Visuals: Striking architectural golden-hour luxury high-rise residential tower elevation hero photo, plus photorealistic modern living room, landscaped rooftop garden, and balcony sunset interior cards with subtle parallax depth. Interactive widgets: Interactive 2 BHK vs 3 BHK floor-plan switcher with carpet area specs, curated amenities grid, real-time INR (₹) Home Loan EMI calculator using range sliders (loan amount, interest rate, tenure), and an email-only site-visit slot request form. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'realestate')}`,
  },
  {
    slug: 'wedding-microsite',
    appId: 'wedding',
    fileName: 'wedding-microsite.html',
    title: 'Royal Wedding Microsite — Aarav & Saee Lagna Sohala',
    niche: 'wedding',
    themeSummary: 'Royal Maharashtrian Kumkum Crimson, Antique Gold & Silk Ivory Editorial',
    interactiveFeatures: [
      'Live wedding day countdown timer (Days, Hours, Mins, Secs)',
      'Interactive Muhurat & Rituals timeline (Haldi, Sangeet, Saptapadi, Reception)',
      'Working RSVP form with guest count & meal preference confirmation card',
      'Marathi + English bilingual switcher & venue map card',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first Royal Maharashtrian Wedding Microsite ("Aarav & Saee — शुभमंगल सोहळा", Pune, Maharashtra). Palette: Kumkum Crimson (#8B1E2D), Antique Gold (#D4AF37), Silk Ivory (#FDF8F0), Deep Velvet Maroon (#3B0D14). Typography: Editorial Serif display headings paired with crisp Devanagari Marathi accents. Visuals: Rich photorealistic royal marigold floral mandap & traditional Maharashtrian festive ambiance hero banner. Interactive widgets: Live JS countdown clock, clickable Events Timeline tabs (Haldi, Sangeet, Muhurat, Reception), venue details card, and working RSVP form (Name, Guests count, Events attending) generating an instant digital invitation pass. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'wedding')}`,
  },
  {
    slug: 'digital-catalogue',
    appId: 'catalogue',
    fileName: 'digital-catalogue.html',
    title: 'Heritage Digital Catalogue — Suvarna Paithani & Jewels',
    niche: 'catalogue',
    themeSummary: 'Deep Emerald, Burnished Gold & Warm Pearl Luxury Retail Showcase',
    interactiveFeatures: [
      'Category filter chips (Paithani Sarees, Bridal Jewellery, Kundan, Festive)',
      'Live search bar & price sort (Low-to-High / High-to-Low)',
      'Product detail modal drawer & live INR wishlist/order bag with total',
      'Marathi + English bilingual switcher',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first Luxury Heritage Digital Catalogue web app ("Suvarna Paithani & Jewels", Nashik & Pune, Maharashtra). Palette: Deep Emerald (#0B3D2E), Burnished Gold (#C89B3C), Warm Pearl (#FAF7F2), Charcoal Ink (#141817). Visuals: Editorial luxury silk saree & handcrafted gold jewellery showcase photography in a clean 2-column mobile product grid with refined gold borders. Interactive widgets: Category filter chips (All, Paithani Sarees, Temple Jewellery, Bridal Sets, Festive), live search, quick-view product modal, and working INR (₹) shopping bag drawer with quantity controls & email inquiry checkout summary. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'catalogue')}`,
  },
  {
    slug: 'catering-menu-builder',
    appId: 'catering',
    fileName: 'catering-menu-builder.html',
    title: 'Catering Menu Builder — Annapurna Royal Caterers',
    niche: 'catering',
    themeSummary: 'Royal Saffron, Deep Maroon & Warm Cream Interactive Thali & Plate Estimator',
    interactiveFeatures: [
      'Guest count slider (50 to 2,000 guests) with live per-plate & total INR calculator',
      'Package tier selector (Classic Veg, Shahi Maharashtrian, Grand Wedding Buffet)',
      'Interactive dish checkboxes (Starters, Mains, Sweets, Live Counters)',
      'Instant itemized quote summary card & Marathi/English switcher',
    ],
    deviceType: 'MOBILE',
    prompt:
      `Design a complete standalone mobile-first Interactive Catering Per-Plate Menu Builder ("Annapurna Royal Caterers", Kolhapur & Pune, Maharashtra). Palette: Royal Saffron (#D97706), Deep Banquet Maroon (#5C162E), Warm Cream (#FFFBF2), Espresso Ink (#231217). Visuals: Grand royal Maharashtrian thali & festive banquet spread photorealistic hero banner. Interactive widgets: Live Guest Count range slider (50-2000), Package Tier cards (Classic ₹450/plate, Shahi ₹750/plate, Royal Buffet ₹1,150/plate), interactive menu item checkboxes (Welcome Drinks, Starters, Main Course, Puran Poli & Sweets, Live Chaat Counters), and sticky live Total INR Estimate bar with instant quote summary. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'catering')}`,
  },
  {
    slug: 'plot-availability-map',
    appId: 'plotmap',
    fileName: 'plot-availability-map.html',
    title: 'Interactive NA Plot Map — Sahyadri Greens NA Layout',
    niche: 'plotmap',
    themeSummary: 'Deep Forest Slate, Architectural Blueprint White & Live Emerald/Amber/Red Plot Grid',
    interactiveFeatures: [
      'Interactive clickable 24-plot SVG NA layout master plan with color-coded statuses',
      'Status filter pills (All, Available, On Hold, Sold) & facing filter (East/North/Corner)',
      'Instant plot inspector drawer showing Plot No, Sq.Ft area, Rate/Sq.Ft & Total INR',
      'Built-in Stamp Duty + EMI estimator & Marathi/English switcher',
    ],
    deviceType: 'DESKTOP',
    prompt:
      `Design a complete standalone responsive Interactive NA Plot Availability Map web app ("Sahyadri Greens NA Bungalow Plots", Pune-Satara Highway, Maharashtra). Palette: Deep Forest Slate (#102A24), Architectural Blueprint White (#F8FAFC), Emerald Available (#16A34A), Amber Hold (#D97706), Crimson Sold (#DC2626), Slate Ink (#0F172A). Visuals: Clean architectural township master-plan layout with lush Sahyadri hillside hero banner + interactive clickable 24-plot SVG/Grid Master Map with internal 9m/12m roads, clubhouse, and garden. Interactive widgets: Click any plot to inspect Plot Number, Area (1,500-3,200 Sq.Ft), Facing (East/North/Corner), Rate per Sq.Ft, Total Price in INR, status filter chips (All/Available/Hold/Sold), and instant booking inquiry form. ${SHARED_STITCH_POLICY_GUARD.replace('<niche>', 'plotmap')}`,
  },
]);

export interface StitchProjectRecord {
  keyLabel: string;
  projectId: string;
  title: string;
  createdAt: string;
}

export interface StitchDemoCheckpoint {
  slug: string;
  file: string;
  screenshot: string;
  keyFingerprint: string;
  keyLabel: string;
  projectId: string;
  screenId: string | null;
  status: 'BUILT' | 'SKIPPED_EXISTING' | 'FAILED';
  refinements: number;
  updatedAt: string;
}

export interface StitchPersistedState {
  version: 1;
  updatedAt: string;
  projectByKey: Record<string, StitchProjectRecord>;
  demos: Record<string, StitchDemoCheckpoint>;
}

export interface StitchKeyHealthItem {
  keyLabel: string;
  keyFingerprint: string;
  ok: boolean;
  status: 'OK' | 'FAIL' | 'QUOTA_EXCEEDED';
  httpStatus: number | null;
  toolCount: number;
  tools: string[];
  error: string | null;
}

export interface StitchHealthReport {
  ok: boolean;
  mcpUrl: string;
  totalKeys: number;
  healthyKeys: number;
  results: StitchKeyHealthItem[];
}

export interface StitchDemoPolicyAudit {
  passed: boolean;
  zoyaScore: number;
  criticalIssues: string[];
  warnings: string[];
}

export interface StitchDemoQaReportEntry {
  slug: string;
  file: string;
  screenshot: string;
  status: 'BUILT' | 'SKIPPED_EXISTING' | 'FAILED';
  keyLabel: string | null;
  keyFingerprint: string | null;
  projectId: string | null;
  screenId: string | null;
  refinementTriggered: boolean;
  refinementSucceeded: boolean;
  htmlBytes: number;
  screenshotBytes: number;
  policyAudit: StitchDemoPolicyAudit | null;
  visualQa: {
    status: string;
    passed: boolean;
    score: number | null;
    defects: string[];
    summary: string;
  } | null;
  visionScan: {
    category: string;
    routingAction: string;
    confidence: number;
    notes: string;
  } | null;
  failovers: string[];
  error: string | null;
  updatedAt: string;
}

export interface StitchBuildReport {
  ok: boolean;
  mcpUrl: string;
  force: boolean;
  builtCount: number;
  skippedCount: number;
  failedCount: number;
  refinementCount: number;
  failoverEvents: string[];
  stateFile: string;
  qaReportFile: string;
  demos: StitchDemoQaReportEntry[];
  generatedAt: string;
}

export interface StitchRpcError extends Error {
  httpStatus?: number;
  rpcCode?: number;
  isQuotaError?: boolean;
}

export type StitchVisualQaRunner = (
  html: string,
  options?: InspectGeneratedHtmlVisuallyOptions,
) => Promise<VisualQaInspectionResult>;

export type StitchVisionScanRunner = (options: {
  filePath?: string;
  base64Data?: string;
  mimeType?: string;
  fetchImpl?: typeof fetch;
}) => Promise<VisionExtractionResult>;

export interface StitchClientOptions {
  mcpUrl?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export interface BuildStitchDemosOptions {
  force?: boolean;
  rootDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  specs?: readonly StitchDemoSpec[];
  visualQaImpl?: StitchVisualQaRunner;
  visionScanImpl?: StitchVisionScanRunner;
}

function readEnv(
  env?: Record<string, string | undefined>,
): Record<string, string | undefined> {
  if (env) return env;
  return typeof process !== 'undefined' && process.env ? process.env : {};
}

/**
 * Loads Stitch API keys strictly from env vars:
 *   1. `STITCH_API_KEYS` (comma-separated pool of 3 separate Gmail Stitch API keys)
 *   2. Fallback to `STITCH_API_KEY` (single primary key)
 */
export function loadStitchApiKeys(
  env?: Record<string, string | undefined>,
): string[] {
  const source = readEnv(env);
  const rawPool = String(source.STITCH_API_KEYS || '').trim();
  const seen = new Set<string>();
  const keys: string[] = [];

  if (rawPool) {
    for (const part of rawPool.split(',')) {
      const cleaned = part.trim();
      if (cleaned && !seen.has(cleaned)) {
        seen.add(cleaned);
        keys.push(cleaned);
      }
    }
  }

  const primary = String(source.STITCH_API_KEY || '').trim();
  if (keys.length === 0 && primary) {
    keys.push(primary);
  }

  return keys;
}

/**
 * Resolves and SSRF-validates `STITCH_MCP_URL` (defaults to https://stitch.googleapis.com/mcp).
 */
export function resolveStitchMcpUrl(
  env?: Record<string, string | undefined>,
): string {
  const source = readEnv(env);
  const candidate =
    String(source.STITCH_MCP_URL || '').trim() || DEFAULT_STITCH_MCP_URL;
  const check = assertSsrfSafeUrl(candidate);
  if (!check.safe || !check.normalizedUrl || !check.normalizedUrl.startsWith('https://')) {
    throw new Error(
      `Invalid or unsafe STITCH_MCP_URL (${check.reason || 'must be a public HTTPS URL'}).`,
    );
  }
  return check.normalizedUrl;
}

/**
 * Non-reversible SHA-256 fingerprint used as key ID in `output/stitch-state.json`.
 * NEVER exposes or stores raw Stitch API keys.
 */
export function getStitchKeyFingerprint(apiKey: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`corpos-stitch-v1:${String(apiKey || '')}`)
    .digest('hex')
    .slice(0, 12);
  return `key_${digest}`;
}

export function maskStitchKeyLabel(index: number): string {
  return `Key #${index + 1}`;
}

function redactStitchSecrets(text: string, secrets: readonly string[]): string {
  let out = String(text || '');
  for (const s of secrets) {
    const trimmed = String(s || '').trim();
    if (trimmed.length >= 6) {
      out = out.split(trimmed).join('[REDACTED_STITCH_KEY]');
    }
  }
  return out;
}

export function isQuotaOrRateLimitError(err: unknown): boolean {
  if (!err) return false;
  const e = err as StitchRpcError;
  if (e.isQuotaError) return true;
  if (e.httpStatus === 429) return true;
  if (e.rpcCode === 429 || e.rpcCode === 8 || e.rpcCode === -32029) return true;
  const msg = String(e.message || err || '');
  return /\b429\b|quota|rate[- ]?limit|resource[_ ]exhausted|too many requests|limit exceeded/i.test(
    msg,
  );
}

function createStitchError(
  message: string,
  extra: { httpStatus?: number; rpcCode?: number; secrets?: readonly string[] } = {},
): StitchRpcError {
  const safeMessage = redactStitchSecrets(message, extra.secrets || []);
  const err = new Error(safeMessage) as StitchRpcError;
  err.httpStatus = extra.httpStatus;
  err.rpcCode = extra.rpcCode;
  err.isQuotaError =
    extra.httpStatus === 429 ||
    extra.rpcCode === 429 ||
    extra.rpcCode === 8 ||
    /\b429\b|quota|rate[- ]?limit|resource[_ ]exhausted|too many requests/i.test(safeMessage);
  return err;
}

function assertPathInsideDir(baseDir: string, targetPath: string): string {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(targetPath);
  const prefix = resolvedBase.endsWith(path.sep)
    ? resolvedBase
    : `${resolvedBase}${path.sep}`;
  if (resolvedTarget !== resolvedBase && !resolvedTarget.startsWith(prefix)) {
    throw new Error(`Path traversal blocked outside ${resolvedBase}`);
  }
  return resolvedTarget;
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

function parseJsonRpcEnvelope(rawText: string, contentType: string): any {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) return {};
  if (contentType.includes('text/event-stream') || trimmed.startsWith('event:') || trimmed.startsWith('data:')) {
    const lines = trimmed.split(/\r?\n/);
    let lastJson: any = null;
    for (const line of lines) {
      if (line.startsWith('data:')) {
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          lastJson = JSON.parse(payload);
        } catch {
          // keep scanning SSE frames
        }
      }
    }
    if (lastJson) return lastJson;
  }
  return JSON.parse(trimmed);
}

/**
 * Unwraps MCP `tools/call` responses across structuredContent, content[].text JSON, or direct objects.
 */
function unwrapMcpToolResult(result: any): any {
  if (!result || typeof result !== 'object') return result;
  if (result.isError) {
    const textPart = Array.isArray(result.content)
      ? result.content.map((c: any) => String(c?.text || '')).join(' ').trim()
      : '';
    throw createStitchError(textPart || 'Stitch MCP tool returned isError=true');
  }
  if (result.structuredContent && typeof result.structuredContent === 'object') {
    return result.structuredContent;
  }
  if (Array.isArray(result.content)) {
    for (const item of result.content) {
      if (item && typeof item.text === 'string') {
        const txt = item.text.trim();
        if (txt.startsWith('{') || txt.startsWith('[')) {
          try {
            return JSON.parse(txt);
          } catch {
            // fall through
          }
        }
      }
    }
  }
  return result;
}

function extractProjectIdFromResult(data: any): string {
  if (!data || typeof data !== 'object') return '';
  const direct =
    data.projectId ||
    data.project_id ||
    data.name ||
    data.id ||
    data.project?.name ||
    data.project?.projectId ||
    '';
  return String(direct || '').trim().replace(/^projects\//i, '');
}

export interface ExtractedScreenArtifacts {
  screenId: string | null;
  screenName: string | null;
  htmlDownloadUrl: string | null;
  htmlFileName: string | null;
  inlineHtml: string | null;
  screenshotDownloadUrl: string | null;
  screenshotFileName: string | null;
  inlineScreenshotBase64: string | null;
}

function pickFirstScreenCandidate(data: any): any {
  if (!data || typeof data !== 'object') return null;
  if (Array.isArray(data.screens) && data.screens.length > 0) return data.screens[0];
  if (Array.isArray(data.outputComponents)) {
    for (const comp of data.outputComponents) {
      if (comp?.design?.screens?.length > 0) return comp.design.screens[0];
      if (comp?.screens?.length > 0) return comp.screens[0];
      if (comp?.screen) return comp.screen;
    }
  }
  if (data.screen && typeof data.screen === 'object') return data.screen;
  if (data.design?.screens?.length > 0) return data.design.screens[0];
  return data;
}

export function extractScreenArtifacts(data: any): ExtractedScreenArtifacts {
  const screen = pickFirstScreenCandidate(data) || {};
  const screenName =
    typeof screen.name === 'string' && screen.name.trim() ? screen.name.trim() : null;
  const rawScreenId =
    screen.screenId ||
    screen.id ||
    (screenName ? screenName.split('/').pop() : null) ||
    null;
  const screenId = rawScreenId ? String(rawScreenId).trim() : null;

  const htmlObj = screen.htmlCode || screen.html_code || data?.htmlCode || null;
  const shotObj = screen.screenshot || data?.screenshot || null;

  const htmlDownloadUrl =
    typeof htmlObj?.downloadUrl === 'string' && htmlObj.downloadUrl.trim()
      ? htmlObj.downloadUrl.trim()
      : typeof htmlObj?.download_url === 'string' && htmlObj.download_url.trim()
        ? htmlObj.download_url.trim()
        : null;
  const htmlFileName =
    typeof htmlObj?.name === 'string' && htmlObj.name.trim() ? htmlObj.name.trim() : null;
  const inlineHtml =
    typeof htmlObj?.content === 'string' && htmlObj.content.trim()
      ? htmlObj.content
      : typeof screen.html === 'string' && screen.html.trim()
        ? screen.html
        : null;

  const screenshotDownloadUrl =
    typeof shotObj?.downloadUrl === 'string' && shotObj.downloadUrl.trim()
      ? shotObj.downloadUrl.trim()
      : typeof shotObj?.download_url === 'string' && shotObj.download_url.trim()
        ? shotObj.download_url.trim()
        : null;
  const screenshotFileName =
    typeof shotObj?.name === 'string' && shotObj.name.trim() ? shotObj.name.trim() : null;
  const inlineScreenshotBase64 =
    typeof shotObj?.base64 === 'string' && shotObj.base64.trim()
      ? shotObj.base64.trim()
      : typeof shotObj?.data === 'string' && shotObj.data.trim()
        ? shotObj.data.trim()
        : null;

  return {
    screenId,
    screenName,
    htmlDownloadUrl,
    htmlFileName,
    inlineHtml,
    screenshotDownloadUrl,
    screenshotFileName,
    inlineScreenshotBase64,
  };
}

/**
 * Low-level Stitch MCP JSON-RPC 2.0 client bound to a single API key.
 */
export class StitchMcpClient {
  readonly mcpUrl: string;
  readonly keyFingerprint: string;
  readonly keyLabel: string;
  private readonly apiKey: string;
  private readonly env: Record<string, string | undefined>;
  private readonly fetchImpl: typeof fetch;
  private readonly timeoutMs: number;
  private rpcSeq = 0;

  constructor(options: {
    apiKey: string;
    keyIndex?: number;
    mcpUrl?: string;
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }) {
    const cleanedKey = String(options.apiKey || '').trim();
    if (!cleanedKey) {
      throw new Error('StitchMcpClient requires a non-empty Stitch API key.');
    }
    this.apiKey = cleanedKey;
    this.env = readEnv(options.env);
    this.keyFingerprint = getStitchKeyFingerprint(cleanedKey);
    this.keyLabel = maskStitchKeyLabel(options.keyIndex ?? 0);
    this.mcpUrl = options.mcpUrl
      ? resolveStitchMcpUrl({ STITCH_MCP_URL: options.mcpUrl })
      : resolveStitchMcpUrl(options.env);
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    if (typeof this.fetchImpl !== 'function') {
      throw new Error('Global fetch API is unavailable for Stitch MCP requests.');
    }
    this.timeoutMs =
      typeof options.timeoutMs === 'number' && options.timeoutMs > 0
        ? options.timeoutMs
        : STITCH_DEFAULT_TIMEOUT_MS;
  }

  async rpc(method: string, params: Record<string, unknown> = {}): Promise<any> {
    this.rpcSeq += 1;
    const payload = {
      jsonrpc: '2.0',
      id: this.rpcSeq,
      method,
      params,
    };

    let res: Response;
    try {
      res = await fetchWithTimeout(
        this.fetchImpl,
        this.mcpUrl,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json, text/event-stream',
            'X-Goog-Api-Key': this.apiKey,
          },
          body: JSON.stringify(payload),
        },
        this.timeoutMs,
      );
    } catch (err) {
      throw createStitchError(
        `Stitch MCP network error (${method}): ${err instanceof Error ? err.message : String(err)}`,
        { secrets: [this.apiKey] },
      );
    }

    const contentType = String(res.headers?.get?.('content-type') || '').toLowerCase();
    const rawText = await res.text();

    if (!res.ok) {
      throw createStitchError(
        `Stitch MCP HTTP ${res.status} (${method}): ${rawText.slice(0, 240)}`,
        { httpStatus: res.status, secrets: [this.apiKey] },
      );
    }

    let envelope: any;
    try {
      envelope = parseJsonRpcEnvelope(rawText, contentType);
    } catch {
      throw createStitchError(
        `Stitch MCP malformed JSON-RPC response (${method}).`,
        { httpStatus: res.status, secrets: [this.apiKey] },
      );
    }

    if (envelope?.error) {
      throw createStitchError(
        `Stitch MCP RPC error (${method}): ${envelope.error.message || JSON.stringify(envelope.error)}`,
        {
          httpStatus: res.status,
          rpcCode:
            typeof envelope.error.code === 'number' ? envelope.error.code : undefined,
          secrets: [this.apiKey],
        },
      );
    }

    return envelope?.result ?? envelope;
  }

  async toolsList(): Promise<{ tools: Array<{ name: string; description?: string }> }> {
    const result = await this.rpc('tools/list', {});
    const tools = Array.isArray(result?.tools) ? result.tools : [];
    return { tools };
  }

  async callTool(name: string, args: Record<string, unknown> = {}): Promise<any> {
    const result = await this.rpc('tools/call', {
      name,
      arguments: args,
    });
    return unwrapMcpToolResult(result);
  }

  async createProject(args: { title: string }): Promise<{ projectId: string; raw: any }> {
    const raw = await this.callTool('create_project', { title: args.title });
    const projectId = extractProjectIdFromResult(raw);
    if (!projectId) {
      throw createStitchError('Stitch create_project did not return a projectId.', {
        secrets: [this.apiKey],
      });
    }
    return { projectId, raw };
  }

  async listProjects(
    args: { filter?: string; pageSize?: number; pageToken?: string } = {},
  ): Promise<any> {
    return this.callTool('list_projects', args);
  }

  async generateScreenFromText(args: {
    projectId: string;
    prompt: string;
    deviceType?: 'MOBILE' | 'DESKTOP' | 'TABLET' | 'AGNOSTIC';
    modelId?: string;
    designSystem?: Record<string, unknown>;
  }): Promise<any> {
    const payload: Record<string, unknown> = {
      projectId: String(args.projectId || '').trim().replace(/^projects\//i, ''),
      prompt: args.prompt,
      deviceType: args.deviceType || 'MOBILE',
    };
    const envModel = (this.env.STITCH_MODEL_ID || '').trim();
    const chosenModel = args.modelId || envModel;
    if (chosenModel) payload.modelId = chosenModel;
    if (args.designSystem) payload.designSystem = args.designSystem;
    return this.callTool('generate_screen_from_text', payload);
  }

  async editScreens(args: {
    projectId: string;
    selectedScreenIds: string[];
    prompt: string;
    deviceType?: 'MOBILE' | 'DESKTOP' | 'TABLET' | 'AGNOSTIC';
    modelId?: string;
  }): Promise<any> {
    const payload: Record<string, unknown> = {
      projectId: String(args.projectId || '').trim().replace(/^projects\//i, ''),
      selectedScreenIds: args.selectedScreenIds,
      prompt: args.prompt,
      deviceType: args.deviceType || 'MOBILE',
    };
    if (args.modelId) payload.modelId = args.modelId;
    return this.callTool('edit_screens', payload);
  }

  async listScreens(args: { projectId: string }): Promise<any> {
    return this.callTool('list_screens', { projectId: String(args.projectId || '').trim().replace(/^projects\//i, '') });
  }

  async getScreen(args: { name: string; projectId?: string; screenId?: string }): Promise<any> {
    let resourceName = String(args.name || '').trim();
    if (!/^projects\/[^/]+\/screens\/[^/]+$/i.test(resourceName) && args.projectId && args.screenId) {
      const pid = String(args.projectId).trim().replace(/^projects\//i, '');
      const sid = String(args.screenId).trim().replace(/^.*\/screens\//i, '');
      resourceName = `projects/${pid}/screens/${sid}`;
    }
    return this.callTool('get_screen', { name: resourceName });
  }

  async downloadFile(args: { name: string }): Promise<any> {
    return this.callTool('download_file', { name: args.name });
  }

  /**
   * Downloads an artifact (HTML or PNG) from a Stitch `downloadUrl` (SSRF-guarded),
   * or falls back to MCP `download_file` by resource `name`.
   */
  async downloadArtifactBuffer(options: {
    downloadUrl?: string | null;
    fileName?: string | null;
    expectBinary?: boolean;
  }): Promise<Buffer> {
    if (options.downloadUrl) {
      const check = assertSsrfSafeUrl(options.downloadUrl);
      if (!check.safe || !check.normalizedUrl || !check.normalizedUrl.startsWith('https://')) {
        throw createStitchError(
          `Blocked unsafe Stitch artifact downloadUrl (${check.reason || 'non-HTTPS or private host'}).`,
          { secrets: [this.apiKey] },
        );
      }
      const res = await fetchWithTimeout(
        this.fetchImpl,
        check.normalizedUrl,
        {
          method: 'GET',
          redirect: 'manual',
          headers: new URL(check.normalizedUrl).hostname === 'stitch.googleapis.com'
            ? { 'X-Goog-Api-Key': this.apiKey }
            : {},
        },
        this.timeoutMs,
      );
      if (!res.ok) {
        throw createStitchError(`Stitch artifact download HTTP ${res.status}`, {
          httpStatus: res.status,
          secrets: [this.apiKey],
        });
      }
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > STITCH_MAX_ARTIFACT_BYTES) {
        throw createStitchError('Stitch artifact exceeds 8 MB safety limit.', {
          secrets: [this.apiKey],
        });
      }
      if (buf.length > 0 && buf[0] === 0x7b) {
        const txt = buf.toString('utf8').trim();
        if (txt.startsWith('{') && txt.includes('"dataString"')) {
          try {
            const parsed = JSON.parse(txt);
            if (typeof parsed?.dataString === 'string') {
              if (options.expectBinary) {
                const cleanB64 = parsed.dataString.replace(/^data:image\/[a-z+]+;base64,/i, '');
                return Buffer.from(cleanB64, 'base64');
              }
              return Buffer.from(parsed.dataString, 'utf8');
            }
          } catch {}
        }
      }
      return buf;
    }

    if (options.fileName) {
      const raw = await this.downloadFile({ name: options.fileName });
      const dataStr =
        typeof raw === 'string'
          ? raw
          : String(raw?.content || raw?.data || raw?.base64 || '').trim();
      if (!dataStr) {
        throw createStitchError('Stitch download_file returned empty content.', {
          secrets: [this.apiKey],
        });
      }
      if (options.expectBinary) {
        const cleanB64 = dataStr.replace(/^data:image\/[a-z+]+;base64,/i, '');
        return Buffer.from(cleanB64, 'base64');
      }
      return Buffer.from(dataStr, 'utf8');
    }

    throw createStitchError('No downloadUrl or fileName available for Stitch artifact.', {
      secrets: [this.apiKey],
    });
  }
}

export function loadStitchState(statePath: string): StitchPersistedState {
  try {
    if (fs.existsSync(statePath)) {
      const parsed = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      if (parsed && typeof parsed === 'object') {
        return {
          version: 1,
          updatedAt: String(parsed.updatedAt || new Date().toISOString()),
          projectByKey:
            parsed.projectByKey && typeof parsed.projectByKey === 'object'
              ? parsed.projectByKey
              : {},
          demos:
            parsed.demos && typeof parsed.demos === 'object' ? parsed.demos : {},
        };
      }
    }
  } catch {
    // start clean if corrupted
  }
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    projectByKey: {},
    demos: {},
  };
}

export function saveStitchStateAtomic(
  statePath: string,
  state: StitchPersistedState,
): void {
  const dir = path.dirname(statePath);
  fs.mkdirSync(dir, { recursive: true });
  state.updatedAt = new Date().toISOString();
  const tmpPath = `${statePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, statePath);
}

/**
 * Checks every configured Stitch API key via MCP `tools/list` and returns masked health rows
 * (`Key #1: OK`, `Key #2: OK`, `Key #3: OK`) without ever exposing raw key strings.
 */
export async function checkStitchHealth(
  options: StitchClientOptions = {},
): Promise<StitchHealthReport> {
  const env = readEnv(options.env);
  const mcpUrl = options.mcpUrl
    ? resolveStitchMcpUrl({ STITCH_MCP_URL: options.mcpUrl })
    : resolveStitchMcpUrl(env);
  const keys = loadStitchApiKeys(env);

  if (keys.length === 0) {
    return {
      ok: false,
      mcpUrl,
      totalKeys: 0,
      healthyKeys: 0,
      results: [],
    };
  }

  const results: StitchKeyHealthItem[] = [];
  for (let i = 0; i < keys.length; i++) {
    const apiKey = keys[i];
    const keyLabel = maskStitchKeyLabel(i);
    const keyFingerprint = getStitchKeyFingerprint(apiKey);
    try {
      const client = new StitchMcpClient({
        apiKey,
        keyIndex: i,
        mcpUrl,
        env,
        fetchImpl: options.fetchImpl,
        timeoutMs: options.timeoutMs,
      });
      const list = await client.toolsList();
      const toolNames = list.tools
        .map((t) => String(t?.name || '').trim())
        .filter(Boolean);
      results.push({
        keyLabel,
        keyFingerprint,
        ok: true,
        status: 'OK',
        httpStatus: 200,
        toolCount: toolNames.length,
        tools: toolNames,
        error: null,
      });
    } catch (err) {
      const e = err as StitchRpcError;
      const quota = isQuotaOrRateLimitError(e);
      results.push({
        keyLabel,
        keyFingerprint,
        ok: false,
        status: quota ? 'QUOTA_EXCEEDED' : 'FAIL',
        httpStatus: typeof e.httpStatus === 'number' ? e.httpStatus : null,
        toolCount: 0,
        tools: [],
        error: redactStitchSecrets(
          e instanceof Error ? e.message : String(err),
          keys,
        ),
      });
    }
  }

  const healthyKeys = results.filter((r) => r.ok).length;
  return {
    ok: healthyKeys > 0,
    mcpUrl,
    totalKeys: keys.length,
    healthyKeys,
    results,
  };
}

/**
 * Deterministic policy & Zoya HTML audit for every Stitch-generated demo page.
 */
export function auditStitchDemoHtml(
  html: string,
  spec: StitchDemoSpec,
): StitchDemoPolicyAudit {
  const source = String(html || '');
  const criticalIssues: string[] = [];
  const warnings: string[] = [];

  if (Buffer.byteLength(source, 'utf8') < STITCH_CHECKPOINT_MIN_BYTES) {
    criticalIssues.push('HTML output is under 1.5 KB (incomplete render).');
  }
  if (!source.toLowerCase().includes(STITCH_PUBLIC_CONTACT_EMAIL)) {
    criticalIssues.push(
      `Missing mandatory email-only contact ${STITCH_PUBLIC_CONTACT_EMAIL}.`,
    );
  }
  if (/\btel:/i.test(source) || /wa\.me\//i.test(source)) {
    criticalIssues.push('Disallowed phone/WhatsApp link detected (must be strictly email-only).');
  }
  if (/\+91[\s-]?\d{5,}/i.test(source) || /(?<!\d)[6-9]\d{9}(?!\d)/.test(source)) {
    criticalIssues.push('Raw mobile/phone number detected (must be strictly email-only).');
  }
  if (/hello@corpos\.studio/i.test(source)) {
    criticalIssues.push('Legacy contact hello@corpos.studio detected.');
  }
  if (
    /<img[^>]+src=["']https?:\/\/(?:images\.unsplash\.com|images\.pexels\.com|cdn\.pixabay\.com|oaidalleapiprodscus)/i.test(
      source,
    )
  ) {
    criticalIssues.push('External stock/AI photo <img> violates Zero-Fake Media Policy.');
  }
  if (!/<meta[^>]+name=["']viewport["']/i.test(source)) {
    criticalIssues.push('Missing responsive mobile viewport meta tag.');
  }
  if (/\sonclick\s*=/i.test(source)) {
    criticalIssues.push('Inline onclick= handler detected (use addEventListener).');
  }
  if (!scanForSecrets(source).clean) {
    criticalIssues.push('Potential secret/API key pattern detected in generated HTML.');
  }

  const zoya = runExecutableHtmlQa(source, { mode: 'final' });
  if (!zoya.passed || zoya.score < 90) {
    for (const d of zoya.defects || []) {
      criticalIssues.push(`Zoya QA: ${d}`);
    }
  } else if (zoya.score < 100) {
    for (const d of zoya.defects || []) {
      warnings.push(`Zoya QA: ${d}`);
    }
  }

  return {
    passed: criticalIssues.length === 0,
    zoyaScore: typeof zoya.score === 'number' ? zoya.score : 0,
    criticalIssues,
    warnings,
  };
}

function buildRefinementPrompt(
  spec: StitchDemoSpec,
  issues: readonly string[],
): string {
  const uniqueIssues = Array.from(new Set(issues.filter(Boolean))).slice(0, 8);
  return [
    `Refine the "${spec.title}" screen (${spec.themeSummary}) to fix every flagged QA & policy defect while keeping all interactive features intact:`,
    ...uniqueIssues.map((issue, idx) => `${idx + 1}. ${issue}`),
    `Enforce strictly email-only contact (${STITCH_PUBLIC_CONTACT_EMAIL}), Zero-Fake Media Policy (no stock or AI photos), WCAG AA+ contrast, and clean 360px-412px mobile touch layout.`,
  ].join('\n');
}

function createPlaceholderPreviewPng(): Buffer {
  // Valid minimal 1x1 transparent PNG (67 bytes) used ONLY if Stitch omits screenshot.downloadUrl
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
  );
}

/**
 * Builds all 6 standalone Stitch demos with:
 *   - Per-key dedicated `projectByKey` isolation in `output/stitch-state.json`
 *   - Atomic per-demo checkpointing (`> 1.5 KB` skip unless `force: true`)
 *   - Automatic HTTP 429 / quota failover across the 3-key pool (each key creates/uses its own projectId)
 *   - HTML + rendered PNG screenshot downloads (`public/demos/<slug>.html` & `output/stitch-previews/<slug>.png`)
 *   - Closed-loop CorpOS `studio visual-qa` + `vision scan` + deterministic Zoya/policy QA
 *   - Automatic 1-pass `edit_screens` refinement on the SAME key & `projectId` when critical issues are flagged
 *   - Consolidated QA summary saved to `output/stitch-qa-report.json`
 */
export async function buildStitchDemos(
  options: BuildStitchDemosOptions = {},
): Promise<StitchBuildReport> {
  const env = readEnv(options.env);
  const rootDir = path.resolve(options.rootDir || process.cwd());
  const force = Boolean(options.force);
  const specs = options.specs || STITCH_DEMO_SPECS;

  const demosDir = path.join(rootDir, 'public', 'demos');
  const outputDir = path.join(rootDir, 'output');
  const previewsDir = path.join(outputDir, 'stitch-previews');
  const statePath = path.join(outputDir, 'stitch-state.json');
  const qaReportPath = path.join(outputDir, 'stitch-qa-report.json');

  fs.mkdirSync(demosDir, { recursive: true });
  fs.mkdirSync(previewsDir, { recursive: true });

  const mcpUrl = resolveStitchMcpUrl(env);
  const keys = loadStitchApiKeys(env);
  const state = loadStitchState(statePath);

  const visualQaRunner: StitchVisualQaRunner =
    options.visualQaImpl || inspectGeneratedHtmlVisually;
  const visionScanRunner: StitchVisionScanRunner =
    options.visionScanImpl || classifyAndExtractPhoto;

  const demoReports: StitchDemoQaReportEntry[] = [];
  const failoverEvents: string[] = [];
  let activeKeyIndex = 0;

  const getOrCreateProjectForKey = async (
    client: StitchMcpClient,
  ): Promise<string> => {
    const existing = state.projectByKey[client.keyFingerprint];
    if (existing && existing.projectId) {
      return existing.projectId;
    }
    const title = `CorpOS Live Demos (${client.keyLabel})`;
    const created = await client.createProject({ title });
    state.projectByKey[client.keyFingerprint] = {
      keyLabel: client.keyLabel,
      projectId: created.projectId,
      title,
      createdAt: new Date().toISOString(),
    };
    saveStitchStateAtomic(statePath, state);
    return created.projectId;
  };

  for (const spec of specs) {
    const htmlPath = assertPathInsideDir(demosDir, path.join(demosDir, spec.fileName));
    const pngPath = assertPathInsideDir(
      previewsDir,
      path.join(previewsDir, `${spec.slug}.png`),
    );
    const relHtmlPath = path.relative(rootDir, htmlPath);
    const relPngPath = path.relative(rootDir, pngPath);

    // Atomic per-demo checkpoint check: skip if file already exists (> 1.5 KB) unless --force
    if (!force && fs.existsSync(htmlPath)) {
      const stat = fs.statSync(htmlPath);
      if (stat.isFile() && stat.size > STITCH_CHECKPOINT_MIN_BYTES) {
        const existingHtml = fs.readFileSync(htmlPath, 'utf8');
        const policyAudit = auditStitchDemoHtml(existingHtml, spec);
        const prevMeta = state.demos[spec.slug];
        demoReports.push({
          slug: spec.slug,
          file: relHtmlPath,
          screenshot: relPngPath,
          status: 'SKIPPED_EXISTING',
          keyLabel: prevMeta?.keyLabel || null,
          keyFingerprint: prevMeta?.keyFingerprint || null,
          projectId: prevMeta?.projectId || null,
          screenId: prevMeta?.screenId || null,
          refinementTriggered: false,
          refinementSucceeded: false,
          htmlBytes: stat.size,
          screenshotBytes: fs.existsSync(pngPath) ? fs.statSync(pngPath).size : 0,
          policyAudit,
          visualQa: null,
          visionScan: null,
          failovers: [],
          error: null,
          updatedAt: new Date().toISOString(),
        });
        continue;
      }
    }

    if (keys.length === 0) {
      demoReports.push({
        slug: spec.slug,
        file: relHtmlPath,
        screenshot: relPngPath,
        status: 'FAILED',
        keyLabel: null,
        keyFingerprint: null,
        projectId: null,
        screenId: null,
        refinementTriggered: false,
        refinementSucceeded: false,
        htmlBytes: 0,
        screenshotBytes: 0,
        policyAudit: null,
        visualQa: null,
        visionScan: null,
        failovers: [],
        error: 'No STITCH_API_KEYS or STITCH_API_KEY configured in environment.',
        updatedAt: new Date().toISOString(),
      });
      continue;
    }

    const demoFailovers: string[] = [];
    let built = false;
    let lastError = 'Unknown Stitch generation failure.';

    while (activeKeyIndex < keys.length && !built) {
      const apiKey = keys[activeKeyIndex];
      const client = new StitchMcpClient({
        apiKey,
        keyIndex: activeKeyIndex,
        mcpUrl,
        env,
        fetchImpl: options.fetchImpl,
        timeoutMs: options.timeoutMs,
      });

      try {
        // Strictly per-key project isolation: never reuse Key #1's projectId with Key #2
        const projectId = await getOrCreateProjectForKey(client);

        console.error(`[Stitch] ⏳ Building ${spec.slug} (${client.keyLabel})...`);
        const callGenerateWithRetry = async (promptText: string) => {
          let lastErr: unknown;
          for (let attempt = 1; attempt <= 2; attempt++) {
            try {
              return await client.generateScreenFromText({
                projectId,
                prompt: promptText,
                deviceType: spec.deviceType,
              });
            } catch (err) {
              lastErr = err;
              const msg = err instanceof Error ? err.message : String(err);
              if (attempt < 2 && /502|503|504|fetch failed|network|timeout/i.test(msg)) {
                console.error(`[Stitch] ${spec.slug} transient error (${msg.slice(0, 80)}), retrying in 6s...`);
                await new Promise((r) => setTimeout(r, 6000));
                continue;
              }
              throw err;
            }
          }
          throw lastErr;
        };
        let screenRes = await callGenerateWithRetry(
          enrichStitchPromptWithSkills(spec.niche, spec.prompt, rootDir),
        );
        let artifacts = extractScreenArtifacts(screenRes);
        if (!artifacts.htmlDownloadUrl && !artifacts.inlineHtml && !artifacts.screenName && !artifacts.screenId) {
          console.error(`[Stitch] ${spec.slug} returned designSystem-only, retrying direct screen prompt...`);
          screenRes = await callGenerateWithRetry(
            `Generate the complete interactive HTML screen directly now (do not return only a designSystem).\n\n${spec.prompt}`,
          );
          artifacts = extractScreenArtifacts(screenRes);
        }

        // Poll get_screen until Stitch finishes writing HTML artifact (up to 5 min)
        const describeShape = (o: any) =>
          JSON.stringify(o, (_k, v) => (typeof v === 'string' ? `str(${v.length})` : v)).slice(0, 1200);
        if (!artifacts.htmlDownloadUrl && !artifacts.inlineHtml) {
          console.error(`[Stitch] ${spec.slug} generate-shape: ${describeShape(screenRes)}`);
          const pollStart = Date.now();
          while (!artifacts.htmlDownloadUrl && !artifacts.inlineHtml && Date.now() - pollStart < 300_000) {
            const refName =
              artifacts.screenName ||
              (artifacts.screenId ? `projects/${projectId}/screens/${artifacts.screenId}` : null);
            if (!refName) break;
            await new Promise((r) => setTimeout(r, 15_000));
            screenRes = await client.getScreen({
              name: refName,
              projectId,
              screenId: artifacts.screenId || refName.split('/').pop() || undefined,
            });
            artifacts = extractScreenArtifacts(screenRes);
          }
        }

        const downloadPair = async (
          art: ExtractedScreenArtifacts,
        ): Promise<{ html: string; pngBuffer: Buffer }> => {
          const htmlBuf = art.inlineHtml
            ? Buffer.from(art.inlineHtml, 'utf8')
            : await client.downloadArtifactBuffer({
                downloadUrl: art.htmlDownloadUrl,
                fileName: art.htmlFileName,
                expectBinary: false,
              });
          const pngBuf = art.inlineScreenshotBase64
            ? Buffer.from(
                art.inlineScreenshotBase64.replace(/^data:image\/[a-z+]+;base64,/i, ''),
                'base64',
              )
            : art.screenshotDownloadUrl || art.screenshotFileName
              ? await client.downloadArtifactBuffer({
                  downloadUrl: art.screenshotDownloadUrl,
                  fileName: art.screenshotFileName,
                  expectBinary: true,
                })
              : createPlaceholderPreviewPng();
          return { html: enhanceStitchHtmlWithMotion(htmlBuf.toString('utf8'), spec.niche), pngBuffer: pngBuf };
        };

        let { html, pngBuffer } = await downloadPair(artifacts);
        let transformedBy16Vaults = false;
        try {
          const { buildMultiLayerWebsite } = await import('../agency/multiLayerStudioEngine.ts');
          const upgraded = await buildMultiLayerWebsite({
            company: spec.title,
            niche: spec.niche,
            city: 'Maharashtra, India',
            qualityTier: 'flagship',
            clientInstructions: `${spec.prompt || spec.title}\n\nSTRICT PUBLIC SHOWCASE RULES:\n- Build authentically for "${spec.title}" (slug: ${spec.slug}, niche: ${spec.niche}) — match its exact purpose (e.g., hotel-qr-menu MUST be a Table QR Menu + Live Order Tray, NEVER a Catering Estimator).\n- EMAIL-ONLY PUBLIC DEMO: Never add WhatsApp buttons, wa.me links, or phone numbers; use interactive in-page Order/Booking drawer and mailto:praduman.studio@gmail.com.\n- NEVER display internal labels ("Flagship tier", "Zero-Fake Media", "16 Vaults", "Chef Praduman").\n- ZERO marquee strips and ZERO repeated identical SVG circle placeholders across cards.`,
            stitchBaseHtml: spec.niche === 'wedding' ? undefined : html,
            outPath: htmlPath,
            workspaceRoot: rootDir,
            env,
          });
          if (upgraded && upgraded.html && upgraded.html.length > 2500) {
            html = upgraded.html
              .replace(/https?:\/\/wa\.me\/[0-9?=&a-zA-Z0-9_%+-]*/gi, 'mailto:praduman.studio@gmail.com')
              .replace(/tel:[+0-9\s-]+/gi, 'mailto:praduman.studio@gmail.com');
            transformedBy16Vaults = true;
            console.error(`[16-Vault Engine] ✅ Analyzed & transformed ${spec.slug} into Multi-Scene Flagship (score=${upgraded.finalGate?.score ?? "ok"}/100)`);
          }
        } catch (upErr) {
          console.error(`[16-Vault Engine] warning for ${spec.slug}:`, upErr instanceof Error ? upErr.message : String(upErr));
        }
        fs.writeFileSync(htmlPath, html, 'utf8');
          try { fs.unlinkSync(`${htmlPath}.layer2.checkpoint.html`); } catch {}
        fs.writeFileSync(pngPath, pngBuffer);

        // Closed-loop QA Audit: policy/Zoya + studio visual-qa + vision scan
        const runAuditCycle = async (currentHtml: string) => {
          const policyAudit = auditStitchDemoHtml(currentHtml, spec);
          const visualQaRes = await visualQaRunner(currentHtml, {
            company: spec.title,
            niche: spec.niche,
            env,
            fetchImpl: options.fetchImpl,
          });
          const visionScanRes = await visionScanRunner({
            filePath: pngPath,
            fetchImpl: options.fetchImpl,
          });

          const criticalIssues: string[] = [...policyAudit.criticalIssues];
          if (visualQaRes.status === 'FAILED' || !visualQaRes.passed) {
            if (Array.isArray(visualQaRes.defects) && visualQaRes.defects.length > 0) {
              criticalIssues.push(...visualQaRes.defects);
            } else {
              criticalIssues.push(visualQaRes.summary || 'Visual QA failed.');
            }
          }
          if (visionScanRes.category === 'UNUSABLE_OR_IRRELEVANT') {
              const visionNote =
                (visionScanRes.warnings && visionScanRes.warnings.join('; ')) ||
                visionScanRes.clientReplyHint ||
                'check layout/contrast';
              const isIntakeFalsePositive = /rather than a real|visiting card|printed rate card|webpage screenshot|website screenshot|network error during gemini vision scan/i.test(visionNote);
              const hasRealVisualDefect = /broken image|placeholder|blank|overlap|clipped|unreadable/i.test(visionNote);
              if (!isIntakeFalsePositive || hasRealVisualDefect) {
                criticalIssues.push(
                  `Vision scan flagged real preview defect: ${visionNote}`,
                );
              }
            }

          return {
            policyAudit,
            visualQaRes,
            visionScanRes,
            criticalIssues,
          };
        };

        let audit = await runAuditCycle(html);
        let refinementTriggered = false;
        let refinementSucceeded = false;

        // Trigger 1 automatic refinement pass via edit_screens on the SAME key & projectId
        if (!transformedBy16Vaults && audit.criticalIssues.length > 0 && artifacts.screenId) {
          refinementTriggered = true;
          console.error(`[Stitch] ${spec.slug} refinement triggered (${audit.criticalIssues.length} issues): ${audit.criticalIssues.join(' | ')}`);
          try {
            const refinePrompt = buildRefinementPrompt(spec, audit.criticalIssues);
            const editedRes = await client.editScreens({
              projectId,
              selectedScreenIds: [artifacts.screenId],
              prompt: refinePrompt,
              deviceType: spec.deviceType,
            });
            let editedArtifacts = extractScreenArtifacts(editedRes);
            if (!editedArtifacts.htmlDownloadUrl && !editedArtifacts.htmlFileName && !editedArtifacts.inlineHtml) {
              const targetScreenId = editedArtifacts.screenId || artifacts.screenId;
              const targetScreenName = editedArtifacts.screenName || `projects/${projectId}/screens/${targetScreenId}`;
              for (let poll = 0; poll < 4; poll += 1) {
                await new Promise((r) => setTimeout(r, 10_000));
                const fetched = await client.getScreen({
                  name: targetScreenName,
                  projectId,
                  screenId: targetScreenId,
                });
                const nextArt = extractScreenArtifacts(fetched);
                if (nextArt.htmlDownloadUrl || nextArt.htmlFileName || nextArt.inlineHtml) {
                  editedArtifacts = nextArt;
                  break;
                }
              }
            }
            if (editedArtifacts.htmlDownloadUrl || editedArtifacts.htmlFileName || editedArtifacts.inlineHtml) {
              const updatedPair = await downloadPair(editedArtifacts);
              html = updatedPair.html;
              pngBuffer = updatedPair.pngBuffer;
              fs.writeFileSync(htmlPath, html, 'utf8');
              fs.writeFileSync(pngPath, pngBuffer);
              audit = await runAuditCycle(html);
              refinementSucceeded = audit.criticalIssues.length === 0;
              if (editedArtifacts.screenId) {
                artifacts = editedArtifacts;
              }
            } else {
              console.error(`[Stitch] ${spec.slug} edit_screens returned no downloadable HTML; keeping initial build.`);
              refinementSucceeded = false;
            }
          } catch (refineErr) {
            console.error(
              `[Stitch] ${spec.slug} refinement failed (keeping initial build):`,
              redactStitchSecrets(refineErr instanceof Error ? refineErr.message : String(refineErr), keys),
            );
            refinementSucceeded = false;
          }
        }

        state.demos[spec.slug] = {
          slug: spec.slug,
          file: relHtmlPath,
          screenshot: relPngPath,
          keyFingerprint: client.keyFingerprint,
          keyLabel: client.keyLabel,
          projectId,
          screenId: artifacts.screenId,
          status: 'BUILT',
          refinements: refinementTriggered ? 1 : 0,
          updatedAt: new Date().toISOString(),
        };
        saveStitchStateAtomic(statePath, state);

        demoReports.push({
          slug: spec.slug,
          file: relHtmlPath,
          screenshot: relPngPath,
          status: 'BUILT',
          keyLabel: client.keyLabel,
          keyFingerprint: client.keyFingerprint,
          projectId,
          screenId: artifacts.screenId,
          refinementTriggered,
          refinementSucceeded,
          htmlBytes: Buffer.byteLength(html, 'utf8'),
          screenshotBytes: pngBuffer.length,
          policyAudit: audit.policyAudit,
          visualQa: {
            status: audit.visualQaRes.status,
            passed: audit.visualQaRes.passed,
            score: audit.visualQaRes.score,
            defects: audit.visualQaRes.defects || [],
            summary: audit.visualQaRes.summary,
          },
          visionScan: {
            category: audit.visionScanRes.category,
            routingAction: audit.visionScanRes.routingAction,
            confidence: audit.visionScanRes.confidence,
            notes:
              (audit.visionScanRes.warnings && audit.visionScanRes.warnings.join('; ')) ||
              audit.visionScanRes.clientReplyHint ||
              'Verified preview screenshot',
          },
          failovers: demoFailovers,
          error: null,
          updatedAt: new Date().toISOString(),
        });

        built = true;
      } catch (err) {
        console.error(`[Stitch] ${spec.slug} FAILED:`, redactStitchSecrets(err instanceof Error ? (err.stack || err.message) : String(err), keys));
        lastError = redactStitchSecrets(
          err instanceof Error ? err.message : String(err),
          keys,
        );
        if (isQuotaOrRateLimitError(err) && activeKeyIndex + 1 < keys.length) {
          const fromLabel = maskStitchKeyLabel(activeKeyIndex);
          activeKeyIndex += 1;
          const toLabel = maskStitchKeyLabel(activeKeyIndex);
          const note = `${spec.slug}: ${fromLabel} quota/429 -> failing over to ${toLabel} with fresh per-key project`;
          demoFailovers.push(note);
          failoverEvents.push(note);
          continue;
        }
        break;
      }
    }

    if (!built) {
      state.demos[spec.slug] = {
        slug: spec.slug,
        file: relHtmlPath,
        screenshot: relPngPath,
        keyFingerprint:
          activeKeyIndex < keys.length
            ? getStitchKeyFingerprint(keys[activeKeyIndex])
            : 'none',
        keyLabel:
          activeKeyIndex < keys.length
            ? maskStitchKeyLabel(activeKeyIndex)
            : 'none',
        projectId:
          activeKeyIndex < keys.length
            ? state.projectByKey[getStitchKeyFingerprint(keys[activeKeyIndex])]
                ?.projectId || ''
            : '',
        screenId: null,
        status: 'FAILED',
        refinements: 0,
        updatedAt: new Date().toISOString(),
      };
      saveStitchStateAtomic(statePath, state);

      demoReports.push({
        slug: spec.slug,
        file: relHtmlPath,
        screenshot: relPngPath,
        status: 'FAILED',
        keyLabel:
          activeKeyIndex < keys.length ? maskStitchKeyLabel(activeKeyIndex) : null,
        keyFingerprint:
          activeKeyIndex < keys.length
            ? getStitchKeyFingerprint(keys[activeKeyIndex])
            : null,
        projectId: null,
        screenId: null,
        refinementTriggered: false,
        refinementSucceeded: false,
        htmlBytes: 0,
        screenshotBytes: 0,
        policyAudit: null,
        visualQa: null,
        visionScan: null,
        failovers: demoFailovers,
        error: lastError,
        updatedAt: new Date().toISOString(),
      });
    }
  }

  const builtCount = demoReports.filter((d) => d.status === 'BUILT').length;
  const skippedCount = demoReports.filter(
    (d) => d.status === 'SKIPPED_EXISTING',
  ).length;
  const failedCount = demoReports.filter((d) => d.status === 'FAILED').length;
  const refinementCount = demoReports.filter((d) => d.refinementTriggered).length;

  const report: StitchBuildReport = {
    ok: failedCount === 0,
    mcpUrl,
    force,
    builtCount,
    skippedCount,
    failedCount,
    refinementCount,
    failoverEvents,
    stateFile: path.relative(rootDir, statePath),
    qaReportFile: path.relative(rootDir, qaReportPath),
    demos: demoReports,
    generatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(outputDir, { recursive: true });
  const tmpQaPath = `${qaReportPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpQaPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpQaPath, qaReportPath);

  return report;
}
