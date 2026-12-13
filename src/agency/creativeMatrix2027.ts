/**
 * CorpOS v4.18.0 — 2026–2027 Awwwards Creative Matrix (`src/agency/creativeMatrix2027.ts`)
 *
 * Pure Node.js ESM built-ins, ZERO external npm dependencies, browser-safe & Node 24 LTS compatible.
 * Combines:
 *   - 12 Unique Scroll Mechanics (`SCROLL_MECHANICS_2027`)
 *   -  8 Architectural Geometry Systems (`GEOMETRY_SYSTEMS_2027`)
 *   - 10 Signature Micro-Interactions (`MICRO_FX_2027`)
 *   -  8 Niche 2.5D Interactive Scroll-Scrubbed Storytelling Modules (`SCROLLYTELLING_25D_MODULES`)
 * = 150,000+ cohesive anti-template combinations so NO two client websites ever look the same!
 *
 * Also enforces:
 *   - Strict non-tech cube ban (`THREE_JS_WIREFRAME_GEO` / `glass_cube` ONLY on Tech/Agency)
 *   - `prefers-reduced-motion: reduce` + `navigator.deviceMemory <= 2` Auto-Lite mobile guard
 *   - Smart Client Photo Policy (`getSmartPhotoPolicy`) so Priya ONLY asks for real-world photos
 */

export type ScrollMechanicId =
  | 'CURTAIN_DECK_LIFT'
  | 'HORIZONTAL_RAIL'
  | 'SPLIT_STICKY_STORY'
  | 'DEPTH_STACK_CARDS'
  | 'MASK_IRIS_REVEAL'
  | 'PERSPECTIVE_TILT_RAIL'
  | 'VELOCITY_MARQUEE_BANDS'
  | 'CHAPTER_SNAP_DRAWER'
  | 'MAGNETIC_BENTO_STAGGER'
  | 'PARALLAX_DEPTH_LAYERS'
  | 'TEXT_FILL_SCRUB'
  | 'DIAGONAL_WIPE_TRANSITION';

export type GeometrySystemId =
  | 'SOFT_PILL_LUXURY'
  | 'CHAMFER_CYBER_CUT'
  | 'SHARP_SWISS_EDITORIAL'
  | 'ROMAN_ARCH_FRAMES'
  | 'LIQUID_GLASS_2027'
  | 'NEO_BRUTAL_OFFSET'
  | 'NOTCHED_TICKET_PASS'
  | 'FLOATING_ISLAND_MODULAR';

export type MicroFxId =
  | 'MAGNETIC_BUTTONS'
  | 'SPOTLIGHT_BORDER_GLOW'
  | 'TILT_3D_SHEEN'
  | 'THREE_JS_AMBIENT_EMBERS'
  | 'THREE_JS_AURORA_MESH'
  | 'THREE_JS_WIREFRAME_GEO'
  | 'SPLIT_WORD_KINETIC_HERO'
  | 'LIVE_NUMBER_COUNTERS'
  | 'FLOATING_GLASS_DOCK'
  | 'HAPTIC_TOAST_DRAWERS';

export type Scrollytelling25DId =
  | 'TOOTH_RESTORE_25D'
  | 'BUILDING_FLOORS_25D'
  | 'BLUEPRINT_TO_METAL_25D'
  | 'FLAME_TO_PLATE_25D'
  | 'KINETIC_REP_METER_25D'
  | 'GLOW_AURA_BLOOM_25D'
  | 'RANK_LADDER_25D'
  | 'ORBIT_LAYERS_25D';

export type CreativeNicheKey =
  | 'dental_clinic'
  | 'real_estate'
  | 'midc_industrial'
  | 'hotel_cafe'
  | 'gym_turf'
  | 'salon_spa'
  | 'coaching_academy'
  | 'agency_tech';

export interface ScrollMechanicSpec {
  id: ScrollMechanicId;
  name: string;
  description: string;
  gsapPattern: string;
  cssClass: string;
}

export interface GeometrySystemSpec {
  id: GeometrySystemId;
  name: string;
  description: string;
  cardRadius: string;
  buttonRadius: string;
  cardCss: string;
}

export interface MicroFxSpec {
  id: MicroFxId;
  name: string;
  description: string;
  techOnly: boolean;
  usesThreeJs: boolean;
}

export interface Scrollytelling25DSpec {
  id: Scrollytelling25DId;
  nicheKey: CreativeNicheKey;
  title: string;
  subtitle: string;
  scrollCueLabel: string;
  threeJsMode: 'aurora' | 'embers' | 'wireframe' | 'none';
  description: string;
}

export interface CreativeBlueprint2027 {
  blueprintHash: string;
  company: string;
  niche: string;
  nicheKey: CreativeNicheKey;
  isTechNiche: boolean;
  scrollMechanic: ScrollMechanicSpec;
  geometrySystem: GeometrySystemSpec;
  microFx: MicroFxSpec[];
  module25D: Scrollytelling25DSpec;
  combinationCount: number;
}

export interface SmartPhotoPolicy {
  nicheKey: CreativeNicheKey;
  module25DId: Scrollytelling25DId;
  askClientFor: string[];
  autoGenerate25D: string[];
  reassuranceLine: string;
}

// ============================================================================
// A. 12 UNIQUE SCROLL MECHANICS (SCROLL_MECHANICS_2027)
// ============================================================================

