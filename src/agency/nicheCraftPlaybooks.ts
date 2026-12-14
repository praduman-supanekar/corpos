/**
 * CorpOS v4.21.0 — Part 17: 8-Vertical Niche Craft Playbooks
 * (`src/agency/nicheCraftPlaybooks.ts`)
 *
 * Pure Node.js ESM, ZERO external npm dependencies.
 * Encodes 25 distinct ₹50,000+ five-star luxury skins across 8 Indian SMB verticals
 * so no two competing clients in the same city ever share the same aesthetic:
 *   1. restaurant       (4 luxury skins)
 *   2. real_estate      (3 luxury skins)
 *   3. clinic_dental    (3 luxury skins)
 *   4. salon_spa        (3 luxury skins)
 *   5. gym_fitness      (3 luxury skins)
 *   6. coaching_academy (3 luxury skins)
 *   7. midc_industrial  (3 luxury skins)
 *   8. boutique_retail  (3 luxury skins)
 */

import {
  CORPOS_TOOLBOX,
  resolveSignatureEngineId,
  type MotionRecipeId,
  type SignatureEngineId,
  type WebglShaderPresetId,
} from './signatureEngines.ts';
import {
  ALLOWED_AI_SLOTS,
  BLOCKED_AI_SLOTS,
  MEDIA_SLOT_POLICY,
  type MediaSlotPolicy,
} from './mediaGuardrail.ts';

export type NicheVerticalId =
  | 'restaurant'
  | 'real_estate'
  | 'clinic_dental'
  | 'salon_spa'
  | 'gym_fitness'
  | 'coaching_academy'
  | 'midc_industrial'
  | 'boutique_retail';

export interface LuxurySkinPalette {
  bg: string;
  surface: string;
  accent: string;
  text: string;
  muted: string;
  coverBg: string;
  coverAccent: string;
  themeMode: 'dark' | 'light';
}

export interface LuxurySkinMediaPrompts {
  coverPrompt: string;
  featurePrompt: string;
  ambiancePrompt: string;
  videoQuery: string;
}

export interface NicheStyleVariant {
  skinId: string;
  skinName: string;
  recommendedEngine: SignatureEngineId;
  palette: LuxurySkinPalette;
  headingFont: string;
  bodyFont: string;
  moodNotes: string;
  mediaPrompts: LuxurySkinMediaPrompts;
}

export interface NicheCraftPlaybook {
  verticalId: NicheVerticalId;
  label: string;
  keywords: readonly string[];
  styleVariants: readonly NicheStyleVariant[];
  mandatorySections: readonly string[];
  conversionWidget: string;
  brandStoryHook: string;
  trustSignals: readonly string[];
  antiCheapnessRules: readonly string[];
}

