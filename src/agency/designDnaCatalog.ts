/**
 * CorpOS v4.14.0 — Framer-Grade 3D Design DNA Catalog (`src/agency/designDnaCatalog.ts`)
 *
 * Pure ESM TypeScript, ZERO external npm dependencies, Node.js 24 LTS & browser-safe.
 * Ships 24 curated Design DNA styles across 8 local SMB & agency service archetypes
 * (3 distinct styles per archetype), plus a zero-dependency pure CSS 3D + Vanilla JS
 * motion snippet generator with `prefers-reduced-motion` and low-memory Auto-Lite guards.
 */

export type DesignDnaArchetype =
  | 'agency_studio'
  | 'hotel_qr_menu'
  | 'clinic_qr_token'
  | 'salon_gym_qr_booking'
  | 'coaching_qr_admission'
  | 'midc_qr_catalog'
  | 'realestate_qr_showcase'
  | 'multipage_business';

export type DesignDnaThemeMode = 'light' | 'dark' | 'hybrid';

export type DesignDnaMotion3D =
  | 'glass_cube'
  | 'ambient_aurora'
  | 'editorial_parallax'
  | 'kinetic_tilt'
  | 'stacking_cards'
  | 'blueprint_grid'
  | 'architectural_reveal'
  | 'floating_orbs'
  | 'tilt_cards'
  | 'kinetic_spin';

export interface DesignDnaPalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  accent: string;
  accentGlow: string;
}

export interface DesignDnaStyle {
  id: string;
  archetype: DesignDnaArchetype;
  inspirationName: string;
  themeMode: DesignDnaThemeMode;
  displayFont: string;
  bodyFont: string;
  palette: DesignDnaPalette;
  motion3D: DesignDnaMotion3D;
  autoLiteMobileFallback: true;
  tagline: string;
}

export const DESIGN_DNA_ARCHETYPES: readonly DesignDnaArchetype[] = Object.freeze([
  'agency_studio',
  'hotel_qr_menu',
  'clinic_qr_token',
  'salon_gym_qr_booking',
  'coaching_qr_admission',
  'midc_qr_catalog',
  'realestate_qr_showcase',
  'multipage_business',
]);