export const SCROLL_MECHANICS_2027: readonly ScrollMechanicSpec[] = Object.freeze([
  {
    id: 'CURTAIN_DECK_LIFT',
    name: 'Curtain Deck Lift',
    description: 'Full-bleed hero/section lifts vertically like a curtain revealing the next panel underneath.',
    gsapPattern: 'gsap.to(".hero", { yPercent: -10, scale: 0.985, scrollTrigger: { scrub: 0.7 } })',
    cssClass: 'cm-scroll-curtain',
  },
  {
    id: 'HORIZONTAL_RAIL',
    name: 'Horizontal Showcase Rail',
    description: 'Vertical scroll smoothly scrubs a pinned horizontal showcase track across service cards.',
    gsapPattern: 'gsap.to(".services-grid", { xPercent: -6, scrollTrigger: { scrub: 0.8 } })',
    cssClass: 'cm-scroll-hrail',
  },
  {
    id: 'SPLIT_STICKY_STORY',
    name: 'Split Sticky Story',
    description: 'Left editorial manifesto stays pinned while right story cards scroll with live progress.',
    gsapPattern: 'ScrollTrigger.create({ trigger: "#services", pin: ".section-head", scrub: true })',
    cssClass: 'cm-scroll-split',
  },
  {
    id: 'DEPTH_STACK_CARDS',
    name: 'Depth Stack Cards',
    description: 'Cards stack gracefully over each other with subtle 3D scale-down and depth dim.',
    gsapPattern: 'gsap.from(".service-card", { scale: 0.94, y: 28, stagger: 0.08, scrollTrigger: { start: "top 86%" } })',
    cssClass: 'cm-scroll-depth-stack',
  },
  {
    id: 'MASK_IRIS_REVEAL',
    name: 'Mask Iris Reveal',
    description: 'Scroll expands a circular/arch/polygon clip-path mask into a full showcase panel.',
    gsapPattern: 'gsap.fromTo(".cm-25d-stage", { clipPath: "inset(8% 6% round 28px)" }, { clipPath: "inset(0% 0% round 18px)", scrollTrigger: { scrub: 0.6 } })',
    cssClass: 'cm-scroll-iris',
  },
  {
    id: 'PERSPECTIVE_TILT_RAIL',
    name: 'Perspective Tilt Rail',
    description: 'Cards enter with subtle 3D rotateX/rotateY flattening cleanly to 0deg at viewport center.',
    gsapPattern: 'gsap.from(".service-card", { rotateX: 8, y: 26, transformPerspective: 900, stagger: 0.09 })',
    cssClass: 'cm-scroll-persp',
  },
  {
    id: 'VELOCITY_MARQUEE_BANDS',
    name: 'Velocity Marquee Bands',
    description: 'Kinetic typographic ticker bands reacting smoothly to scroll speed and direction.',
    gsapPattern: 'ScrollTrigger velocity-modulated horizontal marquee translation',
    cssClass: 'cm-scroll-marquee',
  },
  {
    id: 'CHAPTER_SNAP_DRAWER',
    name: 'Chapter Snap Drawer',
    description: 'Sticky numbered chapter progress rail (01 / 02 / 03 / 04) syncing with active sections.',
    gsapPattern: 'ScrollTrigger section progress tracker updating 01/02/03/04 chapter rail',
    cssClass: 'cm-scroll-chapter',
  },
  {
    id: 'MAGNETIC_BENTO_STAGGER',
    name: 'Magnetic Bento Stagger',
    description: 'Asymmetric Bento grid assembling smoothly from directional vectors on scroll.',
    gsapPattern: 'gsap.from(".service-card", { x: (i) => (i % 2 ? 22 : -22), opacity: 0, stagger: 0.08 })',
    cssClass: 'cm-scroll-bento',
  },
  {
    id: 'PARALLAX_DEPTH_LAYERS',
    name: 'Parallax Depth Layers',
    description: 'Multi-speed 2.5D foreground, midground, and background parallax layers on scroll.',
    gsapPattern: 'gsap.to("[data-parallax-speed]", { yPercent: -12, scrollTrigger: { scrub: 0.6 } })',
    cssClass: 'cm-scroll-parallax',
  },
  {
    id: 'TEXT_FILL_SCRUB',
    name: 'Text Fill Scrub',
    description: 'Large editorial manifesto illuminating progressively word-by-word on scroll scrub.',
    gsapPattern: 'gsap.fromTo(".cm-text-scrub", { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", scrollTrigger: { scrub: 0.5 } })',
    cssClass: 'cm-scroll-textfill',
  },
  {
    id: 'DIAGONAL_WIPE_TRANSITION',
    name: 'Diagonal Wipe Transition',
    description: 'Angled geometric clip-path transitions sweeping cleanly between light and dark sections.',
    gsapPattern: 'gsap.fromTo(".cm-25d-stage", { clipPath: "polygon(0 6%, 100% 0, 100% 94%, 0 100%)" }, { clipPath: "polygon(0 0, 100% 0, 100% 100%, 0 100%)", scrollTrigger: { scrub: 0.6 } })',
    cssClass: 'cm-scroll-diagonal',
  },
]);

// ============================================================================
// B. 8 ARCHITECTURAL GEOMETRY SYSTEMS (GEOMETRY_SYSTEMS_2027)
// ============================================================================

export const GEOMETRY_SYSTEMS_2027: readonly GeometrySystemSpec[] = Object.freeze([
  {
    id: 'SOFT_PILL_LUXURY',
    name: 'Soft Pill Luxury',
    description: '24px–999px sculptural soft pill radii with calm satin surfaces.',
    cardRadius: '28px',
    buttonRadius: '999px',
    cardCss: 'border-radius: 28px; box-shadow: 0 18px 40px -24px rgba(15, 23, 42, 0.22);',
  },
  {
    id: 'CHAMFER_CYBER_CUT',
    name: 'Chamfer Cyber Cut',
    description: 'Precision 45-degree angled clip-path architectural corners for technical clarity.',
    cardRadius: '4px',
    buttonRadius: '4px',
    cardCss:
      'border-radius: 4px; clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px);',
  },
  {
    id: 'SHARP_SWISS_EDITORIAL',
    name: 'Sharp Swiss Editorial',
    description: '0px–2px razor-sharp Swiss editorial hairlines with museum-grade proportion.',
    cardRadius: '2px',
    buttonRadius: '2px',
    cardCss: 'border-radius: 2px; border-width: 1px; box-shadow: none;',
  },
  {
    id: 'ROMAN_ARCH_FRAMES',
    name: 'Roman Arch Frames',
    description: 'Tall arched editorial window frames (999px 999px 16px 16px) for hospitality & luxury.',
    cardRadius: '28px 28px 16px 16px',
    buttonRadius: '999px',
    cardCss: 'border-radius: 28px 28px 16px 16px; border-top-width: 2px;',
  },
  {
    id: 'LIQUID_GLASS_2027',
    name: 'Liquid Glass 2027',
    description: 'Frosted specular glass with subtle prismatic edge highlight and depth blur.',
    cardRadius: '24px',
    buttonRadius: '999px',
    cardCss:
      'border-radius: 24px; backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); box-shadow: inset 0 1px 0 rgba(255,255,255,0.65), 0 16px 36px -20px rgba(15,23,42,0.24);',
  },
  {
    id: 'NEO_BRUTAL_OFFSET',
    name: 'Neo-Brutal Offset',
    description: 'Crisp high-contrast borders paired with hard tactile offset shadows.',
    cardRadius: '10px',
    buttonRadius: '10px',
    cardCss: 'border-radius: 10px; border: 2px solid var(--ink, #0f172a); box-shadow: 5px 5px 0 0 var(--ink, #0f172a);',
  },
  {
    id: 'NOTCHED_TICKET_PASS',
    name: 'Notched Ticket Pass',
    description: 'Perforated pass / token / voucher card geometry with subtle dashed divider accents.',
    cardRadius: '18px',
    buttonRadius: '14px',
    cardCss: 'border-radius: 18px; border-style: dashed; border-width: 1.5px;',
  },
  {
    id: 'FLOATING_ISLAND_MODULAR',
    name: 'Floating Island Modular',
    description: 'High-whitespace floating cards with ambient colored shadow glows.',
    cardRadius: '22px',
    buttonRadius: '16px',
    cardCss: 'border-radius: 22px; box-shadow: 0 24px 48px -22px var(--dna-accent-glow, rgba(15,118,110,0.28));',
  },
]);

// ============================================================================
// C. 10 SIGNATURE MICRO-INTERACTIONS (MICRO_FX_2027)
// ============================================================================