export const NICHE_CRAFT_PLAYBOOKS: readonly NicheCraftPlaybook[] = Object.freeze([
  // -------------------------------------------------------------------------
  // 1. RESTAURANT / HOTEL / CAFE / SWEET MART (4 Distinct Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'restaurant',
    label: 'Fine Dining, Heritage Hotels, Cafes & Sweet Marts',
    keywords: [
      'restaurant',
      'hotel',
      'cafe',
      'bistro',
      'bakery',
      'dining',
      'thali',
      'misal',
      'biryani',
      'sweet',
      'mithai',
      'cloud kitchen',
      'dhaba',
      'resort',
      'khana',
      'bhojanalay',
      'upahar',
      'खाणावळ',
      'हॉटेल',
    ],
    styleVariants: [
      {
        skinId: 'ROYAL_MARATHA_LEATHER_FOLIO',
        skinName: 'Royal Maratha Obsidian & Walnut Dining Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#120A07',
          surface: '#1F120C',
          accent: '#D4A853',
          text: '#FAF4E8',
          muted: '#D6C6B2',
          coverBg: '#2D140E',
          coverAccent: '#D4A853',
          themeMode: 'dark',
        },
        headingFont: 'Cinzel',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Candlelit walnut dining table spotlight, embossed burgundy-mahogany leather hardcover with double gold-foil filigree border, warm archival parchment menu spreads (#FAF4E8) with deep espresso ink (#1C110A).',
        mediaPrompts: {
          coverPrompt:
            'Overhead candlelit Indian royal fine dining brass thali on dark walnut wood table, warm amber studio lighting, shallow depth of field, editorial food photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Signature plated Indian royal copper handi dish with saffron garnish, rising steam, dramatic dark moody restaurant photography, Michelin plating, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Luxury heritage Indian fine dining hall with warm brass lanterns, carved teak arches, linen tables, golden hour glow, architectural interior editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'fine dining candlelight restaurant embers',
        },
      },
      {
        skinId: 'OBSIDIAN_CHEF_TABLE',
        skinName: 'Obsidian Chef’s Tasting Table & Smoked Copper',
        recommendedEngine: 'CINEMATIC_DARK_MONOLITH',
        palette: {
          bg: '#09090B',
          surface: '#16161A',
          accent: '#E07A38',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#18100C',
          coverAccent: '#E07A38',
          themeMode: 'dark',
        },
        headingFont: 'Cormorant Garamond',
        bodyFont: 'Inter',
        moodNotes:
          'Michelin dark obsidian tasting-menu gallery, smoked copper micro-accents, dramatic directional food spotlighting, and wide cinema chapter reels.',
        mediaPrompts: {
          coverPrompt:
            'Modern chef tasting course plated on matte black slate stone, smoked copper cutlery, moody dark studio lighting, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Artisanal wood-fired gourmet culinary platter with microgreens and glaze, dramatic chiaroscuro rim light, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Intimate open-kitchen chef counter with warm ember glow, dark marble bar and minimalist pendant lights, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'chef cooking fire kitchen restaurant',
        },
      },
      {
        skinId: 'ARTISAN_BOTANICAL_CAFE_BOOK',
        skinName: 'Artisan Botanical Espresso & Warm Ivory Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#0E1915',
          surface: '#162620',
          accent: '#C99A5B',
          text: '#F8F5EE',
          muted: '#C8D6CE',
          coverBg: '#172E25',
          coverAccent: '#D9B166',
          themeMode: 'dark',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Forest-emerald clothbound folio resting on smoked oak, brushed brass foil trim, artisanal pour-over warmth, and editorial serif tasting notes.',
        mediaPrompts: {
          coverPrompt:
            'Specialty pour-over coffee and flaky artisan croissant on dark emerald marble table, warm morning sunlight rays, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Latte art ceramic cup beside gourmet sourdough tartine on handmade stoneware, luxury cafe lighting, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Sunlit luxury botanical cafe interior with lush indoor ferns, fluted oak paneling, warm brass sconces, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'coffee pouring cafe espresso aesthetic',
        },
      },
      {
        skinId: 'SAFFRON_PALACE_IRIS_DINING',
        skinName: 'Saffron Palace Courtyard & Lookbook Rail',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#140C10',
          surface: '#22141B',
          accent: '#E8A838',
          text: '#FDF8F2',
          muted: '#DFCCD4',
          coverBg: '#2B131D',
          coverAccent: '#F0B94D',
          themeMode: 'dark',
        },
        headingFont: 'Playfair Display',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Deep royal plum-velvet backdrop, illuminated saffron gold iris portal opening onto heritage hospitality, luminous typography, and celebratory warmth.',
        mediaPrompts: {
          coverPrompt:
            'Luxury Indian festive sweet mithai and saffron desserts arranged on hammered brass tray, soft golden bokeh lights, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Royal aromatic saffron biryani served in silver-rimmed porcelain with rose petals, moody luxury food photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Grand palace courtyard restaurant at dusk with glowing stone arches, warm lanterns, serene reflective pool, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury restaurant dining ambient lights',
        },
      },
    ],
    mandatorySections: [
      'Embossed Cover / Hero Showcase',
      'Heritage Story & Chef Credentials',
      'Curated Menu Spreads (Exact Supplied INR Prices Only)',
      'Interactive Live Order / Table Reservation Slip',
      'Direct WhatsApp & Location Access',
    ],
    conversionWidget: 'Interactive Live Order Slip with +/- quantity steppers, exact INR total, guest/table input & WhatsApp confirmation',
    brandStoryHook: '1 Signature Spice-to-Plate Heritage Reveal: a single tactile scroll/curtain transition pairing the kitchen origin story with unified warm-film real dish photography.',
    trustSignals: [
      'FSSAI Hygiene & Fresh-Batch Kitchen Promise',
      'Family & Group Dining Seating Details',
      'Transparent Exact Menu Pricing (Zero Hidden Charges)',
    ],
    antiCheapnessRules: [
      'NEVER render plain white notebook pages on a flat white background',
      'NEVER invent ₹ prices for unpriced services or menu items',
      'NEVER use generic clip-art emojis in place of embossed SVG crests or studio photography',
    ],
  },

  // -------------------------------------------------------------------------
  // 2. REAL ESTATE / BUILDERS / TOWNSHIPS / VILLAS (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'real_estate',
    label: 'Real Estate Builders, Sky Towers, Townships & Villas',
    keywords: [
      'real estate',
      'builder',
      'developer',
      'property',
      'township',
      'villa',
      'tower',
      'apartment',
      'flat',
      'bhk',
      'housing',
      'architect',
      'construction',
      'bandhkam',
      'बांधकाम',
    ],
    styleVariants: [
      {
        skinId: 'OBSIDIAN_SKYLINE_ISOMETRIC',
        skinName: 'Obsidian Skyline & Brushed Brass Monolith',
        recommendedEngine: 'CINEMATIC_DARK_MONOLITH',
        palette: {
          bg: '#090D16',
          surface: '#111827',
          accent: '#D4A853',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#0E1422',
          coverAccent: '#E2BA68',
          themeMode: 'dark',
        },
        headingFont: 'Cormorant Garamond',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Architectural obsidian blueprint canvas, brushed champagne-gold elevation polygons, sticky stacked tower chapters, and interactive INR Home Loan EMI estimator.',
        mediaPrompts: {
          coverPrompt:
            'Ultra luxury high-rise residential glass skyscraper at twilight blue hour with warm illuminated penthouses and infinity sky pool, architectural photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Expansive luxury apartment living room with floor-to-ceiling panoramic city skyline view, travertine marble floors, warm designer cove lighting, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Grand double-height luxury residential tower lobby with travertine stone walls, sculptural chandelier, landscaped arrival courtyard, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'modern luxury skyscraper architecture skyline sunset',
        },
      },
      {
        skinId: 'TRAVERTINE_VILLA_ATELIER',
        skinName: 'Travertine Stone & Courtyard Villa Lookbook',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#FFFBF5',
          surface: '#F4EDE1',
          accent: '#14532D',
          text: '#1C1917',
          muted: '#3F3A36',
          coverBg: '#1C2E24',
          coverAccent: '#D4A853',
          themeMode: 'light',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Warm sun-drenched travertine ivory stone, forest-emerald architectural accent, panoramic horizontal residence cinema gallery, and ultra-crisp >= 10:1 dark charcoal typography.',
        mediaPrompts: {
          coverPrompt:
            'Contemporary tropical luxury concrete and teakwood villa with private plunge pool and manicured palms at golden hour, architectural digest editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Sunlit double-height villa dining courtyard opening onto private green garden, warm limestone flooring, minimalist linen furnishings, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Serene gated villa community tree-lined avenue with stone pathways, warm landscape lighting at dusk, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury villa pool modern house architecture',
        },
      },
      {
        skinId: 'SAPPHIRE_PENTHOUSE_PORTAL',
        skinName: 'Sapphire Penthouse Architectural Split Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#080F1E',
          surface: '#101B33',
          accent: '#38BDF8',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#0C1730',
          coverAccent: '#38BDF8',
          themeMode: 'dark',
        },
        headingFont: 'Syne',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Midnight sapphire glass-facade stage, scroll-expanding spatial iris revealing skyline residences, subtle Three.js architectural wireframe prism.',
        mediaPrompts: {
          coverPrompt:
            'Panoramic penthouse rooftop terrace with infinity edge water pool overlooking city lights at dusk, luxury real estate photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Designer luxury master bedroom suite with wraparound balcony overlooking dusk skyline, warm indirect lighting, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Private resident sky lounge with marble bar, glass walls, warm architectural glow, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'city skyline dusk architecture aerial',
        },
      },
    ],
    mandatorySections: [
      'Architectural Hero & Project Positioning',
      'Interactive 2.5D Isometric Tower / Floor Plan Explorer',
      'Residence Configurations & Exact Supplied Price / On-Request Labels',
      'Interactive INR Home Loan EMI Estimator & Site Visit Scheduler',
      'Location Connectivity & RERA / Trust Credentials',
    ],
    conversionWidget: 'Interactive 2.5D Floor Selector + Live INR Home Loan EMI Calculator & VIP Site Visit Booking',
    brandStoryHook: '1 Signature Skyline Elevation Unfold: a scroll-linked architectural horizon reveal tracing daylight across the actual floor plan and neighborhood landmark.',
    trustSignals: [
      'MahaRERA / Statutory Transparency Ready',
      'Approved Bank Home Loan Desk',
      'Direct Developer Site Visit Concierge (Zero Brokerage)',
    ],
    antiCheapnessRules: [
      'NEVER render empty gray wireframe boxes (#building-graphic) instead of shaded isometric SVG slabs',
      'NEVER invent fake ₹ Cr / Lakh prices not supplied in brief.services',
      'NEVER crowd layouts with cheesy starburst discount stickers',
    ],
  },

  // -------------------------------------------------------------------------
  // 3. CLINIC / DENTAL / SKIN / PHYSIO / HOSPITAL (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'clinic_dental',
    label: 'Dental Studios, Dermatology, Physio & Multi-Specialty Clinics',
    keywords: [
      'dental',
      'dentist',
      'clinic',
      'doctor',
      'hospital',
      'skin',
      'dermatology',
      'physio',
      'physiotherapy',
      'orthopedic',
      'eye',
      'ophthalmology',
      'ayurveda',
      'healthcare',
      'medical',
      'davakhana',
      'दवाखाना',
    ],
    styleVariants: [
      {
        skinId: 'SWISS_PEARL_CLINICAL_ISO',
        skinName: 'Swiss Pearl & Architectural Ivory Clinical Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          accent: '#0F766E',
          text: '#0F172A',
          muted: '#3F3A36',
          coverBg: '#0B2F2C',
          coverAccent: '#2DD4BF',
          themeMode: 'light',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Swiss-grade pearl porcelain studio canvas, calming deep clinical teal accent, 2.5D interactive treatment workflow explorer, and crystal-clear WCAG-AAA dark slate typography.',
        mediaPrompts: {
          coverPrompt:
            'Ultra modern luxury Swiss dental and medical clinic interior, warm oak accents, minimalist white stone reception, soft daylight, architectural editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'State-of-the-art ergonomic clinical treatment suite with sunlit frosted glass and sleek precision diagnostic lighting, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Calm spa-like medical clinic lounge with botanical plants, warm minimalist seating, diffused natural light, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'modern medical clinic minimalist interior light',
        },
      },
      {
        skinId: 'MIDNIGHT_DERM_SPLIT_LENS',
        skinName: 'Midnight Aesthetics & Architectural Split Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#0C1219',
          surface: '#15202B',
          accent: '#38BDF8',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#101A26',
          coverAccent: '#38BDF8',
          themeMode: 'dark',
        },
        headingFont: 'Cormorant Garamond',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'High-precision aesthetics clinic aesthetic on deep midnight slate, 45° diagonal reveal blades, and interactive Before/After Clinical Care comparison lens.',
        mediaPrompts: {
          coverPrompt:
            'Luxury dermatology and aesthetics studio interior with sleek brushed brass mirrors, warm alabaster stone, moody serene lighting, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Minimalist luxury skincare serum glass vials on honed travertine pedestal with soft clinical studio rim light, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Private aesthetic consultation suite with plush curved armchairs, travertine desk, serene warm architectural light, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'skincare aesthetic wellness studio light',
        },
      },
      {
        skinId: 'ALTHEA_BOTANICAL_PORTAL',
        skinName: 'Althea Warm Linen & Sage Wellness Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#FFFBF5',
          surface: '#F4F0E8',
          accent: '#15803D',
          text: '#14221B',
          muted: '#3F3A36',
          coverBg: '#132A1E',
          coverAccent: '#86EFAC',
          themeMode: 'light',
        },
        headingFont: 'Playfair Display',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Holistic physiotherapy & integrative care sanctuary, warm cream linen surfaces, sage botanical accent, expanding spatial iris hero.',
        mediaPrompts: {
          coverPrompt:
            'Luxury holistic physiotherapy and wellness clinic studio with warm timber slats, sunlit linen curtains, indoor olive tree, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Serene modern rehabilitation and wellness studio with natural light streaming over oak floors and minimalist equipment, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Tranquil ayurveda and medical wellness waiting lounge with ceramic vessels, warm stone, soft morning light, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'wellness spa calm sunlit interior nature',
        },
      },
    ],
    mandatorySections: [
      'Lead Doctor Credentials & Calm Studio Hero',
      'Interactive 2.5D Care Pathway / Treatment Explorer',
      'Specialized Treatments & Transparent Consultation Policy',
      'Priority Appointment Slot Booking & WhatsApp Triage',
      'Sterilization Standards & Clinic Timings',
    ],
    conversionWidget: 'Interactive Treatment Timeline + Priority Appointment Booking Form & Instant WhatsApp Slot Request',
    brandStoryHook: '1 Signature Calm Care Pathway Reveal: a gentle scroll-paced transition from the lead doctor’s real philosophy into step-by-step transparent clinical care.',
    trustSignals: [
      'Verified Specialist Qualifications (BDS/MDS/MD/BPT)',
      'Class-B Autoclave Sterilization & Hygiene Protocol',
      'Transparent Written Treatment Plan Before Starting',
    ],
    antiCheapnessRules: [
      'NEVER use graphic/scary medical stock imagery or fake tooth clip-art',
      'NEVER use generic 3D floating tech cubes for medical clinics',
      'NEVER hallucinate consultation fees or surgical ₹ prices not provided by the clinic',
    ],
  },

  // -------------------------------------------------------------------------
  // 4. SALON / BRIDAL STUDIO / SPA / GROOMING (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'salon_spa',
    label: 'Luxury Salons, Bridal Makeup Studios, Spas & Grooming Lounges',
    keywords: [
      'salon',
      'saloon',
      'spa',
      'bridal',
      'makeup',
      'beauty',
      'parlour',
      'parlor',
      'hair',
      'nail',
      'grooming',
      'barber',
      'unisex',
      'ब्युटी',
      'सलून',
    ],
    styleVariants: [
      {
        skinId: 'VELVET_CHAMPAGNE_SCISSORS',
        skinName: 'Velvet Noir & Muted Brass Editorial Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#0E0A0D',
          surface: '#1A1318',
          accent: '#D4A853',
          text: '#FAF5F0',
          muted: '#D8CDD3',
          coverBg: '#1D1119',
          coverAccent: '#E2BA68',
          themeMode: 'dark',
        },
        headingFont: 'Cormorant Garamond',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Vogue-editorial obsidian velvet backdrop, brushed champagne gold 45° diagonal reveal blades, interactive Before/After Makeover Split Lens.',
        mediaPrompts: {
          coverPrompt:
            'Ultra luxury hair salon and beauty atelier interior with arched brass illuminated mirrors, velvet styling chairs, marble consoles, moody editorial lighting, clean composition, no text, no watermarks',
          featurePrompt:
            'Luxury bridal styling vanity with handcrafted gold hairpins, crystal perfume flacons, silk ribbons on warm marble, soft golden editorial lighting, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Serene luxury spa sanctuary with warm basalt stone, floating flower bowl, glowing amber candlelight, architectural editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury spa beauty salon aesthetic candlelight',
        },
      },
      {
        skinId: 'ROSE_SILK_BRIDAL_FOLIO',
        skinName: 'Rose Silk & Antique Brass Bridal Lookbook Rail',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#160D11',
          surface: '#24151C',
          accent: '#E2A76F',
          text: '#FDF7F4',
          muted: '#DEC9D1',
          coverBg: '#321420',
          coverAccent: '#E8BC84',
          themeMode: 'dark',
        },
        headingFont: 'Playfair Display',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Embossed rosewood hardcover bridal & salon lookbook on dark studio table, real StPageFlip curling pages with interactive service package builder.',
        mediaPrompts: {
          coverPrompt:
            'Luxury bridal beauty studio flatlay with rose silk fabric, gold jewelry accents, fine makeup brushes on travertine stone, soft studio lighting, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'High-end botanical haircare elixir bottles and warm folded spa towels on fluted wood counter, editorial luxury photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Opulent private bridal dressing lounge with warm gilded mirror, soft drapery, chandelier glow, architectural editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'silk fabric luxury fashion beauty aesthetic',
        },
      },
      {
        skinId: 'SANCTUARY_SPA_CINEMA',
        skinName: 'Warm Sandstone Sanctuary & Ivory Spa Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#FFFBF5',
          surface: '#F4ECE2',
          accent: '#8C4A27',
          text: '#1C1410',
          muted: '#3F3A36',
          coverBg: '#2B1B12',
          coverAccent: '#D9A566',
          themeMode: 'light',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Sun-warmed sandstone & terracotta wellness gallery, horizontal spa ritual chapters with 3D tilt glare cards and serene breathing space.',
        mediaPrompts: {
          coverPrompt:
            'Luxury day spa treatment room with warm travertine stone walls, organic linen massage table, ceramic diffuser, warm diffused sunlight, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Artisanal aromatherapy botanical oils, volcanic spa stones, and eucalyptus sprigs on warm travertine slab, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Tranquil indoor spa courtyard with warm limestone arches, gentle water basin, soft sunlight shadows, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'spa relaxation water stones candle wellness',
        },
      },
    ],
    mandatorySections: [
      'Editorial Atelier Hero & Signature Transformation Visual',
      'Interactive Before/After Lens or Lookbook Spreads',
      'Curated Styling, Bridal & Spa Packages',
      'Instant Appointment & Trial Booking Widget',
      'Master Stylist Hygiene & Product Authenticity Promise',
    ],
    conversionWidget: 'Interactive Makeover Split Lens / Package Selector + Instant WhatsApp Slot Booking',
    brandStoryHook: '1 Signature Atelier Curtain Reveal: a tactile split-curtain motion moment highlighting the studio’s real craft ritual and signature makeover aesthetic.',
    trustSignals: [
      'Authentic Salon-Grade International Formulations',
      'Dedicated Private Bridal & VIP Styling Suite',
      'Sanitized Tools & Zero-Wait Confirmed Slots',
    ],
    antiCheapnessRules: [
      'NEVER use garish neon hot-pink gradients or cluttered discount banners',
      'NEVER invent fake ₹ haircut or bridal package rates',
      'NEVER use generic emojis where bespoke gold SVG accents belong',
    ],
  },

  // -------------------------------------------------------------------------
  // 5. GYM / FITNESS / CROSSFIT / YOGA & PILATES (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'gym_fitness',
    label: 'Performance Gyms, CrossFit Boxes, Yoga & Pilates Studios',
    keywords: [
      'gym',
      'fitness',
      'crossfit',
      'workout',
      'yoga',
      'pilates',
      'martial',
      'boxing',
      'personal trainer',
      'strength',
      'athletic',
      'vyayam',
      'व्यायाम',
    ],
    styleVariants: [
      {
        skinId: 'CARBON_VOLT_SCISSORS',
        skinName: 'Carbon Graphite & Obsidian Performance Monolith',
        recommendedEngine: 'CINEMATIC_DARK_MONOLITH',
        palette: {
          bg: '#08090C',
          surface: '#12151C',
          accent: '#F59E0B',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#11141B',
          coverAccent: '#F59E0B',
          themeMode: 'dark',
        },
        headingFont: 'Syne',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Equinox-grade matte carbon concrete arena, kinetic electric amber diagonal split blades, and interactive Before/After Transformation Lens.',
        mediaPrompts: {
          coverPrompt:
            'Ultra luxury boutique fitness club interior with matte black strength racks, dramatic architectural linear LED strip lighting, dark concrete floors, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Precision knurled matte black barbell and calibrated weight plates under dramatic overhead gym spotlight, moody athletic editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'High-end athletic recovery lounge with cold plunge, warm cedar sauna timber, moody ambient lighting, architectural editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'gym fitness workout dark lighting training',
        },
      },
      {
        skinId: 'KINETIC_ARENA_PORTAL',
        skinName: 'Obsidian Kinetic Arena & Split Performance Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#090B10',
          surface: '#131823',
          accent: '#EF4444',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#160B0E',
          coverAccent: '#F87171',
          themeMode: 'dark',
        },
        headingFont: 'Syne',
        bodyFont: 'Inter',
        moodNotes:
          'High-voltage athletic portal iris opening over cinematic training footage, bold kinetic display headings, crimson pulse accents.',
        mediaPrompts: {
          coverPrompt:
            'Dramatic luxury boxing and functional turf training arena with moody rim lighting and architectural steel beams, editorial sports photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Sleek black kettlebells and battle ropes lined on dark performance turf under dramatic studio beam light, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Architectural luxury fitness club corridor with dark brushed metal lockers and warm indirect glow, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'athlete running fitness gym workout training',
        },
      },
      {
        skinId: 'CEDAR_PILATES_REEL',
        skinName: 'Warm Cedar & Linen Pilates / Yoga Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#FAF7F2',
          surface: '#EFE9DF',
          accent: '#1E4D3B',
          text: '#18181B',
          muted: '#3F3A36',
          coverBg: '#19352A',
          coverAccent: '#D4A853',
          themeMode: 'light',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Sunlit Scandinavian-oak yoga & reformer pilates sanctuary, horizontal program cinema reel, calm high-contrast editorial typography.',
        mediaPrompts: {
          coverPrompt:
            'Sunlit luxury reformer pilates and yoga studio with warm oak wooden floors, arched windows, organic linen mats, architectural editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Minimalist wooden pilates reformer apparatus bathed in golden morning window light, serene studio photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Peaceful yoga sanctuary lounge with travertine tea bar, indoor greenery, soft morning sunlight, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'yoga studio calm sunlight meditation stretching',
        },
      },
    ],
    mandatorySections: [
      'Athletic Arena Hero & Trial Pass Positioning',
      'Interactive Transformation Split Lens / Program Reel',
      'Training Programs & Coaching Tracks',
      'Free Trial / Assessment Booking & WhatsApp Concierge',
      'Certified Coaches & Facility Equipment Highlights',
    ],
    conversionWidget: 'Interactive Program Selector + Free Trial Pass / Body Assessment WhatsApp Booking',
    brandStoryHook: '1 Signature Progressive Strength Kinetic Reveal: a scroll-driven cadence bar connecting the founder’s coaching ethos to measurable member milestones.',
    trustSignals: [
      'Certified Strength, Conditioning & Nutrition Coaches',
      'Biomechanical Form-First Personal Training',
      'Air-Conditioned Sanitized Floor & Flexible Batch Timings',
    ],
    antiCheapnessRules: [
      'NEVER use cheesy neon green/black clip-art bicep icons',
      'NEVER invent fake ₹ monthly membership fees not provided in brief.services',
      'NEVER crowd mobile viewports with pulsing flash banners',
    ],
  },

  // -------------------------------------------------------------------------
  // 6. COACHING / ACADEMY / INSTITUTE / MUSIC / CODING (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'coaching_academy',
    label: 'JEE/NEET/UPSC/MPSC Coaching, IELTS, Coding & Music Academies',
    keywords: [
      'coaching',
      'academy',
      'institute',
      'classes',
      'tuition',
      'jee',
      'neet',
      'upsc',
      'mpsc',
      'ielts',
      'coding',
      'music',
      'dance',
      'school',
      'education',
      'shikshan',
      'क्लासेस',
    ],
    styleVariants: [
      {
        skinId: 'OXFORD_NAVY_CINEMA_REEL',
        skinName: 'Oxford Midnight Navy & Architectural Lookbook',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#091124',
          surface: '#111C38',
          accent: '#EAB308',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#0D1833',
          coverAccent: '#FACC15',
          themeMode: 'dark',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Ivy-league prestige midnight navy canvas, antique gold scholar accents, horizontal chapter curriculum reel, and crisp academic clarity.',
        mediaPrompts: {
          coverPrompt:
            'Prestigious modern academic lecture library and study lounge with warm oak bookshelves, brass desk lamps, soft architectural daylight, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Clean minimalist student study desk with fine fountain pen, open architectural notebook, subtle brass lamp light, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Contemporary smart classroom auditorium with warm acoustic wood paneling, sleek seating, soft architectural lighting, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'university library study academic modern classroom',
        },
      },
      {
        skinId: 'IVORY_CAMPUS_ISOMETRIC',
        skinName: 'Ivory Campus & Architectural Learning Gallery',
        recommendedEngine: 'WARM_IVORY_GALLERY',
        palette: {
          bg: '#FFFBF5',
          surface: '#F4F1EA',
          accent: '#3730A3',
          text: '#0F172A',
          muted: '#3F3A36',
          coverBg: '#1E1B4B',
          coverAccent: '#A5B4FC',
          themeMode: 'light',
        },
        headingFont: 'Playfair Display',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Warm archival ivory campus aesthetic, deep royal indigo milestones, 2.5D isometric 4-stage mastery roadmap (Foundation → Concept → Mock Tests → Rank).',
        mediaPrompts: {
          coverPrompt:
            'Sunlit modern institute campus courtyard with warm brick, glass atrium, landscaped greenery, architectural editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Bright minimalist mentorship seminar room with glass whiteboard, warm timber table, natural daylight, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Quiet contemporary study hall with sunlit reading alcoves and warm oak tables, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'students studying modern campus library light',
        },
      },
      {
        skinId: 'CONSERVATORY_HERITAGE_FOLIO',
        skinName: 'Conservatory Heritage Prospectus & Split Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#0E131F',
          surface: '#172033',
          accent: '#D4A853',
          text: '#FAF8F5',
          muted: '#CBD5E1',
          coverBg: '#141E38',
          coverAccent: '#E2BA68',
          themeMode: 'dark',
        },
        headingFont: 'Cinzel',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Embossed navy-and-gold hardcover academy prospectus resting on walnut table, curling spreads for courses, faculty, and instant demo-class slip.',
        mediaPrompts: {
          coverPrompt:
            'Prestigious conservatory hall with warm acoustic walnut wood, golden architectural uplighting, serene studio elegance, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Minimalist executive seminar studio with precision lighting, dark walnut table, leather bound syllabus, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Architectural academic atrium with sunlit timber staircase and tranquil study lounge, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'modern architecture education study desk light',
        },
      },
    ],
    mandatorySections: [
      'Academic Excellence Hero & Lead Mentor Profile',
      'Interactive Curriculum Roadmap / Course Chapters',
      'Batch Tracks & Small-Group Mentorship Model',
      'Free Demo Lecture / Scholarship Counseling Booking',
      'Parent Progress Updates & Transparent Batch Timings',
    ],
    conversionWidget: 'Interactive Batch / Course Selector + Free Demo Class & Counseling Slot Booking',
    brandStoryHook: '1 Signature Mastery Roadmap Unfold: one bespoke scroll progression showing how students advance from Foundation concepts to confident exam execution.',
    trustSignals: [
      'Small Focused Batch Size for 1-on-1 Doubt Solving',
      'Weekly Structured Assessment & Parent Progress Review',
      'Experienced Subject-Matter Faculty',
    ],
    antiCheapnessRules: [
      'NEVER fabricate fake AIR-1 topper names or unverified student percentages',
      'NEVER invent fake ₹ annual tuition fees not provided in brief.services',
      'NEVER use cluttered coaching-poster red/yellow flashing banners',
    ],
  },

  // -------------------------------------------------------------------------
  // 7. MIDC / INDUSTRIAL / CNC / PACKAGING / SOLAR / B2B (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'midc_industrial',
    label: 'MIDC Factories, CNC Precision, Packaging, Solar & B2B Engineering',
    keywords: [
      'midc',
      'factory',
      'industrial',
      'manufacturing',
      'cnc',
      'machining',
      'precision',
      'engineering',
      'packaging',
      'fabrication',
      'automation',
      'solar',
      'b2b',
      'supplier',
      'foundry',
      'tooling',
      'कारखाना',
    ],
    styleVariants: [
      {
        skinId: 'GUNMETAL_CAD_ASSEMBLY',
        skinName: 'Gunmetal Steel & Obsidian Precision Monolith',
        recommendedEngine: 'CINEMATIC_DARK_MONOLITH',
        palette: {
          bg: '#0B1117',
          surface: '#121B24',
          accent: '#0EA5E9',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#0E1722',
          coverAccent: '#38BDF8',
          themeMode: 'dark',
        },
        headingFont: 'Syne',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Siemens / Tesla industrial gunmetal CAD grid stage (#0B1117), 4 precision machined SVG sub-assemblies locking on scroll with live Wireframe ↔ Solid Metal toggle and B2B RFQ cart.',
        mediaPrompts: {
          coverPrompt:
            'High-precision 5-axis CNC machined aerospace titanium and aluminum component on dark gunmetal inspection table, dramatic cool cyan and warm steel studio lighting, industrial editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Clean modern robotic automated precision manufacturing floor with brushed stainless steel machinery and crisp architectural LED lighting, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Ultra clean ISO certified engineering metrology quality control lab with precision steel gauges, moody industrial lighting, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'cnc machining metal industrial factory precision',
        },
      },
      {
        skinId: 'TITANIUM_AMBER_FORGE',
        skinName: 'Titanium Graphite & Industrial Split Atelier',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#0D0F12',
          surface: '#171A20',
          accent: '#F97316',
          text: '#F8FAFC',
          muted: '#CBD5E1',
          coverBg: '#161310',
          coverAccent: '#FB923C',
          themeMode: 'dark',
        },
        headingFont: 'Space Grotesk',
        bodyFont: 'Inter',
        moodNotes:
          'Heavy-engineering titanium slate canvas, molten forge-orange technical callouts, precision CAD assembly morph, and structured B2B RFQ quote table.',
        mediaPrompts: {
          coverPrompt:
            'Precision laser-cut heavy steel industrial gear assembly resting on matte graphite engineering surface, warm amber rim lighting, industrial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Clean modern industrial solar and power switchgear engineering installation with crisp architectural geometry, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Spacious spotless modern industrial warehouse and dispatch facility with organized precision pallets and warm high-bay lighting, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'industrial steel sparks engineering manufacturing',
        },
      },
      {
        skinId: 'ARCHITECTURAL_TECH_REEL',
        skinName: 'Clean Arctic Blueprint & Steel Lookbook Rail',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#F8FAFC',
          surface: '#FFFFFF',
          accent: '#0369A1',
          text: '#0F172A',
          muted: '#3F3A36',
          coverBg: '#0C2538',
          coverAccent: '#38BDF8',
          themeMode: 'light',
        },
        headingFont: 'Space Grotesk',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'German-engineering crisp arctic white technical specification showcase, deep blueprint cobalt accents, horizontal capability & machinery showcase reel.',
        mediaPrompts: {
          coverPrompt:
            'Minimalist high-tech industrial packaging and precision aluminum components arranged on clean architectural light gray studio table, soft studio lighting, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Bright spotless high-precision cleanroom manufacturing equipment with brushed steel and glass enclosures, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Contemporary industrial headquarters exterior with glass facade, steel louvers, crisp blue sky, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'technology factory robotics modern engineering',
        },
      },
    ],
    mandatorySections: [
      'Industrial Capability Hero & Tolerance Positioning',
      '4-Part Magnetic CAD ↔ Solid Metal Sub-Assembly Stage',
      'Machinery Capabilities, Materials & Batch Volume',
      'Structured B2B RFQ Quote Cart & Direct Plant Dispatch Enquiry',
      'Quality Inspection & GST / Delivery Compliance',
    ],
    conversionWidget: 'Interactive CAD Wireframe/Metal Toggle + B2B RFQ Quote Cart & Direct WhatsApp Plant Desk',
    brandStoryHook: '1 Signature Precision Assembly Lock: a scroll-synchronized CAD-to-machined reveal anchoring the plant’s real engineering tolerance and batch discipline.',
    trustSignals: [
      'ISO-Aligned Quality Inspection & Tolerance Traceability',
      'On-Time MIDC & Pan-India B2B Dispatch Readiness',
      'GST-Compliant Invoicing & Custom Drawing Confidentiality',
    ],
    antiCheapnessRules: [
      'NEVER look like a 2005 directory table with cramped borders',
      'NEVER invent fake ₹ unit pricing for custom engineered B2B parts',
      'NEVER use generic clip-art wrenches or gears instead of crisp vector CAD assemblies',
    ],
  },

  // -------------------------------------------------------------------------
  // 8. BOUTIQUE / JEWELLERY / INTERIOR / ELECTRONICS SHOWROOM (3 Luxury Skins)
  // -------------------------------------------------------------------------
  {
    verticalId: 'boutique_retail',
    label: 'Jewellery Houses, Fashion Boutiques, Interior Studios & Showrooms',
    keywords: [
      'jewellery',
      'jewelry',
      'gold',
      'diamond',
      'boutique',
      'fashion',
      'saree',
      'designer',
      'interior',
      'furniture',
      'showroom',
      'electronics',
      'watch',
      'retail',
      'store',
      'shop',
      'सराफ',
      'दुकान',
    ],
    styleVariants: [
      {
        skinId: 'MAISON_NOIR_IRIS_JEWEL',
        skinName: 'Maison Noir & Muted Brass Dark Monolith',
        recommendedEngine: 'CINEMATIC_DARK_MONOLITH',
        palette: {
          bg: '#09080A',
          surface: '#151217',
          accent: '#D4A853',
          text: '#FAF8F5',
          muted: '#D6CFC7',
          coverBg: '#17110B',
          coverAccent: '#E5BC68',
          themeMode: 'dark',
        },
        headingFont: 'Cinzel',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Cartier-inspired noir velvet gallery, scroll-expanding spatial iris portal with subtle Three.js golden geometric facets, museum-grade spotlighting.',
        mediaPrompts: {
          coverPrompt:
            'Handcrafted 22k gold and uncut diamond necklace resting on matte obsidian velvet pedestal, dramatic museum pinpoint golden lighting, luxury jewelry editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Bespoke artisan gold bangles and fine jewelry box on honed dark marble with warm bokeh highlights, editorial luxury photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Opulent private luxury jewelry salon interior with fluted dark walnut showcases, brushed brass vitrines, warm museum lighting, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury gold jewelry bokeh sparkle dark',
        },
      },
      {
        skinId: 'ATELIER_SILK_HARDCOVER',
        skinName: 'Atelier Ivory & Editorial Collection Split',
        recommendedEngine: 'EDITORIAL_SPLIT_ATELIER',
        palette: {
          bg: '#0C1614',
          surface: '#142420',
          accent: '#D4A853',
          text: '#FAF7F0',
          muted: '#C8D4CE',
          coverBg: '#0E241E',
          coverAccent: '#DFB563',
          themeMode: 'dark',
        },
        headingFont: 'Cormorant Garamond',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Embossed emerald-velvet hardcover lookbook on dark spotlight pedestal, curling parchment pages for designer sarees, couture, or interior collections.',
        mediaPrompts: {
          coverPrompt:
            'Handwoven royal silk textile with delicate zari gold weave draped over dark travertine sculpture, warm directional gallery lighting, luxury fashion editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Curated luxury designer boutique display featuring fine embroidered silk garments on brushed brass racks, warm sunlit atelier photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Architectural luxury boutique showroom with limestone arches, plush seating, soft gallery spotlights, editorial photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury fashion boutique silk fabric aesthetic',
        },
      },
      {
        skinId: 'GALLERIA_TRAVERTINE_REEL',
        skinName: 'Galleria Travertine & Bronze Lookbook Rail',
        recommendedEngine: 'HORIZONTAL_LOOKBOOK_RAIL',
        palette: {
          bg: '#FFFBF5',
          surface: '#F4EEE4',
          accent: '#9A3412',
          text: '#1C1917',
          muted: '#3F3A36',
          coverBg: '#271710',
          coverAccent: '#E09F5A',
          themeMode: 'light',
        },
        headingFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        moodNotes:
          'Milanese travertine & warm bronze gallery canvas, oversized chapter numbers, 3D tilt-glare collection cards for interior studios and flagship showrooms.',
        mediaPrompts: {
          coverPrompt:
            'Milanese luxury interior design showroom featuring sculptural bouclé sofa, honed travertine coffee table, warm architectural sunlight, editorial photography, clean composition, no text, no watermarks',
          featurePrompt:
            'Curated bespoke walnut credenza with handcrafted brass luminaire and ceramic art pieces against warm limewash wall, editorial photography, clean composition, no text, no watermarks',
          ambiancePrompt:
            'Spacious sunlit contemporary design gallery and showroom with warm stone floors and sculptural lighting fixtures, architectural photography, clean composition, no text, no watermarks',
          videoQuery: 'luxury interior design furniture showroom modern',
        },
      },
    ],
    mandatorySections: [
      'Maison Gallery Hero & Signature Collection Visual',
      'Interactive Lookbook / Spatial Portal / Horizontal Gallery',
      'Curated Collections & Bespoke Custom Orders',
      'Private Showroom Appointment & WhatsApp Concierge',
      'Hallmark / Craftsmanship Authenticity & Store Hours',
    ],
    conversionWidget: 'Interactive Collection Wishlist / Enquiry Slip + Private Showroom Appointment Booking',
    brandStoryHook: '1 Signature Heirloom Craft Spotlight: a single quiet parallax/curtain showcase celebrating the atelier’s real craftsmanship lineage and material authenticity.',
    trustSignals: [
      'BIS Hallmark / Authentic Craftsmanship Certification Ready',
      'Private 1-on-1 Showroom & Video Styling Appointments',
      'Bespoke Customization & Transparent Billing',
    ],
    antiCheapnessRules: [
      'NEVER clutter luxury showcases with e-commerce red "50% OFF" badges',
      'NEVER invent fake ₹ jewelry or couture prices not supplied in brief.services',
      'NEVER use flat stock grids without depth, lighting, or tactile interaction',
    ],
  },
]);