export const DESIGN_DNA_CATALOG: readonly DesignDnaStyle[] = Object.freeze([
  // 1. Agency Studio (3)
  {
    id: 'JANEB_CLEAN_3D',
    archetype: 'agency_studio',
    inspirationName: 'Janeb',
    themeMode: 'light',
    displayFont: 'Urbanist',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FFFFFF',
      surface: '#F8FAFC',
      ink: '#0B0D10',
      muted: '#4B5563',
      accent: '#10B981',
      accentGlow: 'rgba(16, 185, 129, 0.22)',
    },
    motion3D: 'glass_cube',
    autoLiteMobileFallback: true,
    tagline: 'Pure white editorial canvas with mint-green radial glow and tactile 3D glass prism.',
  },
  {
    id: 'GOBO_DARK_WEBGL',
    archetype: 'agency_studio',
    inspirationName: 'Gobo',
    themeMode: 'dark',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#090B0E',
      surface: '#11151B',
      ink: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#22C55E',
      accentGlow: 'rgba(34, 197, 94, 0.28)',
    },
    motion3D: 'floating_orbs',
    autoLiteMobileFallback: true,
    tagline: 'Obsidian studio stage with numbered showcase index and ambient orbital spheres.',
  },
  {
    id: 'CUBO_ORBITAL_3D',
    archetype: 'agency_studio',
    inspirationName: 'Cubo',
    themeMode: 'hybrid',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F8FAFC',
      surface: '#0F172A',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0EA5E9',
      accentGlow: 'rgba(14, 165, 233, 0.26)',
    },
    motion3D: 'kinetic_spin',
    autoLiteMobileFallback: true,
    tagline: 'High-contrast light-and-obsidian split layout with kinetic orbital 3D rings.',
  },

  // 2. Hotel / Restaurant QR Menu (3)
  {
    id: 'MENUMAISON_STICKY',
    archetype: 'hotel_qr_menu',
    inspirationName: 'MenuMaison',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FFFBF5',
      surface: '#FFFFFF',
      ink: '#1C1917',
      muted: '#57534E',
      accent: '#C2410C',
      accentGlow: 'rgba(194, 65, 12, 0.20)',
    },
    motion3D: 'editorial_parallax',
    autoLiteMobileFallback: true,
    tagline: 'Warm culinary paper texture with editorial parallax dish lift and fast INR ordering.',
  },
  {
    id: 'LATTE_WARM_EDITORIAL',
    archetype: 'hotel_qr_menu',
    inspirationName: 'Latte',
    themeMode: 'light',
    displayFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FAF6F0',
      surface: '#FFFFFF',
      ink: '#261C15',
      muted: '#6B5B4D',
      accent: '#9A3412',
      accentGlow: 'rgba(154, 52, 18, 0.22)',
    },
    motion3D: 'editorial_parallax',
    autoLiteMobileFallback: true,
    tagline: 'Artisanal cafe editorial layout with espresso ink and warm parallax menu cards.',
  },
  {
    id: 'OBSIIDIAN_DARK_DINE',
    archetype: 'hotel_qr_menu',
    inspirationName: 'Obsiidian',
    themeMode: 'dark',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#0E0D0C',
      surface: '#1A1715',
      ink: '#FAF7F2',
      muted: '#A8A29E',
      accent: '#D97706',
      accentGlow: 'rgba(217, 119, 6, 0.28)',
    },
    motion3D: 'editorial_parallax',
    autoLiteMobileFallback: true,
    tagline: 'Candlelit fine-dining dark canvas with amber glow accents and editorial hover lift.',
  },

  // 3. Clinic / Lab QR Token Pass (3)
  {
    id: 'ALTHEA_CLINICAL_3D',
    archetype: 'clinic_qr_token',
    inspirationName: 'Althea',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F7FBFA',
      surface: '#FFFFFF',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0F766E',
      accentGlow: 'rgba(15, 118, 110, 0.20)',
    },
    motion3D: 'ambient_aurora',
    autoLiteMobileFallback: true,
    tagline: 'Calm surgical-teal clinical clarity with soft ambient aurora light orbs and instant token pass.',
  },
  {
    id: 'DENTALO_CONVERSION',
    archetype: 'clinic_qr_token',
    inspirationName: 'Dentalo',
    themeMode: 'light',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F4F9FF',
      surface: '#FFFFFF',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0284C7',
      accentGlow: 'rgba(2, 132, 199, 0.20)',
    },
    motion3D: 'ambient_aurora',
    autoLiteMobileFallback: true,
    tagline: 'Crisp dental booking deck with sky-blue aurora glow and gentle glassmorphism treatment cards.',
  },
  {
    id: 'DENTISTRY_TRUST_FEE',
    archetype: 'clinic_qr_token',
    inspirationName: 'Dentistry',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FAFCFB',
      surface: '#FFFFFF',
      ink: '#111827',
      muted: '#4B5563',
      accent: '#047857',
      accentGlow: 'rgba(4, 120, 87, 0.18)',
    },
    motion3D: 'ambient_aurora',
    autoLiteMobileFallback: true,
    tagline: 'Transparent OPD fee-first architecture with calm emerald aurora ambiance and trust cues.',
  },

  // 4. Salon / Spa / Gym / Turf QR Booking (3)
  {
    id: 'FIT_3D_KINETIC',
    archetype: 'salon_gym_qr_booking',
    inspirationName: 'Fit3D',
    themeMode: 'dark',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#0B0F17',
      surface: '#141B29',
      ink: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#10B981',
      accentGlow: 'rgba(16, 185, 129, 0.30)',
    },
    motion3D: 'kinetic_tilt',
    autoLiteMobileFallback: true,
    tagline: 'High-energy athletic studio dark mode with kinetic typography reveal and 3D tilt slot cards.',
  },
  {
    id: 'FITNEX_DARK_BOLD',
    archetype: 'salon_gym_qr_booking',
    inspirationName: 'Fitnex',
    themeMode: 'dark',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#101014',
      surface: '#1B1B22',
      ink: '#FAFAFA',
      muted: '#A1A1AA',
      accent: '#F97316',
      accentGlow: 'rgba(249, 115, 22, 0.30)',
    },
    motion3D: 'kinetic_tilt',
    autoLiteMobileFallback: true,
    tagline: 'Bold strength-and-turf carbon aesthetic with electric orange kinetic tilt cards.',
  },
  {
    id: 'BEAUTY_SPA_LUXURY',
    archetype: 'salon_gym_qr_booking',
    inspirationName: 'BeautySpa',
    themeMode: 'light',
    displayFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FDF9F7',
      surface: '#FFFFFF',
      ink: '#291D1A',
      muted: '#6E5A55',
      accent: '#9D174D',
      accentGlow: 'rgba(157, 23, 77, 0.18)',
    },
    motion3D: 'kinetic_tilt',
    autoLiteMobileFallback: true,
    tagline: 'Soft rose-quartz luxury salon aesthetic with smooth kinetic tilt bridal rate cards.',
  },

  // 5. Coaching Class QR Admission (3)
  {
    id: 'COURSETAKE_CURRICULUM',
    archetype: 'coaching_qr_admission',
    inspirationName: 'CourseTake',
    themeMode: 'light',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F7F8FC',
      surface: '#FFFFFF',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#4338CA',
      accentGlow: 'rgba(67, 56, 202, 0.22)',
    },
    motion3D: 'stacking_cards',
    autoLiteMobileFallback: true,
    tagline: 'Structured syllabus-first academy grid with indigo depth and stacked batch modules.',
  },
  {
    id: 'TUTORFOLK_RESULTS',
    archetype: 'coaching_qr_admission',
    inspirationName: 'Tutorfolk',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FFFDF7',
      surface: '#FFFFFF',
      ink: '#1E293B',
      muted: '#475569',
      accent: '#1D4ED8',
      accentGlow: 'rgba(29, 78, 216, 0.20)',
    },
    motion3D: 'stacking_cards',
    autoLiteMobileFallback: true,
    tagline: 'Results-driven institute showcase with royal blue distinction and stacking curriculum cards.',
  },
  {
    id: 'PLATO_ACADEMY_CLEAN',
    archetype: 'coaching_qr_admission',
    inspirationName: 'Plato',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0F766E',
      accentGlow: 'rgba(15, 118, 110, 0.20)',
    },
    motion3D: 'stacking_cards',
    autoLiteMobileFallback: true,
    tagline: 'Classic academic editorial layout with smooth stacking syllabus cards and demo pass CTA.',
  },

  // 6. MIDC / Wholesale QR Digital Catalog (3)
  {
    id: 'DATUM_BLUEPRINT_GRID',
    archetype: 'midc_qr_catalog',
    inspirationName: 'Datum',
    themeMode: 'hybrid',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F4F6F8',
      surface: '#FFFFFF',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0369A1',
      accentGlow: 'rgba(3, 105, 161, 0.24)',
    },
    motion3D: 'blueprint_grid',
    autoLiteMobileFallback: true,
    tagline: 'Precision CAD blueprint grid with technical SKU geometry and bulk RFQ cart.',
  },
  {
    id: 'INDUSTRIAL_HEAVY',
    archetype: 'midc_qr_catalog',
    inspirationName: 'IndustrialHeavy',
    themeMode: 'dark',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#0E1116',
      surface: '#171C24',
      ink: '#F1F5F9',
      muted: '#94A3B8',
      accent: '#EAB308',
      accentGlow: 'rgba(234, 179, 8, 0.28)',
    },
    motion3D: 'blueprint_grid',
    autoLiteMobileFallback: true,
    tagline: 'Heavy-engineering slate & safety-amber blueprint showcase for MIDC manufacturers.',
  },
  {
    id: 'MOULD_PRECISION_SPEC',
    archetype: 'midc_qr_catalog',
    inspirationName: 'MouldSpec',
    themeMode: 'light',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      ink: '#111827',
      muted: '#4B5563',
      accent: '#2563EB',
      accentGlow: 'rgba(37, 99, 235, 0.20)',
    },
    motion3D: 'blueprint_grid',
    autoLiteMobileFallback: true,
    tagline: 'Clean metallurgical specification catalog with architectural hairline blueprint grid.',
  },

  // 7. Real Estate QR Property Showcase (3)
  {
    id: 'FORMA_ARCHITECTURAL',
    archetype: 'realestate_qr_showcase',
    inspirationName: 'Forma',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FAF9F6',
      surface: '#FFFFFF',
      ink: '#171717',
      muted: '#525252',
      accent: '#0F766E',
      accentGlow: 'rgba(15, 118, 110, 0.20)',
    },
    motion3D: 'architectural_reveal',
    autoLiteMobileFallback: true,
    tagline: 'Architectural gallery aesthetic with warm travertine tone and wide-frame editorial reveal.',
  },
  {
    id: 'ARDEN_LUXURY_VILLA',
    archetype: 'realestate_qr_showcase',
    inspirationName: 'Arden',
    themeMode: 'dark',
    displayFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#0D1014',
      surface: '#161B22',
      ink: '#F8FAFC',
      muted: '#9CA3AF',
      accent: '#D4AF37',
      accentGlow: 'rgba(212, 175, 55, 0.28)',
    },
    motion3D: 'architectural_reveal',
    autoLiteMobileFallback: true,
    tagline: 'Champagne-gold luxury residences dark canvas with smooth architectural elevation reveal.',
  },
  {
    id: 'AURVEN_RESORT_LIGHT',
    archetype: 'realestate_qr_showcase',
    inspirationName: 'Aurven',
    themeMode: 'light',
    displayFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FBFBF8',
      surface: '#FFFFFF',
      ink: '#1C1917',
      muted: '#57534E',
      accent: '#047857',
      accentGlow: 'rgba(4, 120, 87, 0.18)',
    },
    motion3D: 'architectural_reveal',
    autoLiteMobileFallback: true,
    tagline: 'Sunlit resort & plotted development layout with botanical emerald architectural reveal.',
  },

  // 8. Multi-Page Business Website (3)
  {
    id: 'WAYAN_STRUCTURED_10P',
    archetype: 'multipage_business',
    inspirationName: 'Wayan',
    themeMode: 'light',
    displayFont: 'Fraunces',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#FFFFFF',
      surface: '#F8FAFC',
      ink: '#0F172A',
      muted: '#475569',
      accent: '#0F766E',
      accentGlow: 'rgba(15, 118, 110, 0.20)',
    },
    motion3D: 'stacking_cards',
    autoLiteMobileFallback: true,
    tagline: 'Structured 10–15 page corporate editorial system with calm hierarchy and stacked proof.',
  },
  {
    id: 'SAADAYS_LIGHT_SYSTEM',
    archetype: 'multipage_business',
    inspirationName: 'Saadays',
    themeMode: 'light',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#F9FAFB',
      surface: '#FFFFFF',
      ink: '#111827',
      muted: '#4B5563',
      accent: '#10B981',
      accentGlow: 'rgba(16, 185, 129, 0.22)',
    },
    motion3D: 'tilt_cards',
    autoLiteMobileFallback: true,
    tagline: 'Modern Swiss light design system with crisp emerald CTAs and responsive 3D tilt cards.',
  },
  {
    id: 'GOBO_AGENCY_MULTIPAGE',
    archetype: 'multipage_business',
    inspirationName: 'GoboMulti',
    themeMode: 'dark',
    displayFont: 'Space Grotesk',
    bodyFont: 'Plus Jakarta Sans',
    palette: {
      bg: '#0B0D10',
      surface: '#14181F',
      ink: '#F8FAFC',
      muted: '#94A3B8',
      accent: '#10B981',
      accentGlow: 'rgba(16, 185, 129, 0.28)',
    },
    motion3D: 'floating_orbs',
    autoLiteMobileFallback: true,
    tagline: 'Bold multi-page studio dark system with numbered service index and luminous glow orbs.',
  },
]);