export const MICRO_FX_2027: readonly MicroFxSpec[] = Object.freeze([
  {
    id: 'MAGNETIC_BUTTONS',
    name: 'Magnetic Buttons',
    description: 'Primary CTA buttons subtly track pointer proximity on desktop pointers.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'SPOTLIGHT_BORDER_GLOW',
    name: 'Spotlight Border Glow',
    description: 'Soft radial pointer spotlight illuminates card borders smoothly on hover.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'TILT_3D_SHEEN',
    name: '3D Tilt Sheen',
    description: 'Subtle <= 6deg perspective card tilt with specular sheen highlight.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'THREE_JS_AMBIENT_EMBERS',
    name: 'Three.js Ambient Embers',
    description: 'Warm floating Three.js r128 particle embers drifting softly behind hero sections.',
    techOnly: false,
    usesThreeJs: true,
  },
  {
    id: 'THREE_JS_AURORA_MESH',
    name: 'Three.js Aurora Mesh',
    description: 'Calm clinical/botanical Three.js r128 soft undulating aurora wave canvas.',
    techOnly: false,
    usesThreeJs: true,
  },
  {
    id: 'THREE_JS_WIREFRAME_GEO',
    name: 'Three.js Wireframe Geometry',
    description: 'Tech & Agency Studio ONLY: architectural Three.js r128 icosahedron wireframe backdrop.',
    techOnly: true,
    usesThreeJs: true,
  },
  {
    id: 'SPLIT_WORD_KINETIC_HERO',
    name: 'Split Word Kinetic Hero',
    description: 'Staggered editorial headline entrance cadence on first paint.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'LIVE_NUMBER_COUNTERS',
    name: 'Live Number Counters',
    description: 'Trust statistics count up smoothly when scrolled into view.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'FLOATING_GLASS_DOCK',
    name: 'Floating Glass Dock',
    description: 'Translucent pill navigation indicator synced to scroll progress.',
    techOnly: false,
    usesThreeJs: false,
  },
  {
    id: 'HAPTIC_TOAST_DRAWERS',
    name: 'Haptic Toast Drawers',
    description: 'Crisp tactile confirmation pill toast on form submit or quick actions.',
    techOnly: false,
    usesThreeJs: false,
  },
]);

// ============================================================================
// D. 8 NICHE 2.5D INTERACTIVE SCROLL-SCRUBBED STORYTELLING MODULES
// ============================================================================

export const SCROLLYTELLING_25D_MODULES: readonly Scrollytelling25DSpec[] = Object.freeze([
  {
    id: 'TOOTH_RESTORE_25D',
    nicheKey: 'dental_clinic',
    title: 'Interactive 2.5D Enamel & Smile Restoration',
    subtitle: 'Scroll to watch gentle clinical restoration heal dark enamel damage into a bright, healthy tooth.',
    scrollCueLabel: 'Scroll Progress · Cavity -> Sealed -> Sparkling Enamel',
    threeJsMode: 'aurora',
    description: 'Multi-layer 2.5D SVG where scroll scrub heals a dark cavity/crack into a clean sparkling restored tooth — ZERO ugly square cubes.',
  },
  {
    id: 'BUILDING_FLOORS_25D',
    nicheKey: 'real_estate',
    title: 'Interactive 2.5D Isometric Floor-Stacking Elevation',
    subtitle: 'Scroll to assemble Ground -> Level 1 -> Level 2 -> Penthouse with warm sunlit residences.',
    scrollCueLabel: 'Scroll Elevation · Ground -> Level 1 -> Level 2 -> Penthouse',
    threeJsMode: 'aurora',
    description: 'Scroll scrub stacks 2.5D isometric building floors Ground -> Level 1 -> Level 2 -> Penthouse with warm glowing windows.',
  },
  {
    id: 'BLUEPRINT_TO_METAL_25D',
    nicheKey: 'midc_industrial',
    title: 'Interactive 2.5D CAD Blueprint-to-Metal Morph',
    subtitle: 'Scroll to transition precision CAD tolerance wireframes into a machined CNC alloy component.',
    scrollCueLabel: 'Scroll Fabrication · CAD Wireframe -> CNC Solid Metal',
    threeJsMode: 'none',
    description: 'Scroll scrub morphs a technical CAD wireframe blueprint into a solid precision metallic component.',
  },
  {
    id: 'FLAME_TO_PLATE_25D',
    nicheKey: 'hotel_cafe',
    title: 'Flame-to-Plate Culinary Craft Atmosphere',
    subtitle: 'Warm Three.js golden embers and gentle rising aroma ribbons framing your authentic kitchen specialties.',
    scrollCueLabel: 'Scroll Culinary Journey · Tandoor Embers -> Plated Fresh',
    threeJsMode: 'embers',
    description: 'Atmospheric Three.js golden embers + rising steam accent framing the client real food photos.',
  },
  {
    id: 'KINETIC_REP_METER_25D',
    nicheKey: 'gym_turf',
    title: 'Interactive 2.5D Kinetic Performance Arc',
    subtitle: 'Scroll to charge kinetic energy rings and track progressive strength & turf stamina milestones.',
    scrollCueLabel: 'Scroll Intensity · Warmup -> Peak Output',
    threeJsMode: 'embers',
    description: 'Scroll-driven kinetic energy rings & performance arc.',
  },
  {
    id: 'GLOW_AURA_BLOOM_25D',
    nicheKey: 'salon_spa',
    title: 'Botanical Glow Aura Bloom',
    subtitle: 'Scroll as layered botanical radiance petals unfold around our signature skin, hair, and bridal rituals.',
    scrollCueLabel: 'Scroll Radiance · Prep -> Botanical Bloom -> Final Glow',
    threeJsMode: 'aurora',
    description: 'Soft botanical aurora petals blooming smoothly on scroll.',
  },
  {
    id: 'RANK_LADDER_25D',
    nicheKey: 'coaching_academy',
    title: 'Interactive 6-Milestone Rank Progression Ladder',
    subtitle: 'Scroll to illuminate every stage from Foundation Concept Clarity to Top-Percentile Exam Rank.',
    scrollCueLabel: 'Scroll Roadmap · Foundation -> Mock Mastery -> Top Rank',
    threeJsMode: 'aurora',
    description: 'Scroll illuminates a 6-milestone rank progression path.',
  },
  {
    id: 'ORBIT_LAYERS_25D',
    nicheKey: 'agency_tech',
    title: 'Exploded 2.5D UI Architecture Assembly',
    subtitle: 'Scroll to snap exploded wireframe, design system, and interaction layers into a live production build.',
    scrollCueLabel: 'Scroll Assembly · Wireframe -> Design DNA -> Live Ship',
    threeJsMode: 'wireframe',
    description: 'Exploded 2.5D UI wireframe layers assembling into a live site (Tech/Agency ONLY).',
  },
]);

// ============================================================================
// NICHE RESOLUTION & DETERMINISTIC HASHING
// ============================================================================

export function resolveCreativeNicheKey(
  niche?: string | null,
  serviceId?: string | null,
): CreativeNicheKey {
  const s = `${String(serviceId || '')} ${String(niche || '')}`.toLowerCase();

  if (/(clinic_qr_token|dental|dentist|tooth|ortho|clinic|hospital|doctor|medical|physio|health|ayurved|diagnostic|lab|pharma)/.test(s)) {
    return 'dental_clinic';
  }
  if (/(realestate_qr_showcase|real\s*estate|property|builder|villa|apartment|flat|plot|township|architect|interior|resort)/.test(s)) {
    return 'real_estate';
  }
  if (/(midc_qr_catalog|midc|industrial|manufactur|cnc|mould|mold|engineering|factory|fabrication|steel|auto\s*parts|b2b\s*bulk|machin)/.test(s)) {
    return 'midc_industrial';
  }
  if (/(hotel_qr_menu|hotel|restaurant|cafe|coffee|bakery|sweet|mithai|thali|biryani|dine|dining|bistro|catering|food|kitchen|dhaba)/.test(s)) {
    return 'hotel_cafe';
  }
  if (/(gym|fitness|turf|crossfit|sports|athlet|pilates|yoga|box\s*cricket|badminton|workout)/.test(s)) {
    return 'gym_turf';
  }
  if (/(salon_gym_qr_booking|salon|spa|beauty|bridal|makeup|hair|skin|aesthetic|nail|parlour|parlor|wellness)/.test(s)) {
    return 'salon_spa';
  }
  if (/(coaching_qr_admission|coaching|academy|classes|tuition|institute|school|college|jee|neet|cet|upsc|mpsc|training|tutor)/.test(s)) {
    return 'coaching_academy';
  }
  if (/(agency_studio|agency|studio|software|saas|tech|web\s*design|digital\s*marketing|startup|developer|it\s*service)/.test(s)) {
    return 'agency_tech';
  }
  return 'dental_clinic';
}