function deterministicHash(input: string): number {
  let h = 2166136261;
  const s = String(input || '').toLowerCase();
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Resolves the closest matching NicheCraftPlaybook among the 8 Indian SMB verticals.
 */
export function resolveNichePlaybook(niche: string): NicheCraftPlaybook {
  const n = String(niche || '').toLowerCase().trim();
  if (!n) return NICHE_CRAFT_PLAYBOOKS[0];

  let best: NicheCraftPlaybook | null = null;
  let bestScore = 0;

  for (const playbook of NICHE_CRAFT_PLAYBOOKS) {
    if (n === playbook.verticalId || n.replace(/[\s-]+/g, '_') === playbook.verticalId) {
      return playbook;
    }
    let score = 0;
    for (const kw of playbook.keywords) {
      const k = kw.toLowerCase();
      if (n.includes(k)) {
        score += k.length >= 6 ? 3 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      best = playbook;
    }
  }

  return best || NICHE_CRAFT_PLAYBOOKS[7];
}

/**
 * Deterministically rotates distinct luxury skins (and paired Signature Engines) across
 * competing businesses in the same niche so no two local rivals ever look alike.
 */
export function selectNicheStyleVariant(
  brief: { company: string; niche: string },
  explicitEffect?: string | null,
): { playbook: NicheCraftPlaybook; variant: NicheStyleVariant } {
  const playbook = resolveNichePlaybook(brief.niche);
  const variants = playbook.styleVariants;

  const resolvedEffect = resolveSignatureEngineId(explicitEffect);
  if (resolvedEffect) {
    const matchingEffect = variants.filter(
      (v) => v.recommendedEngine === resolvedEffect,
    );
    if (matchingEffect.length > 0) {
      const idx =
        deterministicHash(`${brief.company}::${brief.niche}::${resolvedEffect}`) %
        matchingEffect.length;
      return { playbook, variant: matchingEffect[idx] };
    }
  }

  const idx =
    deterministicHash(`${brief.company}::${brief.niche}`) % variants.length;
  return { playbook, variant: variants[idx] };
}

/**
 * Formats the selected Niche Craft Playbook & Luxury Style Variant into an authoritative
 * Creative Director brief block injected into the Pro AI Creative prompt.
 */
export function formatPlaybookPromptBrief(
  playbook: NicheCraftPlaybook,
  variant: NicheStyleVariant,
): string {
  const p = variant.palette;
  return [
    `=== 5-STAR NICHE CRAFT PLAYBOOK — ARCHITECTURAL LUXURY (${playbook.verticalId.toUpperCase()} · ${playbook.label}) ===`,
    `Selected Luxury Skin: ${variant.skinId} — "${variant.skinName}"`,
    `Paired Architectural Engine: ${variant.recommendedEngine}`,
    `Art Direction & Mood: ${variant.moodNotes}`,
    `WCAG-AAA Palette (${p.themeMode} mode): bg=${p.bg}, surface=${p.surface}, accent=${p.accent}, text=${p.text}, muted=${p.muted}`,
    `Paired Editorial Fonts: Heading="Cormorant Garamond / ${variant.headingFont}" + Body="${variant.bodyFont}"`,
    `Conversion Widget Focus: ${playbook.conversionWidget}`,
    `Signature Brand Story Hook (1 Bespoke Motion Moment): ${playbook.brandStoryHook}`,
    'Mandatory Sections:',
    ...playbook.mandatorySections.map((s) => `  - ${s}`),
    'Vertical Trust Signals (use truthfully without fabricating licenses/numbers):',
    ...playbook.trustSignals.map((t) => `  - ${t}`),
    'Anti-Cheapness Architectural Guardrails (STRICT — AUTO-FAIL IF VIOLATED):',
    '  - ZERO border-radius: 999px pill buttons, ZERO floating capsule navbars, ZERO colored count bubbles.',
    '  - ZERO circular/diamond CSS or SVG monogram logo badges; use a pure tracked serif typographic wordmark + tiny uppercase location sub-label.',
    '  - ZERO metallic gold-gradient buttons or double gold-foil wedding-card frames; use sharp 0px/2px architectural rectangles (#F4EFE6 matte ivory or 1px hairline ghost buttons).',
    '  - ZERO deprecated book-flip/StPageFlip gimmicks; use full-bleed edge-to-edge editorial photography and open 1px hairline grids.',
    '  - PRICING CARD CONTRACT: Never hide rates behind vague "Contact us for pricing", never use vanity tier names (Gold/Platinum/Diamond — use clear use-case names), and cap feature comparison rows to 6–10 high-signal differentiators.',
    '  - 8 PRO DESIGN GUARDRAILS: Max 1 Primary Button style, 1 Secondary Button style, 1–2 Card styles; 60-30-10 color contrast peaking on Primary CTA; locked semantic type scale (H1–H4, Body1, Body2, Button, Link); unified CSS color-grading across real client photos; mobile no-hover visibility for all hover-revealed media.',
    `  - ZERO FAKE AI PHOTOS: AI backdrops allowed ONLY for [${ALLOWED_AI_SLOTS.join(', ')}]; HARD BLOCK AI generation for [${BLOCKED_AI_SLOTS.join(', ')}] — use Luxury Typographic Cards or Client-Photo-Ready slots until real client photos arrive.`,
    `  - APPROVED ₹0 TOOLBOX: shaders=[${CORPOS_TOOLBOX.shaderIds.join(', ')}], motion=[${CORPOS_TOOLBOX.motionRecipeIds.join(', ')}], micro-components=[${CORPOS_TOOLBOX.microComponentNames.join(', ')}].`,
    ...playbook.antiCheapnessRules.map((r) => `  - ${r}`),
  ].join('\n');
}

export const DELEGATION_PLAYBOOK_STANDARDS = Object.freeze({
  version: '33.0.0',
  zeroFakeMediaPolicy: MEDIA_SLOT_POLICY,
  outreachTwoStepRule: Object.freeze({
    step1MaxQuestions: 1,
    step1ForbidAssetAsks: true,
    step2Trigger: 'post_reply_or_fit_test_only',
    step2ChecklistCount: 5,
  }),
  approvedToolbox: Object.freeze({
    shaderIds: CORPOS_TOOLBOX.shaderIds,
    motionRecipeIds: CORPOS_TOOLBOX.motionRecipeIds,
    microComponentNames: CORPOS_TOOLBOX.microComponentNames,
  }),
});

const VERTICAL_TOOLBOX_DEFAULTS: Readonly<
  Record<
    NicheVerticalId,
    {
      shaderPreset: WebglShaderPresetId;
      motionRecipe: MotionRecipeId;
      microComponents: readonly string[];
    }
  >
> = Object.freeze({
  restaurant: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'split_curtain',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SlideToConfirmCTA']),
  },
  real_estate: {
    shaderPreset: 'obsidian_grid',
    motionRecipe: 'parallax_depth',
    microComponents: Object.freeze(['GlassDockNav', 'SplitFlapCounter', 'TierPricingCards', 'ScrollFrameScrubber']),
  },
  clinic_dental: {
    shaderPreset: 'caustics',
    motionRecipe: 'kinetic_reveal',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SlideToConfirmCTA']),
  },
  salon_spa: {
    shaderPreset: 'silk_mesh',
    motionRecipe: 'split_curtain',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SlideToConfirmCTA']),
  },
  gym_fitness: {
    shaderPreset: 'liquid_metal',
    motionRecipe: 'magnetic_hover',
    microComponents: Object.freeze(['GlassDockNav', 'SplitFlapCounter', 'TierPricingCards']),
  },
  coaching_academy: {
    shaderPreset: 'aurora',
    motionRecipe: 'stagger_bento',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards']),
  },
  midc_industrial: {
    shaderPreset: 'obsidian_grid',
    motionRecipe: 'stagger_bento',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'SplitFlapCounter']),
  },
  boutique_retail: {
    shaderPreset: 'warm_grain_orbs',
    motionRecipe: 'parallax_depth',
    microComponents: Object.freeze(['GlassDockNav', 'ServiceBentoGrid', 'TierPricingCards']),
  },
});