const SERVICE_ID_TO_ARCHETYPE: Record<string, DesignDnaArchetype> = {
  agency_studio: 'agency_studio',
  boutique_website: 'agency_studio',
  website_redesign: 'agency_studio',
  landing_page: 'agency_studio',
  gmb_local_seo: 'agency_studio',
  whatsapp_email_followup: 'agency_studio',
  audit_report: 'agency_studio',
  hotel_qr_menu: 'hotel_qr_menu',
  clinic_qr_token: 'clinic_qr_token',
  salon_gym_qr_booking: 'salon_gym_qr_booking',
  coaching_qr_admission: 'coaching_qr_admission',
  midc_qr_catalog: 'midc_qr_catalog',
  realestate_qr_showcase: 'realestate_qr_showcase',
  multipage_business: 'multipage_business',
  multipage_website: 'multipage_business',
};

function findByIdOrName(query?: string | null): DesignDnaStyle | null {
  const clean = String(query ?? '').trim().toLowerCase();
  if (!clean) return null;
  return (
    DESIGN_DNA_CATALOG.find(
      (entry) =>
        entry.id.toLowerCase() === clean ||
        entry.inspirationName.toLowerCase() === clean,
    ) || null
  );
}

function inferArchetypeFromNiche(nicheText: string): DesignDnaArchetype | null {
  const s = nicheText.toLowerCase();
  if (!s) return null;
  if (/(hotel|restaurant|cafe|bakery|bistro|thali|dhaba|catering|food|dining|kitchen|sweet)/i.test(s)) {
    return 'hotel_qr_menu';
  }
  if (/(clinic|dental|dentist|hospital|doctor|medical|pathology|lab|diagnostic|physio|ayurved|homeopath|ortho|eye care)/i.test(s)) {
    return 'clinic_qr_token';
  }
  if (/(salon|spa|beauty|parlour|parlor|makeup|bridal|gym|fitness|yoga|pilates|turf|crossfit|wellness|barber)/i.test(s)) {
    return 'salon_gym_qr_booking';
  }
  if (/(coaching|tuition|academy|classes|institute|jee|neet|upsc|mpsc|school|training|course|tutor)/i.test(s)) {
    return 'coaching_qr_admission';
  }
  if (/(midc|factory|industrial|manufactur|wholesale|supplier|hardware|steel|cnc|mould|mold|machin|packaging|fabricat|distributor)/i.test(s)) {
    return 'midc_qr_catalog';
  }
  if (/(real\s*estate|builder|property|developer|villa|flat|2bhk|3bhk|apartment|plot|township|architect|interior|resort)/i.test(s)) {
    return 'realestate_qr_showcase';
  }
  if (/(multipage|multi-page|corporate|enterprise|law\s*firm|chartered|consult)/i.test(s)) {
    return 'multipage_business';
  }
  return null;
}