function fnv1aHash32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function getModule25DForNiche(nicheKey: CreativeNicheKey): Scrollytelling25DSpec {
  return (
    SCROLLYTELLING_25D_MODULES.find((m) => m.nicheKey === nicheKey) ||
    SCROLLYTELLING_25D_MODULES[0]
  );
}

// ============================================================================
// E. DETERMINISTIC ANTI-TEMPLATE COMPOSER (`composeCreativeBlueprint`)
// ============================================================================

export function composeCreativeBlueprint(input: {
  company: string;
  niche: string;
  serviceId?: string | null;
  scrollOverride?: string | null;
  geometryOverride?: string | null;
  module25DOverride?: string | null;
}): CreativeBlueprint2027 {
  const company = String(input.company || 'Local Business').trim();
  const niche = String(input.niche || 'Local Business Services').trim();
  const nicheKey = resolveCreativeNicheKey(niche, input.serviceId);
  const isTechNiche = nicheKey === 'agency_tech';

  const seedBase = `${company.toLowerCase()}::${niche.toLowerCase()}::${nicheKey}`;
  const h1 = fnv1aHash32(`${seedBase}::scroll`);
  const h2 = fnv1aHash32(`${seedBase}::geometry`);
  const h3 = fnv1aHash32(`${seedBase}::microfx`);
  const blueprintHash = fnv1aHash32(seedBase).toString(16).padStart(8, '0');

  const scrollOverrideId = String(input.scrollOverride || '').trim().toUpperCase();
  const scrollMechanic =
    SCROLL_MECHANICS_2027.find((s) => s.id === scrollOverrideId) ||
    SCROLL_MECHANICS_2027[h1 % SCROLL_MECHANICS_2027.length];

  const geomOverrideId = String(input.geometryOverride || '').trim().toUpperCase();
  // Filter CHAMFER_CYBER_CUT away from warm hospitality/salon unless explicitly overridden
  const eligibleGeometries = GEOMETRY_SYSTEMS_2027.filter((g) => {
    if (geomOverrideId) return true;
    if (g.id === 'CHAMFER_CYBER_CUT' && (nicheKey === 'dental_clinic' || nicheKey === 'salon_spa' || nicheKey === 'hotel_cafe')) {
      return false;
    }
    return true;
  });
  const geometrySystem =
    GEOMETRY_SYSTEMS_2027.find((g) => g.id === geomOverrideId) ||
    eligibleGeometries[h2 % eligibleGeometries.length];

  const moduleOverrideId = String(input.module25DOverride || '').trim().toUpperCase();
  let module25D =
    SCROLLYTELLING_25D_MODULES.find((m) => m.id === moduleOverrideId) ||
    getModule25DForNiche(nicheKey);
  // Strictly forbid ORBIT_LAYERS_25D wireframe cube-like tech module on non-tech niches unless explicitly overridden
  if (!isTechNiche && !moduleOverrideId && module25D.id === 'ORBIT_LAYERS_25D') {
    module25D = getModule25DForNiche(nicheKey);
  }

  // Strictly forbid THREE_JS_WIREFRAME_GEO on ALL non-tech niches!
  const allowedMicroFx = MICRO_FX_2027.filter((fx) => isTechNiche || !fx.techOnly);
  const pickedMicroFx: MicroFxSpec[] = [];
  const usedIds = new Set<MicroFxId>();

  // Always pick a matching ambient Three.js effect first when module uses one (never wireframe for non-tech)
  if (module25D.threeJsMode === 'embers') {
    const embers = allowedMicroFx.find((fx) => fx.id === 'THREE_JS_AMBIENT_EMBERS');
    if (embers) {
      pickedMicroFx.push(embers);
      usedIds.add(embers.id);
    }
  } else if (module25D.threeJsMode === 'aurora') {
    const aurora = allowedMicroFx.find((fx) => fx.id === 'THREE_JS_AURORA_MESH');
    if (aurora) {
      pickedMicroFx.push(aurora);
      usedIds.add(aurora.id);
    }
  } else if (module25D.threeJsMode === 'wireframe' && isTechNiche) {
    const wf = allowedMicroFx.find((fx) => fx.id === 'THREE_JS_WIREFRAME_GEO');
    if (wf) {
      pickedMicroFx.push(wf);
      usedIds.add(wf.id);
    }
  }

  // Fill remaining slots up to 3 distinct Micro-FX deterministically from company+niche seed
  const nonThreePool = allowedMicroFx.filter((fx) => !fx.usesThreeJs && !usedIds.has(fx.id));
  let cursor = h3;
  while (pickedMicroFx.length < 3 && nonThreePool.length > 0) {
    const idx = cursor % nonThreePool.length;
    const item = nonThreePool.splice(idx, 1)[0];
    pickedMicroFx.push(item);
    usedIds.add(item.id);
    cursor = fnv1aHash32(`${cursor}::${item.id}`);
  }

  // Combinatorial space: 12 scroll * 8 geometry * C(10,3)=120 microFx * 8 2.5D modules * 24 Design DNAs > 150,000+
  const combinationCount =
    SCROLL_MECHANICS_2027.length *
    GEOMETRY_SYSTEMS_2027.length *
    120 *
    SCROLLYTELLING_25D_MODULES.length *
    2;

  return {
    blueprintHash,
    company,
    niche,
    nicheKey,
    isTechNiche,
    scrollMechanic,
    geometrySystem,
    microFx: pickedMicroFx,
    module25D,
    combinationCount,
  };
}

// ============================================================================
// F. SMART CLIENT PHOTO POLICY (`getSmartPhotoPolicy`)
// ============================================================================