export interface DelegationPlaybookBundle {
  readonly playbook: NicheCraftPlaybook;
  readonly variant: NicheStyleVariant;
  readonly brandStoryHook: string;
  readonly mediaSlotPolicy: MediaSlotPolicy;
  readonly recommendedShader: WebglShaderPresetId;
  readonly recommendedMotion: MotionRecipeId;
  readonly recommendedMicroComponents: readonly string[];
  readonly outreachTwoStepRule: typeof DELEGATION_PLAYBOOK_STANDARDS.outreachTwoStepRule;
  readonly promptBrief: string;
}

/**
 * Step 1 + Step 2 of the AI Delegation Loop:
 * Resolves the vertical Playbook, enforces Zero-Fake Media Policy & 2-Step Outreach rules,
 * includes the 1 Signature Brand Story Hook, and pulls the approved ₹0 Shader + Motion + Micro-Component Toolbox pairing.
 */
export function resolveDelegationPlaybookBundle(
  brief: { company: string; niche: string },
  explicitEffect?: string | null,
): DelegationPlaybookBundle {
  const { playbook, variant } = selectNicheStyleVariant(brief, explicitEffect);
  const toolbox = VERTICAL_TOOLBOX_DEFAULTS[playbook.verticalId] ?? VERTICAL_TOOLBOX_DEFAULTS.boutique_retail;
  return Object.freeze({
    playbook,
    variant,
    brandStoryHook: playbook.brandStoryHook,
    mediaSlotPolicy: MEDIA_SLOT_POLICY,
    recommendedShader: toolbox.shaderPreset,
    recommendedMotion: toolbox.motionRecipe,
    recommendedMicroComponents: toolbox.microComponents,
    outreachTwoStepRule: DELEGATION_PLAYBOOK_STANDARDS.outreachTwoStepRule,
    promptBrief: formatPlaybookPromptBrief(playbook, variant),
  });
}