function pickStyleWithinArchetype(archetype: DesignDnaArchetype, nicheText: string): DesignDnaStyle {
  const s = nicheText.toLowerCase();
  const group = DESIGN_DNA_CATALOG.filter((entry) => entry.archetype === archetype);

  if (archetype === 'agency_studio') {
    if (/(dark|webgl|gobo|night|obsidian|neon)/i.test(s)) {
      return group.find((e) => e.id === 'GOBO_DARK_WEBGL') || group[0];
    }
    if (/(orbital|cubo|kinetic|saas|hybrid|tech)/i.test(s)) {
      return group.find((e) => e.id === 'CUBO_ORBITAL_3D') || group[0];
    }
    return group.find((e) => e.id === 'JANEB_CLEAN_3D') || group[0];
  }

  if (archetype === 'hotel_qr_menu') {
    if (/(dark|fine\s*din|lounge|bar|rooftop|obsidian|night|luxury)/i.test(s)) {
      return group.find((e) => e.id === 'OBSIIDIAN_DARK_DINE') || group[0];
    }
    if (/(cafe|coffee|bakery|latte|patisserie|tea|bistro|brunch)/i.test(s)) {
      return group.find((e) => e.id === 'LATTE_WARM_EDITORIAL') || group[0];
    }
    return group.find((e) => e.id === 'MENUMAISON_STICKY') || group[0];
  }

  if (archetype === 'clinic_qr_token') {
    if (/(dental|dentist|orthodont|implant|smile)/i.test(s)) {
      return group.find((e) => e.id === 'DENTALO_CONVERSION') || group[0];
    }
    if (/(lab|diagnostic|pathology|fee|opd|trust|pharmacy)/i.test(s)) {
      return group.find((e) => e.id === 'DENTISTRY_TRUST_FEE') || group[0];
    }
    return group.find((e) => e.id === 'ALTHEA_CLINICAL_3D') || group[0];
  }

  if (archetype === 'salon_gym_qr_booking') {
    if (/(salon|spa|beauty|bridal|parlour|parlor|makeup|skin|hair|nails)/i.test(s)) {
      return group.find((e) => e.id === 'BEAUTY_SPA_LUXURY') || group[0];
    }
    if (/(turf|crossfit|powerlift|mma|boxing|bold|arena)/i.test(s)) {
      return group.find((e) => e.id === 'FITNEX_DARK_BOLD') || group[0];
    }
    return group.find((e) => e.id === 'FIT_3D_KINETIC') || group[0];
  }

  if (archetype === 'coaching_qr_admission') {
    if (/(jee|neet|upsc|mpsc|topper|result|rank|olympiad|cet)/i.test(s)) {
      return group.find((e) => e.id === 'TUTORFOLK_RESULTS') || group[0];
    }
    if (/(school|plato|college|classical|music|language|spoken)/i.test(s)) {
      return group.find((e) => e.id === 'PLATO_ACADEMY_CLEAN') || group[0];
    }
    return group.find((e) => e.id === 'COURSETAKE_CURRICULUM') || group[0];
  }

  if (archetype === 'midc_qr_catalog') {
    if (/(heavy|steel|foundry|fabricat|dark|sheet\s*metal|industrial)/i.test(s)) {
      return group.find((e) => e.id === 'INDUSTRIAL_HEAVY') || group[0];
    }
    if (/(mould|mold|precision|cnc|tool|valve|bearing|spec|pharma)/i.test(s)) {
      return group.find((e) => e.id === 'MOULD_PRECISION_SPEC') || group[0];
    }
    return group.find((e) => e.id === 'DATUM_BLUEPRINT_GRID') || group[0];
  }

  if (archetype === 'realestate_qr_showcase') {
    if (/(villa|luxury|penthouse|bungalow|premium|gold|dark)/i.test(s)) {
      return group.find((e) => e.id === 'ARDEN_LUXURY_VILLA') || group[0];
    }
    if (/(resort|plot|farmhouse|green|eco|holiday|nature)/i.test(s)) {
      return group.find((e) => e.id === 'AURVEN_RESORT_LIGHT') || group[0];
    }
    return group.find((e) => e.id === 'FORMA_ARCHITECTURAL') || group[0];
  }

  // multipage_business
  if (/(dark|agency|studio|webgl|creative|media)/i.test(s)) {
    return group.find((e) => e.id === 'GOBO_AGENCY_MULTIPAGE') || group[0];
  }
  if (/(saas|software|tech|startup|it|digital|cloud)/i.test(s)) {
    return group.find((e) => e.id === 'SAADAYS_LIGHT_SYSTEM') || group[0];
  }
  return group.find((e) => e.id === 'WAYAN_STRUCTURED_10P') || group[0];
}

export interface SelectDesignDnaParams {
  serviceId?: string | null;
  niche?: string | null;
  styleOverride?: string | null;
}

/**
 * Deterministically selects the best Design DNA style from the 24-style catalog.
 * Explicit `styleOverride` always wins; otherwise maps `serviceId` + `niche`.
 */