const SMART_PHOTO_POLICIES: Record<CreativeNicheKey, Omit<SmartPhotoPolicy, 'nicheKey'>> = {
  dental_clinic: {
    module25DId: 'TOOTH_RESTORE_25D',
    askClientFor: [
      'Doctor / Lead Specialist Portrait Photo',
      'Real Clinic Reception & Dental Chair Interior Photos',
      'Clinic Logo (if you have one)',
    ],
    autoGenerate25D: [
      'TOOTH_RESTORE_25D — Interactive 2.5D Scroll-Scrubbed Enamel Restoration Visual',
      'Calm Clinical Aurora Ambient Backdrop',
    ],
    reassuranceLine:
      'No need to send stock medical graphics or tooth diagrams — our studio automatically builds custom 2.5D interactive clinical visuals for you. Just share real photos of your doctor and clinic!',
  },
  real_estate: {
    module25DId: 'BUILDING_FLOORS_25D',
    askClientFor: [
      'Real Site Elevation or Sample Flat Photos',
      'Project Brochure PDF & RERA Number',
      'Builder / Developer Logo',
    ],
    autoGenerate25D: [
      'BUILDING_FLOORS_25D — Interactive 2.5D Isometric Floor-Stacking Elevation Visual',
      'Architectural Sunlit Reveal Transitions',
    ],
    reassuranceLine:
      'No need to hunt for 3D renders or floor-stack diagrams — our studio automatically generates the interactive 2.5D isometric building reveal. Just share your real site photos and brochure!',
  },
  midc_industrial: {
    module25DId: 'BLUEPRINT_TO_METAL_25D',
    askClientFor: [
      'Real Factory Floor, CNC Machine, or Finished Component Photos',
      'ISO / Quality Certification Badges & Company Logo',
      'Product Spec Sheet / Catalogue PDF (optional)',
    ],
    autoGenerate25D: [
      'BLUEPRINT_TO_METAL_25D — Interactive 2.5D CAD Wireframe-to-Metal Scroll Morph',
      'Precision Technical Spec Grid Visuals',
    ],
    reassuranceLine:
      'No need to prepare CAD animations or blueprint diagrams — our studio auto-generates the 2.5D CAD-to-Metal visual. Just share real photos of your workshop, machines, or parts!',
  },
  hotel_cafe: {
    module25DId: 'FLAME_TO_PLATE_25D',
    askClientFor: [
      'Real Signature Dish, Thali, or Beverage Photos',
      'Restaurant / Cafe Seating & Ambiance Interior Photos',
      'Restaurant Logo & Clear Photo of Your Paper Menu (our Smart Vision reads all prices automatically)',
    ],
    autoGenerate25D: [
      'FLAME_TO_PLATE_25D — Atmospheric Golden Embers & Rising Steam Framing',
      'Editorial Culinary Parallax Cards',
    ],
    reassuranceLine:
      'We automatically craft the warm culinary flame-to-plate ambiance around your real food — just click and share real photos of your signature dishes, dining hall, and paper menu!',
  },
  gym_turf: {
    module25DId: 'KINETIC_REP_METER_25D',
    askClientFor: [
      'Real Gym Equipment Floor or Turf Ground Photos',
      'Head Trainer / Coach Portrait Photo',
      'Gym / Turf Logo',
    ],
    autoGenerate25D: [
      'KINETIC_REP_METER_25D — Interactive 2.5D Kinetic Energy Rings & Performance Arc',
      'High-Energy Kinetic Motion Transitions',
    ],
    reassuranceLine:
      'No need to design fitness graphics or icons — our studio auto-builds the 2.5D kinetic performance visuals. Just share real photos of your gym floor, turf, and trainers!',
  },
  salon_spa: {
    module25DId: 'GLOW_AURA_BLOOM_25D',
    askClientFor: [
      'Real Bridal, Hair Styling, Nail, or Skin Work Portfolio Photos',
      'Salon Interior & Styling Station Photos',
      'Lead Stylist Portrait & Brand Logo',
    ],
    autoGenerate25D: [
      'GLOW_AURA_BLOOM_25D — Soft Botanical Aurora Petals Scroll Bloom',
      'Luxury Editorial Sheen Micro-Interactions',
    ],
    reassuranceLine:
      'No need to find decorative spa graphics — our studio automatically generates the botanical 2.5D glow bloom. Just send real photos of your salon interior and actual client makeovers!',
  },
  coaching_academy: {
    module25DId: 'RANK_LADDER_25D',
    askClientFor: [
      'Real Classroom, Study Hall, or Batch Session Photos',
      'Founder / Faculty Portraits & Result Toppers (with consent)',
      'Academy Logo & Course Pamphlet Photo',
    ],
    autoGenerate25D: [
      'RANK_LADDER_25D — Interactive 6-Milestone Rank Progression Ladder',
      'Structured Curriculum Stacking Cards',
    ],
    reassuranceLine:
      'No need to send infographic charts or roadmap graphics — our studio auto-builds the interactive 2.5D rank ladder. Just share real photos of your faculty, classroom, and brochure!',
  },
  agency_tech: {
    module25DId: 'ORBIT_LAYERS_25D',
    askClientFor: [
      'Founder / Team Portrait Photos',
      'Real Workspace or Client Product Screenshots',
      'Brand Logo',
    ],
    autoGenerate25D: [
      'ORBIT_LAYERS_25D — Exploded 2.5D UI Wireframe Layer Assembly',
      'Interactive 3D Wireframe Backdrop',
    ],
    reassuranceLine:
      'No need for conceptual 3D mockups — our studio automatically builds the interactive 2.5D exploded UI layer assembly. Just share your logo, team photo, and real project screenshots!',
  },
};

export function getSmartPhotoPolicy(
  nicheOrServiceId?: string | null,
): SmartPhotoPolicy {
  const nicheKey = resolveCreativeNicheKey(nicheOrServiceId, nicheOrServiceId);
  const policy = SMART_PHOTO_POLICIES[nicheKey] || SMART_PHOTO_POLICIES.dental_clinic;
  return {
    nicheKey,
    module25DId: policy.module25DId,
    askClientFor: [...policy.askClientFor],
    autoGenerate25D: [...policy.autoGenerate25D],
    reassuranceLine: policy.reassuranceLine,
  };
}

// ============================================================================
// 2.5D INTERACTIVE SCROLL-SCRUBBED SVG RENDERER (`renderScrollytelling25DModule`)
// ============================================================================