export function selectDesignDna(params: SelectDesignDnaParams = {}): DesignDnaStyle {
  const overrideMatch = findByIdOrName(params.styleOverride);
  if (overrideMatch) return overrideMatch;

  const rawService = String(params.serviceId ?? '').trim().toLowerCase();
  const rawNiche = String(params.niche ?? '').trim();

  // Direct specific QR or multi-page service IDs lock the archetype first
  const explicitLockedArchetypes = new Set<string>([
    'hotel_qr_menu',
    'clinic_qr_token',
    'salon_gym_qr_booking',
    'coaching_qr_admission',
    'midc_qr_catalog',
    'realestate_qr_showcase',
    'multipage_business',
    'multipage_website',
  ]);

  let archetype: DesignDnaArchetype = 'agency_studio';
  if (rawService && explicitLockedArchetypes.has(rawService)) {
    archetype = SERVICE_ID_TO_ARCHETYPE[rawService];
  } else {
    const inferredFromNiche = inferArchetypeFromNiche(rawNiche);
    if (inferredFromNiche) {
      archetype = inferredFromNiche;
    } else if (rawService && SERVICE_ID_TO_ARCHETYPE[rawService]) {
      archetype = SERVICE_ID_TO_ARCHETYPE[rawService];
    }
  }

  return pickStyleWithinArchetype(archetype, rawNiche);
}

/**
 * Lists all 24 Design DNA styles, or filters by serviceId / archetype / style ID.
 */
export function listDesignDnaCatalog(serviceId?: string | null): DesignDnaStyle[] {
  const raw = String(serviceId ?? '').trim().toLowerCase();
  if (!raw) {
    return [...DESIGN_DNA_CATALOG];
  }
  const exactStyle = findByIdOrName(raw);
  if (exactStyle) {
    return [exactStyle];
  }
  const mappedArchetype = SERVICE_ID_TO_ARCHETYPE[raw] || inferArchetypeFromNiche(raw);
  if (mappedArchetype) {
    return DESIGN_DNA_CATALOG.filter((entry) => entry.archetype === mappedArchetype);
  }
  return [];
}

function escapeAttr(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveEffectiveMotion(dna: DesignDnaStyle): DesignDnaMotion3D {
  // STRICT RULE: glass_cube is ONLY permitted on Tech / Creative Agency archetypes
  if (dna.motion3D === 'glass_cube' && dna.archetype !== 'agency_studio') {
    return 'ambient_aurora';
  }
  return dna.motion3D;
}

function renderMotionVisualMarkup(dna: DesignDnaStyle, motion: DesignDnaMotion3D): string {
  switch (motion) {
    case 'glass_cube':
      return `
      <div class="dna-3d-cube" aria-hidden="true">
        <div class="dna-cube-face dna-cube-front"></div>
        <div class="dna-cube-face dna-cube-back"></div>
        <div class="dna-cube-face dna-cube-right"></div>
        <div class="dna-cube-face dna-cube-left"></div>
        <div class="dna-cube-face dna-cube-top"></div>
        <div class="dna-cube-face dna-cube-bottom"></div>
      </div>`;
    case 'ambient_aurora':
      return `
      <div class="dna-aurora-stage" aria-hidden="true">
        <span class="dna-aurora-orb dna-aurora-orb-1"></span>
        <span class="dna-aurora-orb dna-aurora-orb-2"></span>
        <span class="dna-aurora-halo"></span>
      </div>`;
    case 'editorial_parallax':
      return `
      <div class="dna-editorial-stage" aria-hidden="true">
        <span class="dna-editorial-sheet dna-editorial-back"></span>
        <span class="dna-editorial-sheet dna-editorial-front">
          <span class="dna-editorial-rule"></span>
          <span class="dna-editorial-rule dna-editorial-rule-sm"></span>
        </span>
      </div>`;
    case 'kinetic_tilt':
      return `
      <div class="dna-kinetic-tilt" aria-hidden="true">
        <span class="dna-kinetic-sheen"></span>
        <span class="dna-kinetic-bar dna-kinetic-bar-a"></span>
        <span class="dna-kinetic-bar dna-kinetic-bar-b"></span>
      </div>`;
    case 'architectural_reveal':
      return `
      <div class="dna-arch-reveal" aria-hidden="true">
        <span class="dna-arch-frame"></span>
        <span class="dna-arch-horizon"></span>
        <span class="dna-arch-pillar"></span>
      </div>`;
    case 'floating_orbs':
      return `
      <div class="dna-3d-orbs" aria-hidden="true">
        <span class="dna-orb dna-orb-a"></span>
        <span class="dna-orb dna-orb-b"></span>
        <span class="dna-orb dna-orb-c"></span>
      </div>`;
    case 'blueprint_grid':
      return `
      <div class="dna-3d-blueprint" aria-hidden="true">
        <div class="dna-grid-plane"></div>
        <div class="dna-grid-badge">${escapeAttr(dna.inspirationName)} CAD</div>
      </div>`;
    case 'kinetic_spin':
      return `
      <div class="dna-3d-kinetic" aria-hidden="true">
        <span class="dna-ring dna-ring-outer"></span>
        <span class="dna-ring dna-ring-inner"></span>
        <span class="dna-ring-core"></span>
      </div>`;
    case 'stacking_cards':
      return `
      <div class="dna-3d-stack" aria-hidden="true">
        <span class="dna-stack-layer dna-stack-1"></span>
        <span class="dna-stack-layer dna-stack-2"></span>
        <span class="dna-stack-layer dna-stack-3"></span>
      </div>`;
    case 'tilt_cards':
    default:
      return `
      <div class="dna-3d-tilt-card" aria-hidden="true">
        <span class="dna-tilt-sheen"></span>
        <span class="dna-tilt-line dna-tilt-line-lg"></span>
        <span class="dna-tilt-line dna-tilt-line-sm"></span>
      </div>`;
  }
}

/**
 * Generates a self-contained, zero-dependency Pure CSS 3D + Vanilla JS stage snippet
 * with `perspective: 1000px`, `transform-style: preserve-3d`, `@media (prefers-reduced-motion: reduce)`,
 * and a low-memory Auto-Lite guard (`navigator.deviceMemory <= 2`) so budget phones stay 60fps.
 *
 * Niche-True Motion Rule (Part 13): `glass_cube` CSS/markup is emitted ONLY for `agency_studio`.
 * Non-tech niches use domain-authentic motion (`ambient_aurora`, `editorial_parallax`, `kinetic_tilt`,
 * `stacking_cards`, `blueprint_grid`, `architectural_reveal`).
 *
 * Uses strictly `addEventListener` (zero inline `onclick=`/`onerror=` attributes) and passes
 * Zoya's `new Function()` JS syntax check cleanly.
 */
export function renderCreative3DStageSnippet(dnaInput?: DesignDnaStyle | null): string {
  const dna = dnaInput && dnaInput.id ? dnaInput : DESIGN_DNA_CATALOG[0];
  const p = dna.palette;
  const effectiveMotion = resolveEffectiveMotion(dna);
  const visualMarkup = renderMotionVisualMarkup(dna, effectiveMotion);
  const cubeCss =
    effectiveMotion === 'glass_cube'
      ? `
  .dna-3d-cube {
    position: relative;
    width: 46px;
    height: 46px;
    transform-style: preserve-3d;
    transform: rotateX(-20deg) rotateY(32deg);
    animation: dnaSpinCube 14s linear infinite;
  }
  .dna-cube-face {
    position: absolute;
    inset: 0;
    border-radius: 8px;
    border: 1.5px solid var(--dna-accent);
    background: linear-gradient(135deg, var(--dna-accent-glow), rgba(255, 255, 255, 0.25));
  }
  .dna-cube-front { transform: translateZ(23px); }
  .dna-cube-back { transform: rotateY(180deg) translateZ(23px); }
  .dna-cube-right { transform: rotateY(90deg) translateZ(23px); }
  .dna-cube-left { transform: rotateY(-90deg) translateZ(23px); }
  .dna-cube-top { transform: rotateX(90deg) translateZ(23px); }
  .dna-cube-bottom { transform: rotateX(-90deg) translateZ(23px); }
  @keyframes dnaSpinCube {
    from { transform: rotateX(-20deg) rotateY(0deg); }
    to { transform: rotateX(-20deg) rotateY(360deg); }
  }
  .dna-auto-lite .dna-3d-cube { animation: none !important; }`
      : '';

  return `<style data-dna-style="${escapeAttr(dna.id)}">
  :root {
    --dna-bg: ${p.bg};
    --dna-surface: ${p.surface};
    --dna-ink: ${p.ink};
    --dna-muted: ${p.muted};
    --dna-accent: ${p.accent};
    --dna-accent-glow: ${p.accentGlow};
  }
  .dna-3d-stage {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    padding: 18px 22px;
    margin: 18px 0 6px;
    border-radius: 20px;
    border: 1px solid rgba(148, 163, 184, 0.28);
    background: radial-gradient(circle at 88% 18%, var(--dna-accent-glow), transparent 58%), var(--dna-surface);
    color: var(--dna-ink);
    perspective: 1000px;
    overflow: hidden;
    transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
  }
  .dna-3d-stage:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 36px -24px var(--dna-accent-glow);
  }
  .dna-3d-meta {
    display: grid;
    gap: 4px;
    min-width: 0;
  }
  .dna-3d-kicker {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--dna-accent);
  }
  .dna-3d-caption {
    font-size: 13px;
    color: var(--dna-muted);
    max-width: 46ch;
  }
  .dna-3d-viewport {
    flex: 0 0 auto;
    width: 96px;
    height: 84px;
    display: grid;
    place-items: center;
    perspective: 1000px;
    transform-style: preserve-3d;
    transition: transform 220ms ease;
  }${cubeCss}
  .dna-aurora-stage {
    position: relative;
    width: 86px;
    height: 76px;
    border-radius: 999px;
    overflow: hidden;
    transform-style: preserve-3d;
  }
  .dna-aurora-orb {
    position: absolute;
    border-radius: 999px;
    filter: blur(8px);
    animation: dnaAuroraDrift 7s ease-in-out infinite;
  }
  .dna-aurora-orb-1 {
    width: 56px;
    height: 56px;
    top: 4px;
    left: 6px;
    background: radial-gradient(circle at 35% 35%, var(--dna-accent), transparent 72%);
    opacity: 0.72;
  }
  .dna-aurora-orb-2 {
    width: 46px;
    height: 46px;
    bottom: 2px;
    right: 6px;
    background: radial-gradient(circle at 50% 50%, var(--dna-accent-glow), transparent 74%);
    animation-delay: -3.2s;
  }
  .dna-aurora-halo {
    position: absolute;
    inset: 14px;
    border-radius: 999px;
    border: 1px solid var(--dna-accent-glow);
    background: radial-gradient(circle at 30% 30%, rgba(255, 255, 255, 0.55), transparent 70%);
  }
  .dna-editorial-stage {
    position: relative;
    width: 82px;
    height: 62px;
    transform-style: preserve-3d;
  }
  .dna-editorial-sheet {
    position: absolute;
    inset: 0;
    border-radius: 12px;
    border: 1px solid var(--dna-accent-glow);
    transition: transform 260ms ease;
  }
  .dna-editorial-back {
    background: var(--dna-accent-glow);
    transform: translate3d(6px, 6px, -8px);
    opacity: 0.65;
  }
  .dna-editorial-front {
    background: var(--dna-surface);
    border-color: var(--dna-accent);
    padding: 12px 10px;
    display: grid;
    align-content: center;
    gap: 7px;
    transform: translateZ(10px);
    box-shadow: 0 10px 22px -14px var(--dna-accent-glow);
  }
  .dna-editorial-rule {
    display: block;
    height: 4px;
    width: 78%;
    border-radius: 999px;
    background: var(--dna-accent);
  }
  .dna-editorial-rule-sm { width: 46%; opacity: 0.55; }
  .dna-kinetic-tilt {
    position: relative;
    width: 82px;
    height: 58px;
    border-radius: 14px;
    border: 1.5px solid var(--dna-accent);
    background: linear-gradient(125deg, var(--dna-accent-glow), var(--dna-surface));
    transform-style: preserve-3d;
    transform: rotateX(10deg) rotateY(-12deg);
    padding: 12px 10px;
    display: grid;
    align-content: center;
    gap: 7px;
    overflow: hidden;
  }
  .dna-kinetic-sheen {
    position: absolute;
    inset: -20%;
    background: linear-gradient(110deg, transparent 35%, rgba(255, 255, 255, 0.35) 50%, transparent 65%);
    animation: dnaKineticSheen 5.5s ease-in-out infinite;
  }
  .dna-kinetic-bar {
    display: block;
    height: 5px;
    border-radius: 999px;
    background: var(--dna-accent);
  }
  .dna-kinetic-bar-a { width: 84%; }
  .dna-kinetic-bar-b { width: 54%; opacity: 0.65; }
  .dna-arch-reveal {
    position: relative;
    width: 86px;
    height: 60px;
    border-radius: 10px;
    border: 1px solid var(--dna-accent);
    background: linear-gradient(180deg, var(--dna-accent-glow) 0%, var(--dna-surface) 75%);
    transform-style: preserve-3d;
    overflow: hidden;
  }
  .dna-arch-frame {
    position: absolute;
    inset: 7px;
    border: 1px solid var(--dna-accent-glow);
    border-radius: 6px;
  }
  .dna-arch-horizon {
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 14px;
    height: 2px;
    background: var(--dna-accent);
    opacity: 0.8;
  }
  .dna-arch-pillar {
    position: absolute;
    left: 24px;
    bottom: 14px;
    width: 24px;
    height: 26px;
    border: 1.5px solid var(--dna-accent);
    border-bottom: none;
    background: var(--dna-surface);
  }
  .dna-3d-orbs {
    position: relative;
    width: 76px;
    height: 76px;
    transform-style: preserve-3d;
  }
  .dna-orb {
    position: absolute;
    border-radius: 999px;
    background: radial-gradient(circle at 30% 30%, #FFFFFF, var(--dna-accent));
    box-shadow: 0 10px 24px -8px var(--dna-accent-glow);
    animation: dnaFloatOrb 6s ease-in-out infinite;
  }
  .dna-orb-a { width: 34px; height: 34px; top: 8px; left: 10px; }
  .dna-orb-b { width: 22px; height: 22px; bottom: 10px; right: 8px; animation-delay: -2s; opacity: 0.85; }
  .dna-orb-c { width: 14px; height: 14px; top: 16px; right: 16px; animation-delay: -4s; opacity: 0.7; }
  .dna-3d-blueprint {
    position: relative;
    width: 78px;
    height: 62px;
    transform-style: preserve-3d;
    transform: rotateX(48deg) rotateZ(-18deg);
  }
  .dna-grid-plane {
    position: absolute;
    inset: 0;
    border-radius: 10px;
    border: 1.5px solid var(--dna-accent);
    background-image: linear-gradient(var(--dna-accent-glow) 1px, transparent 1px), linear-gradient(90deg, var(--dna-accent-glow) 1px, transparent 1px);
    background-size: 14px 14px;
  }
  .dna-grid-badge {
    position: absolute;
    inset: auto 8px 8px auto;
    font-size: 9px;
    font-weight: 700;
    color: var(--dna-accent);
    transform: translateZ(14px);
  }
  .dna-3d-kinetic {
    position: relative;
    width: 74px;
    height: 74px;
    display: grid;
    place-items: center;
    transform-style: preserve-3d;
  }
  .dna-ring {
    position: absolute;
    border-radius: 999px;
    border: 2px solid var(--dna-accent);
    animation: dnaSpinRing 9s linear infinite;
  }
  .dna-ring-outer { width: 64px; height: 64px; opacity: 0.85; }
  .dna-ring-inner { width: 42px; height: 42px; animation-direction: reverse; opacity: 0.65; }
  .dna-ring-core { width: 14px; height: 14px; border-radius: 999px; background: var(--dna-accent); }
  .dna-3d-stack {
    position: relative;
    width: 68px;
    height: 58px;
    transform-style: preserve-3d;
    transform: rotateX(22deg) rotateY(-18deg);
  }
  .dna-stack-layer {
    position: absolute;
    inset: 0;
    border-radius: 10px;
    border: 1.5px solid var(--dna-accent);
    background: var(--dna-surface);
  }
  .dna-stack-1 { transform: translateZ(0px); opacity: 0.45; }
  .dna-stack-2 { transform: translateZ(10px) translateY(-4px); opacity: 0.72; }
  .dna-stack-3 { transform: translateZ(20px) translateY(-8px); background: linear-gradient(135deg, var(--dna-accent-glow), var(--dna-surface)); }
  .dna-3d-tilt-card {
    position: relative;
    width: 74px;
    height: 56px;
    border-radius: 12px;
    border: 1.5px solid var(--dna-accent);
    background: linear-gradient(135deg, var(--dna-accent-glow), var(--dna-surface));
    transform-style: preserve-3d;
    transform: rotateX(12deg) rotateY(-14deg);
    padding: 10px;
    display: grid;
    align-content: center;
    gap: 6px;
    transition: transform 180ms ease;
  }
  .dna-tilt-line {
    display: block;
    height: 5px;
    border-radius: 999px;
    background: var(--dna-accent);
  }
  .dna-tilt-line-lg { width: 82%; }
  .dna-tilt-line-sm { width: 52%; opacity: 0.6; }
  @keyframes dnaAuroraDrift {
    0%, 100% { transform: translate3d(0px, 0px, 0px) scale(1); }
    50% { transform: translate3d(5px, -6px, 8px) scale(1.06); }
  }
  @keyframes dnaKineticSheen {
    0%, 100% { transform: translateX(-45%); }
    50% { transform: translateX(45%); }
  }
  @keyframes dnaFloatOrb {
    0%, 100% { transform: translateY(0px) translateZ(0px); }
    50% { transform: translateY(-7px) translateZ(10px); }
  }
  @keyframes dnaSpinRing {
    from { transform: rotateX(62deg) rotateZ(0deg); }
    to { transform: rotateX(62deg) rotateZ(360deg); }
  }
  .dna-auto-lite .dna-aurora-orb,
  .dna-auto-lite .dna-kinetic-sheen,
  .dna-auto-lite .dna-orb,
  .dna-auto-lite .dna-ring {
    animation: none !important;
  }
  @media (prefers-reduced-motion: reduce) {
    .dna-3d-stage,
    .dna-3d-stage * {
      animation: none !important;
      transition: none !important;
    }
  }
</style>
<div class="dna-3d-stage" data-design-dna="${escapeAttr(dna.id)}" data-motion-3d="${escapeAttr(effectiveMotion)}" data-auto-lite-mobile="true">
  <div class="dna-3d-meta">
    <span class="dna-3d-kicker">Design DNA &middot; ${escapeAttr(dna.inspirationName)} (${escapeAttr(dna.themeMode)})</span>
    <span class="dna-3d-caption">${escapeAttr(dna.tagline)}</span>
  </div>
  <div class="dna-3d-viewport" data-dna-viewport>${visualMarkup}
  </div>
</div>
<script data-dna-runtime="${escapeAttr(dna.id)}">
(function () {
  var stages = document.querySelectorAll('.dna-3d-stage');
  if (!stages || !stages.length) return;
  var lowMem = typeof navigator !== 'undefined' && typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2;
  var reduced = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  stages.forEach(function (stage) {
    if (lowMem || reduced) {
      stage.classList.add('dna-auto-lite');
      stage.setAttribute('data-auto-lite-active', 'true');
      return;
    }
    var vp = stage.querySelector('[data-dna-viewport]');
    if (!vp) return;
    stage.addEventListener('pointermove', function (ev) {
      var rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var rx = ((ev.clientY - rect.top) / rect.height - 0.5) * -12;
      var ry = ((ev.clientX - rect.left) / rect.width - 0.5) * 12;
      vp.style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
    });
    stage.addEventListener('pointerleave', function () {
      vp.style.transform = '';
    });
  });
  if (!lowMem && !reduced && typeof window !== 'undefined' && typeof window.IntersectionObserver === 'function') {
    var io = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    stages.forEach(function (s) { io.observe(s); });
  }
})();
</script>`;
}

export interface DesignDnaToolboxRecommendation {
  readonly dnaId: string;
  readonly shaderPreset: 'aurora' | 'liquid_metal' | 'warm_grain_orbs' | 'caustics' | 'silk_mesh' | 'obsidian_grid';
  readonly motionRecipe: 'kinetic_reveal' | 'magnetic_hover' | 'split_curtain' | 'stagger_bento' | 'parallax_depth';
  readonly microComponents: readonly string[];
  readonly supportsScrollScrubber: boolean;
}

const DNA_ARCHETYPE_TOOLBOX_MAP: Readonly<
  Record<
    DesignDnaArchetype,
    {
      shaderPreset: DesignDnaToolboxRecommendation['shaderPreset'];
      motionRecipe: DesignDnaToolboxRecommendation['motionRecipe'];
      microComponents: readonly string[];
    }
  >
> = Object.freeze({
  agency_studio: {
    shaderPreset: 'obsidian_grid',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards', 'SlideToConfirmCTA']),
  },
  hotel_qr_menu: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'split_curtain',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'SlideToConfirmCTA']),
  },
  clinic_qr_token: {
    shaderPreset: 'caustics',
    motionRecipe: 'stagger_bento',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards']),
  },
  salon_gym_qr_booking: {
    shaderPreset: 'silk_mesh',
    motionRecipe: 'magnetic_hover',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SlideToConfirmCTA']),
  },
  coaching_qr_admission: {
    shaderPreset: 'aurora',
    motionRecipe: 'stagger_bento',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'TierPricingCards']),
  },
  midc_qr_catalog: {
    shaderPreset: 'liquid_metal',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter']),
  },
  realestate_qr_showcase: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'parallax_depth',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'SlideToConfirmCTA']),
  },
  multipage_business: {
    shaderPreset: 'aurora',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards', 'SlideToConfirmCTA']),
  },
});