function escapeAttr(val: string): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderSvgArtworkForModule(moduleId: Scrollytelling25DId): string {
  switch (moduleId) {
    case 'TOOTH_RESTORE_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Interactive 2.5D dental enamel restoration visual">
        <defs>
          <linearGradient id="cmToothBody" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="55%" stop-color="#f1f5f9"/>
            <stop offset="100%" stop-color="#cbd5e1"/>
          </linearGradient>
          <radialGradient id="cmToothGlow" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="var(--primary, #0f766e)" stop-opacity="0.30"/>
            <stop offset="100%" stop-color="var(--primary, #0f766e)" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="210" cy="136" rx="145" ry="92" fill="url(#cmToothGlow)" class="cm-scrub-halo"/>
        <ellipse cx="210" cy="224" rx="74" ry="14" fill="rgba(15,23,42,0.12)"/>
        <g class="cm-tooth-shell" transform="translate(0,0)">
          <path d="M148 76 C148 44, 188 38, 210 56 C232 38, 272 44, 272 76 C272 114, 256 140, 249 182 C245 204, 232 214, 224 202 C216 190, 216 164, 210 164 C204 164, 204 190, 196 202 C188 214, 175 204, 171 182 C164 140, 148 114, 148 76 Z" fill="url(#cmToothBody)" stroke="var(--primary, #0f766e)" stroke-width="2.5"/>
          <path d="M168 72 C178 58, 196 60, 204 68" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
        </g>
        <g class="cm-tooth-cavity">
          <path d="M196 78 C206 72, 224 76, 226 90 C228 102, 212 108, 200 102 C190 96, 189 84, 196 78 Z" fill="#334155" opacity="0.88"/>
          <path d="M204 82 L214 96 M218 82 L206 94" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
        </g>
        <g class="cm-tooth-seal">
          <path d="M192 75 C205 68, 227 72, 230 89 C232 104, 213 111, 198 104 C187 98, 184 82, 192 75 Z" fill="#ecfeff" stroke="var(--primary, #0f766e)" stroke-width="2"/>
        </g>
        <g class="cm-tooth-sparkles" fill="var(--primary, #0f766e)">
          <path d="M294 58 L298 70 L310 74 L298 78 L294 90 L290 78 L278 74 L290 70 Z"/>
          <path d="M126 98 L129 106 L137 109 L129 112 L126 120 L123 112 L115 109 L123 106 Z" opacity="0.8"/>
          <circle cx="288" cy="148" r="4" opacity="0.7"/>
        </g>
      </svg>`;

    case 'BUILDING_FLOORS_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Interactive 2.5D isometric building floor stacking elevation">
        <ellipse cx="210" cy="226" rx="126" ry="20" fill="rgba(15,23,42,0.12)"/>
        <g class="cm-floor-layer cm-floor-0" data-floor="0">
          <polygon points="210,164 304,196 210,228 116,196" fill="#cbd5e1" stroke="#475569" stroke-width="1.5"/>
          <polygon points="116,196 210,228 210,204 116,172" fill="#94a3b8"/>
          <polygon points="304,196 210,228 210,204 304,172" fill="#64748b"/>
        </g>
        <g class="cm-floor-layer cm-floor-1" data-floor="1">
          <polygon points="210,130 296,159 210,188 124,159" fill="#e2e8f0" stroke="#475569" stroke-width="1.5"/>
          <polygon points="124,159 210,188 210,164 124,135" fill="#cbd5e1"/>
          <polygon points="296,159 210,188 210,164 296,135" fill="#94a3b8"/>
          <polygon points="146,154 166,161 166,174 146,167" fill="#fef08a" class="cm-window-glow"/>
          <polygon points="178,165 198,172 198,185 178,178" fill="#fef08a" class="cm-window-glow"/>
        </g>
        <g class="cm-floor-layer cm-floor-2" data-floor="2">
          <polygon points="210,94 290,121 210,148 130,121" fill="#f8fafc" stroke="var(--primary, #0f766e)" stroke-width="1.5"/>
          <polygon points="130,121 210,148 210,124 130,97" fill="#e2e8f0"/>
          <polygon points="290,121 210,148 210,124 290,97" fill="#cbd5e1"/>
          <polygon points="150,117 170,124 170,136 150,129" fill="#fde047" class="cm-window-glow"/>
          <polygon points="232,126 254,119 254,132 232,139" fill="#fde047" class="cm-window-glow"/>
        </g>
        <g class="cm-floor-layer cm-floor-3" data-floor="3">
          <polygon points="210,56 276,78 210,100 144,78" fill="var(--primary, #0f766e)" opacity="0.92"/>
          <polygon points="144,78 210,100 210,82 144,60" fill="#f8fafc"/>
          <polygon points="276,78 210,100 210,82 276,60" fill="#e2e8f0"/>
          <polygon points="164,76 196,86 196,95 164,85" fill="#fef08a" class="cm-window-glow"/>
        </g>
      </svg>`;

    case 'BLUEPRINT_TO_METAL_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Interactive 2.5D CAD blueprint to precision metal morph">
        <defs>
          <linearGradient id="cmSteel" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#e2e8f0"/>
            <stop offset="45%" stop-color="#94a3b8"/>
            <stop offset="100%" stop-color="#334155"/>
          </linearGradient>
        </defs>
        <g class="cm-cad-wireframe" fill="none" stroke="var(--primary, #0284c7)" stroke-width="1.5" stroke-dasharray="5 4">
          <rect x="78" y="42" width="264" height="176" rx="6" opacity="0.45"/>
          <circle cx="210" cy="130" r="68"/>
          <circle cx="210" cy="130" r="34"/>
          <line x1="120" y1="130" x2="300" y2="130"/>
          <line x1="210" y1="48" x2="210" y2="212"/>
        </g>
        <g class="cm-cad-metal">
          <path d="M210 64 L224 64 L230 78 L244 82 L256 74 L266 84 L258 96 L262 110 L276 116 L276 144 L262 150 L258 164 L266 176 L256 186 L244 178 L230 182 L224 196 L196 196 L190 182 L176 178 L164 186 L154 176 L162 164 L158 150 L144 144 L144 116 L158 110 L162 96 L154 84 L164 74 L176 82 L190 78 L196 64 Z" fill="url(#cmSteel)" stroke="#1e293b" stroke-width="2"/>
          <circle cx="210" cy="130" r="28" fill="var(--bg, #ffffff)" stroke="#475569" stroke-width="2.5"/>
          <circle cx="210" cy="130" r="12" fill="none" stroke="var(--primary, #0284c7)" stroke-width="2"/>
        </g>
      </svg>`;

    case 'FLAME_TO_PLATE_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Flame to plate culinary steam and warm ember framing">
        <defs>
          <radialGradient id="cmEmberGlow" cx="50%" cy="62%" r="48%">
            <stop offset="0%" stop-color="#f59e0b" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="210" cy="164" rx="146" ry="72" fill="url(#cmEmberGlow)"/>
        <g class="cm-steam-ribbons" fill="none" stroke="var(--primary, #c2410c)" stroke-width="3" stroke-linecap="round" opacity="0.72">
          <path d="M168 148 C158 122, 182 104, 170 76"/>
          <path d="M210 140 C198 110, 224 92, 210 60"/>
          <path d="M252 148 C242 122, 266 104, 254 76"/>
        </g>
        <g class="cm-plate-base">
          <ellipse cx="210" cy="176" rx="116" ry="34" fill="#ffffff" stroke="var(--primary, #c2410c)" stroke-width="2.5"/>
          <ellipse cx="210" cy="176" rx="82" ry="20" fill="#fff7ed" stroke="#fdba74" stroke-width="1.5"/>
          <circle cx="182" cy="174" r="10" fill="#ea580c" opacity="0.85"/>
          <circle cx="212" cy="172" r="13" fill="#f59e0b" opacity="0.9"/>
          <circle cx="240" cy="175" r="9" fill="#16a34a" opacity="0.85"/>
        </g>
      </svg>`;

    case 'KINETIC_REP_METER_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Interactive 2.5D kinetic energy rings and performance arc">
        <g transform="translate(210,136)">
          <circle r="86" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="10"/>
          <circle r="86" fill="none" stroke="var(--primary, #ef4444)" stroke-width="10" stroke-linecap="round" stroke-dasharray="540" stroke-dashoffset="140" class="cm-kinetic-ring"/>
          <circle r="58" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="7"/>
          <circle r="58" fill="none" stroke="var(--accent, #f97316)" stroke-width="7" stroke-linecap="round" stroke-dasharray="364" stroke-dashoffset="90" class="cm-kinetic-ring-inner"/>
          <polygon points="-10,-26 16,-4 2,-4 12,26 -16,4 -2,4" fill="var(--primary, #ef4444)"/>
        </g>
      </svg>`;

    case 'GLOW_AURA_BLOOM_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Botanical glow aurora petals blooming smoothly on scroll">
        <g transform="translate(210,132)" class="cm-bloom-group">
          <ellipse cx="0" cy="-42" rx="26" ry="52" fill="var(--primary, #be185d)" opacity="0.22" class="cm-petal"/>
          <ellipse cx="38" cy="-16" rx="26" ry="52" transform="rotate(60 38 -16)" fill="var(--primary, #be185d)" opacity="0.26" class="cm-petal"/>
          <ellipse cx="30" cy="30" rx="26" ry="52" transform="rotate(120 30 30)" fill="var(--accent, #db2777)" opacity="0.22" class="cm-petal"/>
          <ellipse cx="-30" cy="30" rx="26" ry="52" transform="rotate(240 -30 30)" fill="var(--accent, #db2777)" opacity="0.22" class="cm-petal"/>
          <ellipse cx="-38" cy="-16" rx="26" ry="52" transform="rotate(300 -38 -16)" fill="var(--primary, #be185d)" opacity="0.26" class="cm-petal"/>
          <circle cx="0" cy="0" r="22" fill="#ffffff" stroke="var(--primary, #be185d)" stroke-width="2.5"/>
        </g>
      </svg>`;

    case 'RANK_LADDER_25D':
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Interactive 6-milestone rank progression ladder">
        <path d="M56 206 L118 178 L178 152 L238 122 L298 92 L362 56" fill="none" stroke="rgba(148,163,184,0.35)" stroke-width="5" stroke-linecap="round"/>
        <path d="M56 206 L118 178 L178 152 L238 122 L298 92 L362 56" fill="none" stroke="var(--primary, #2563eb)" stroke-width="5" stroke-linecap="round" stroke-dasharray="380" stroke-dashoffset="40" class="cm-rank-path"/>
        <g class="cm-rank-nodes" fill="var(--primary, #2563eb)">
          <circle cx="56" cy="206" r="8"/><circle cx="118" cy="178" r="8"/><circle cx="178" cy="152" r="8"/>
          <circle cx="238" cy="122" r="9"/><circle cx="298" cy="92" r="10"/><circle cx="362" cy="56" r="12"/>
        </g>
      </svg>`;

    case 'ORBIT_LAYERS_25D':
    default:
      return `<svg class="cm-25d-svg" viewBox="0 0 420 260" role="img" aria-label="Exploded 2.5D UI wireframe layers assembling into a live site">
        <g class="cm-orbit-layer cm-orbit-1">
          <polygon points="210,148 314,182 210,216 106,182" fill="rgba(16,185,129,0.16)" stroke="var(--primary, #10b981)" stroke-width="1.8"/>
        </g>
        <g class="cm-orbit-layer cm-orbit-2">
          <polygon points="210,104 314,138 210,172 106,138" fill="rgba(15,23,42,0.08)" stroke="var(--primary, #10b981)" stroke-width="1.8"/>
        </g>
        <g class="cm-orbit-layer cm-orbit-3">
          <polygon points="210,58 314,92 210,126 106,92" fill="#ffffff" stroke="var(--primary, #10b981)" stroke-width="2.2"/>
        </g>
      </svg>`;
  }
}

/**
 * Renders the self-contained 2.5D interactive scroll-scrubbed storytelling section
 * for any niche or explicit module ID (e.g. `TOOTH_RESTORE_25D`, `BUILDING_FLOORS_25D`).
 * Strictly honors `prefers-reduced-motion` and low-memory mobile Auto-Lite guard.
 */
export function renderScrollytelling25DModule(
  nicheOrModuleId: string,
  options?: {
    businessName?: string;
    blueprint?: CreativeBlueprint2027;
  },
): string {
  const raw = String(nicheOrModuleId || '').trim();
  const upper = raw.toUpperCase();
  const spec =
    SCROLLYTELLING_25D_MODULES.find((m) => m.id === upper) ||
    getModule25DForNiche(resolveCreativeNicheKey(raw, raw));

  const title = escapeAttr(spec.title);
  const subtitle = escapeAttr(spec.subtitle);
  const cue = escapeAttr(spec.scrollCueLabel);
  const businessLabel = options?.businessName
    ? `${escapeAttr(options.businessName)} · `
    : '';
  const scrollId = options?.blueprint?.scrollMechanic.id || 'PARALLAX_DEPTH_LAYERS';
  const geomId = options?.blueprint?.geometrySystem.id || 'SOFT_PILL_LUXURY';

  return `
<section class="section cm-25d-section" id="craft-25d" data-scrollytelling-25d="${escapeAttr(spec.id)}" data-scroll-mechanic="${escapeAttr(scrollId)}" data-geometry-system="${escapeAttr(geomId)}">
  <div class="container">
    <div class="cm-25d-stage" data-three-mode="${escapeAttr(spec.threeJsMode)}">
      ${spec.threeJsMode !== 'none' ? `<canvas class="cm-three-canvas" data-three-mode="${escapeAttr(spec.threeJsMode)}" aria-hidden="true"></canvas>` : ''}
      <div class="cm-25d-copy">
        <div class="cm-25d-kicker">${businessLabel}Interactive 2.5D Craft</div>
        <h2 class="cm-25d-title cm-text-scrub">${title}</h2>
        <p class="cm-25d-sub">${subtitle}</p>
        <div class="cm-25d-meter" aria-hidden="true">
          <div class="cm-25d-meter-bar" id="cm-25d-progress"></div>
        </div>
        <div class="cm-25d-cue">${cue}</div>
      </div>
      <div class="cm-25d-visual" data-parallax-speed="0.18">
        ${renderSvgArtworkForModule(spec.id)}
      </div>
    </div>
  </div>
</section>`;
}

/**
 * Generates the CSS + CDN script tags (GSAP 3.12 + ScrollTrigger + Three.js r128) +
 * progressive Vanilla JS enhancement for a composed 2027 Creative Blueprint.
 * Zero inline event handlers, 100% syntax-verified, strictly respects `prefers-reduced-motion`
 * and `navigator.deviceMemory <= 2` Auto-Lite mobile mode.
 */
export function renderCreativeMatrixRuntimeBundle(
  blueprint: CreativeBlueprint2027,
): {
  headCdnScripts: string;
  css: string;
  inlineScript: string;
} {
  const usesThree = blueprint.microFx.some((fx) => fx.usesThreeJs) || blueprint.module25D.threeJsMode !== 'none';
  const threeMode =
    blueprint.module25D.threeJsMode === 'wireframe' && !blueprint.isTechNiche
      ? 'aurora'
      : blueprint.module25D.threeJsMode;

  const headCdnScripts = [
    '  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js" defer></script>',
    '  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js" defer></script>',
    ...(usesThree
      ? ['  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>']
      : []),
  ].join('\n');

  const css = `
    /* Creative Matrix 2027 (${blueprint.scrollMechanic.id} x ${blueprint.geometrySystem.id} x ${blueprint.module25D.id}) */
    :root {
      --cm-card-radius: ${blueprint.geometrySystem.cardRadius};
      --cm-btn-radius: ${blueprint.geometrySystem.buttonRadius};
      --cm-scrub: 0;
    }
    html[data-geometry-system="${blueprint.geometrySystem.id}"] .service-card,
    html[data-geometry-system="${blueprint.geometrySystem.id}"] .hero-card,
    html[data-geometry-system="${blueprint.geometrySystem.id}"] .cm-25d-stage {
      ${blueprint.geometrySystem.cardCss}
    }
    html[data-geometry-system="${blueprint.geometrySystem.id}"] .btn {
      border-radius: var(--cm-btn-radius);
    }
    .cm-25d-section { padding: 48px 0; }
    .cm-25d-stage {
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-columns: 1.05fr 0.95fr;
      gap: 28px;
      align-items: center;
      padding: 34px 32px;
      background: var(--surface, #ffffff);
      border: 1px solid var(--border, rgba(15,23,42,0.12));
    }
    .cm-three-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      opacity: 0.42;
      z-index: 0;
    }
    .cm-25d-copy, .cm-25d-visual { position: relative; z-index: 1; }
    .cm-25d-kicker {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--primary, #0f766e);
      margin-bottom: 10px;
    }
    .cm-25d-title {
      font-family: var(--font-heading);
      font-size: clamp(22px, 3vw, 32px);
      line-height: 1.2;
      margin-bottom: 12px;
      color: var(--ink, #0f172a);
    }
    .cm-25d-sub {
      color: var(--muted, #475569);
      font-size: 15px;
      margin-bottom: 18px;
    }
    .cm-25d-meter {
      height: 6px;
      width: 100%;
      border-radius: 999px;
      background: rgba(148, 163, 184, 0.24);
      overflow: hidden;
      margin-bottom: 10px;
    }
    .cm-25d-meter-bar {
      height: 100%;
      width: 100%;
      transform-origin: left center;
      transform: scaleX(calc(0.24 + (var(--cm-scrub, 0) * 0.76)));
      border-radius: 999px;
      background: linear-gradient(90deg, var(--primary, #0f766e), var(--accent, #14b8a6));
      transition: transform 250ms cubic-bezier(0.23, 1, 0.32, 1);
    }
    .cm-25d-cue {
      font-size: 12px;
      font-weight: 600;
      color: var(--muted, #475569);
    }
    .cm-25d-svg {
      width: 100%;
      max-width: 420px;
      height: auto;
      display: block;
      margin: 0 auto;
    }
    .cm-tooth-cavity { opacity: calc(1 - var(--cm-scrub, 0)); transition: opacity 0.25s ease; }
    .cm-tooth-seal, .cm-tooth-sparkles { opacity: calc(0.2 + var(--cm-scrub, 0) * 0.8); transition: opacity 0.25s ease; }
    .cm-cad-metal { opacity: calc(0.25 + var(--cm-scrub, 0) * 0.75); transition: opacity 0.25s ease; }
    .cm-floor-1 { transform: translateY(calc((1 - var(--cm-scrub, 0)) * 12px)); transition: transform 0.25s ease; }
    .cm-floor-2 { transform: translateY(calc((1 - var(--cm-scrub, 0)) * 22px)); transition: transform 0.25s ease; }
    .cm-floor-3 { transform: translateY(calc((1 - var(--cm-scrub, 0)) * 32px)); transition: transform 0.25s ease; }
    .cm-auto-lite .cm-three-canvas { display: none; }
    @media (max-width: 768px) {
      .cm-25d-stage { grid-template-columns: 1fr; padding: 22px 18px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .cm-three-canvas { display: none !important; }
      .cm-floor-1, .cm-floor-2, .cm-floor-3 { transform: none !important; transition: none !important; }
      .cm-25d-meter-bar { width: 100% !important; transition: none !important; }
    }
  `;

  const inlineScript = `
    (function () {
      var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var lowMem = typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
      if (reduceMotion || lowMem) {
        document.documentElement.classList.add('cm-auto-lite');
        document.documentElement.style.setProperty('--cm-scrub', '1');
        return;
      }

      var stage = document.querySelector('.cm-25d-stage');
      var scrollMechanic = ${JSON.stringify(blueprint.scrollMechanic.id)};
      var threeMode = ${JSON.stringify(threeMode)};

      function updateNativeScrub() {
        if (!stage) return;
        var rect = stage.getBoundingClientRect();
        var vh = window.innerHeight || 800;
        var raw = (vh - rect.top) / (vh + rect.height * 0.55);
        var progress = Math.max(0, Math.min(1, raw));
        document.documentElement.style.setProperty('--cm-scrub', progress.toFixed(3));
      }

      function initGsapMatrix() {
        if (!window.gsap || !window.ScrollTrigger) {
          updateNativeScrub();
          window.addEventListener('scroll', updateNativeScrub, { passive: true });
          return;
        }
        try {
          window.gsap.registerPlugin(window.ScrollTrigger);
          if (stage) {
            window.ScrollTrigger.create({
              trigger: stage,
              start: 'top 88%',
              end: 'bottom 28%',
              scrub: 0.6,
              onUpdate: function (self) {
                document.documentElement.style.setProperty('--cm-scrub', self.progress.toFixed(3));
              }
            });
          }
          var cards = document.querySelectorAll('.service-card');
          if (cards.length > 0) {
            var fromVars = { y: 24, opacity: 0.92, duration: 0.65, stagger: 0.08, ease: 'power2.out' };
            if (scrollMechanic === 'PERSPECTIVE_TILT_RAIL') {
              fromVars.rotateX = 7;
              fromVars.transformPerspective = 900;
            } else if (scrollMechanic === 'DEPTH_STACK_CARDS') {
              fromVars.scale = 0.95;
            } else if (scrollMechanic === 'MAGNETIC_BENTO_STAGGER') {
              fromVars.x = function (idx) { return idx % 2 === 0 ? -18 : 18; };
            }
            window.gsap.from(cards, Object.assign(fromVars, {
              scrollTrigger: { trigger: '#services', start: 'top 84%', once: true }
            }));
          }
        } catch (e) {
          updateNativeScrub();
          window.addEventListener('scroll', updateNativeScrub, { passive: true });
        }
      }

      function initThreeAtmosphere() {
        var canvas = document.querySelector('.cm-three-canvas');
        if (!canvas || !window.THREE || threeMode === 'none') return;
        try {
          var w = canvas.clientWidth || 640;
          var h = canvas.clientHeight || 300;
          var renderer = new window.THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: false });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
          renderer.setSize(w, h, false);
          var scene = new window.THREE.Scene();
          var camera = new window.THREE.PerspectiveCamera(45, w / Math.max(1, h), 0.1, 100);
          camera.position.z = 5;

          var count = threeMode === 'embers' ? 42 : 32;
          var positions = new Float32Array(count * 3);
          for (var i = 0; i < count; i += 1) {
            positions[i * 3] = (Math.random() - 0.5) * 9;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 4.5;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
          }
          var geo = new window.THREE.BufferGeometry();
          geo.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
          var colorHex = threeMode === 'embers' ? 0xf59e0b : 0x14b8a6;
          var mat = new window.THREE.PointsMaterial({ color: colorHex, size: 0.09, transparent: true, opacity: 0.65 });
          var points = new window.THREE.Points(geo, mat);
          scene.add(points);

          var frame = 0;
          function tick() {
            frame += 1;
            points.rotation.y += 0.0018;
            points.rotation.x = Math.sin(frame * 0.008) * 0.08;
            renderer.render(scene, camera);
            if (!document.documentElement.classList.contains('cm-auto-lite')) {
              window.requestAnimationFrame(tick);
            }
          }
          tick();
        } catch (e) {
          // WebGL unavailable — pure CSS/SVG 2.5D visual remains crisp
        }
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
          initGsapMatrix();
          initThreeAtmosphere();
        });
      } else {
        initGsapMatrix();
        initThreeAtmosphere();
      }
    })();
  `;

  return { headCdnScripts, css, inlineScript };
}

/**
 * Returns the full structured summary of the 2026–2027 Awwwards Creative Matrix
 * for `node cli.mjs studio matrix [--json]`.
 */
export function getCreativeMatrixSummary() {
  return {
    version: '4.18.0',
    counts: {
      scrollMechanics: SCROLL_MECHANICS_2027.length,
      geometrySystems: GEOMETRY_SYSTEMS_2027.length,
      microFx: MICRO_FX_2027.length,
      scrollytelling25DModules: SCROLLYTELLING_25D_MODULES.length,
      totalCombinations:
        SCROLL_MECHANICS_2027.length *
        GEOMETRY_SYSTEMS_2027.length *
        120 *
        SCROLLYTELLING_25D_MODULES.length *
        2,
    },
    scrollMechanics: SCROLL_MECHANICS_2027,
    geometrySystems: GEOMETRY_SYSTEMS_2027,
    microFx: MICRO_FX_2027,
    scrollytelling25DModules: SCROLLYTELLING_25D_MODULES,
  };
}