const DNA_STYLE_OVERRIDE_MAP: Readonly<
  Record<
    string,
    {
      shaderPreset: DesignDnaToolboxRecommendation['shaderPreset'];
      motionRecipe: DesignDnaToolboxRecommendation['motionRecipe'];
      microComponents: readonly string[];
    }
  >
> = Object.freeze({
  GOBO_DARK_WEBGL: {
    shaderPreset: 'obsidian_grid',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards', 'SlideToConfirmCTA']),
  },
  OBSIIDIAN_DARK_DINE: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'split_curtain',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'SlideToConfirmCTA']),
  },
  INDUSTRIAL_HEAVY: {
    shaderPreset: 'liquid_metal',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'SlideToConfirmCTA']),
  },
  ARDEN_LUXURY_VILLA: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'parallax_depth',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter', 'SlideToConfirmCTA']),
  },
  GOBO_AGENCY_MULTIPAGE: {
    shaderPreset: 'obsidian_grid',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards', 'SlideToConfirmCTA']),
  },
});

/**
 * Resolves the approved ₹0 Shader, Motion Recipe, and Micro-Component toolbox pairing
 * for any Design DNA style, catalog ID, or archetype.
 */
export function resolveDesignDnaToolbox(
  dnaOrId: DesignDnaStyle | string | null | undefined,
): DesignDnaToolboxRecommendation {
  const dna =
    typeof dnaOrId === 'string'
      ? findByIdOrName(dnaOrId) ??
        DESIGN_DNA_CATALOG.find((item) => item.archetype === dnaOrId.trim().toLowerCase()) ??
        DESIGN_DNA_CATALOG[0]
      : dnaOrId ?? DESIGN_DNA_CATALOG[0];

  const mapped = DNA_STYLE_OVERRIDE_MAP[dna.id] ?? DNA_ARCHETYPE_TOOLBOX_MAP[dna.archetype];

  return Object.freeze({
    dnaId: dna.id,
    shaderPreset: mapped.shaderPreset,
    motionRecipe: mapped.motionRecipe,
    microComponents: mapped.microComponents,
    supportsScrollScrubber: true,
  });
}

